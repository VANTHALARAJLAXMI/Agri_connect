
const express = require('express');

const router = express.Router();

// GET weather by latitude and longitude
router.get('/', async (req, res) => {
    try {
        const { latitude, longitude } = req.query;

        // Validate coordinates
        if (latitude === undefined || longitude === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Latitude and longitude are required'
            });
        }

        const lat = Number(latitude);
        const lon = Number(longitude);

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lon) ||
            lat < -90 || lat > 90 ||
            lon < -180 || lon > 180
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid latitude and longitude'
            });
        }

        // Request weather data from Open-Meteo
        const weatherURL = new URL(
            'https://api.open-meteo.com/v1/forecast'
        );

        weatherURL.search = new URLSearchParams({
            latitude: String(lat),
            longitude: String(lon),
            current: [
                'temperature_2m',
                'relative_humidity_2m',
                'apparent_temperature',
                'precipitation',
                'rain',
                'weather_code',
                'wind_speed_10m'
            ].join(','),
            daily: [
                'weather_code',
                'temperature_2m_max',
                'temperature_2m_min',
                'precipitation_sum',
                'precipitation_probability_max'
            ].join(','),
            forecast_days: '7',
            timezone: 'auto'
        }).toString();

        const response = await fetch(weatherURL);

        if (!response.ok) {
            throw new Error(`Weather service returned ${response.status}`);
        }

        const data = await response.json();

        res.status(200).json({
            success: true,
            location: {
                latitude: data.latitude,
                longitude: data.longitude,
                timezone: data.timezone
            },
            currentWeather: data.current,
            currentUnits: data.current_units,
            forecast: data.daily,
            forecastUnits: data.daily_units
        });

    } catch (error) {
        console.error('Weather API error:', error.message);

        res.status(502).json({
            success: false,
            message: 'Unable to retrieve weather information'
        });
    }
});

module.exports = router;
