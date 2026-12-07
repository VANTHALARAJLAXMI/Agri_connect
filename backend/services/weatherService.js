const normalizePlaceName = (value) => String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();

const searchWeatherLocations = async (name, countryCode) => {
    const geocodingURL = new URL('https://geocoding-api.open-meteo.com/v1/search');
    const params = {
        name,
        count: '8',
        language: 'en',
        format: 'json'
    };
    if (countryCode) params.countryCode = countryCode;
    geocodingURL.search = new URLSearchParams(params).toString();

    const response = await fetch(geocodingURL);
    if (!response.ok) {
        throw new Error(`Geocoding service returned ${response.status}`);
    }

    const data = await response.json();
    return (Array.isArray(data.results) ? data.results : [])
        .filter((location) =>
            location &&
            typeof location.name === 'string' &&
            Number.isFinite(location.latitude) &&
            Number.isFinite(location.longitude) &&
            location.latitude >= -90 &&
            location.latitude <= 90 &&
            location.longitude >= -180 &&
            location.longitude <= 180
        )
        .map((location) => ({
            id: location.id || `${location.name}-${location.latitude}-${location.longitude}`,
            name: location.name,
            latitude: Number(location.latitude),
            longitude: Number(location.longitude),
            admin1: location.admin1 || '',
            admin2: location.admin2 || '',
            country: location.country || ''
        }));
};

const getWeatherByCoordinates = async (latitude, longitude) => {
    const weatherURL = new URL('https://api.open-meteo.com/v1/forecast');
    weatherURL.search = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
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
    return {
        location: {
            latitude: data.latitude,
            longitude: data.longitude,
            timezone: data.timezone
        },
        currentWeather: data.current,
        currentUnits: data.current_units,
        forecast: data.daily,
        forecastUnits: data.daily_units
    };
};

const getRegisteredLocationWeather = async (locationDetails = {}, legacyLocation = '') => {
    const state = locationDetails.state || '';
    const district = locationDetails.district || '';
    const searchTerms = [
        locationDetails.village,
        locationDetails.subdistrict,
        district,
        legacyLocation
    ].filter((value, index, values) =>
        typeof value === 'string' &&
        value.trim() &&
        values.findIndex((other) =>
            normalizePlaceName(other) === normalizePlaceName(value)
        ) === index
    );

    for (const searchTerm of searchTerms) {
        const locations = await searchWeatherLocations(searchTerm, 'IN');
        const eligible = locations.filter((location) => {
            if (
                location.country &&
                normalizePlaceName(location.country) !== 'india'
            ) {
                return false;
            }
            if (
                state &&
                location.admin1 &&
                normalizePlaceName(location.admin1) !== normalizePlaceName(state)
            ) {
                return false;
            }
            if (
                district &&
                location.admin2 &&
                normalizePlaceName(location.admin2) !== normalizePlaceName(district)
            ) {
                return false;
            }
            return normalizePlaceName(location.name) === normalizePlaceName(searchTerm);
        });

        if (eligible.length === 1) {
            return getWeatherByCoordinates(
                eligible[0].latitude,
                eligible[0].longitude
            );
        }
    }

    return null;
};

module.exports = {
    getRegisteredLocationWeather,
    getWeatherByCoordinates,
    searchWeatherLocations
};
