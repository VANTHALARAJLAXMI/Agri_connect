
const express = require('express');
const {
    getWeatherByCoordinates,
    searchWeatherLocations
} = require('../services/weatherService');

const router = express.Router();

router.get('/locations', async (req, res) => {
    const name = typeof req.query.name === 'string' ? req.query.name.trim() : '';

    if (name.length < 2 || name.length > 100) {
        return res.status(400).json({
            success: false,
            message: 'Enter a location name between 2 and 100 characters'
        });
    }

    try {
        const locations = await searchWeatherLocations(name);
        return res.status(200).json({ success: true, locations });
    } catch (error) {
        console.error('Weather location search error:', error.message);
        return res.status(502).json({
            success: false,
            message: 'Unable to search for locations right now'
        });
    }
});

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

        const weather = await getWeatherByCoordinates(lat, lon);
        return res.status(200).json({ success: true, ...weather });

    } catch (error) {
        console.error('Weather API error:', error.message);

        res.status(502).json({
            success: false,
            message: 'Unable to retrieve weather information'
        });
    }
});

module.exports = router;
