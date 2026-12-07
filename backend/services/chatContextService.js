const Advisory = require('../models/Advisory');
const Crop = require('../models/Crop');
const MarketPrice = require('../models/MarketPrice');
const Scheme = require('../models/Scheme');
const { getRegisteredLocationWeather } = require('./weatherService');

const textValue = (value, maxLength = 1000) =>
    typeof value === 'string' ? value.trim().slice(0, maxLength) : '';

const loadAgriConnectContext = async (user) => {
    const [marketPrices, schemes, crops, advisories] = await Promise.all([
        MarketPrice.find().sort({ date: -1 }).limit(25).lean(),
        Scheme.find().sort({ createdAt: -1 }).limit(25).lean(),
        Crop.find().sort({ cropName: 1 }).limit(40).lean(),
        Advisory.find({ isPublished: true })
            .sort({ createdAt: -1 })
            .limit(25)
            .lean()
    ]);

    let weather = {
        status: 'unavailable',
        reason: 'No matching weather place is registered to this farmer profile.'
    };
    const locationDetails = user.locationDetails || {};
    if (
        locationDetails.village ||
        locationDetails.subdistrict ||
        locationDetails.district ||
        user.location
    ) {
        try {
            const result = await getRegisteredLocationWeather(
                locationDetails,
                user.location
            );
            weather = result
                ? {
                    status: 'available',
                    source: 'AgriConnect weather service',
                    current: result.currentWeather,
                    currentUnits: result.currentUnits,
                    forecast: result.forecast,
                    forecastUnits: result.forecastUnits
                }
                : {
                    status: 'unavailable',
                    reason: 'The registered place could not be matched by the AgriConnect weather service.'
                };
        } catch (error) {
            console.error('AgriConnect chat weather context error:', error.message);
            weather = {
                status: 'unavailable',
                reason: 'The AgriConnect weather service could not retrieve current conditions.'
            };
        }
    }

    return {
        weather,
        marketPrices: marketPrices.map((item) => ({
            cropName: textValue(item.cropName, 100),
            marketName: textValue(item.marketName, 150),
            price: item.price,
            unit: textValue(item.unit, 40),
            date: item.date ? new Date(item.date).toISOString() : null
        })),
        schemes: schemes.map((item) => ({
            schemeName: textValue(item.schemeName, 200),
            description: textValue(item.description, 1200),
            eligibility: textValue(item.eligibility, 800),
            benefits: textValue(item.benefits, 800),
            applicationLink: textValue(item.applicationLink, 500)
        })),
        crops: crops.map((item) => ({
            cropName: textValue(item.cropName, 100),
            soilType: textValue(item.soilType, 300),
            season: textValue(item.season, 100),
            description: textValue(item.description, 1000),
            suitableLocations: Array.isArray(item.suitableLocations)
                ? item.suitableLocations.slice(0, 20).map((place) => textValue(place, 100))
                : []
        })),
        advisories: advisories.map((item) => ({
            title: textValue(item.title, 160),
            body: textValue(item.body, 1200),
            cropName: textValue(item.cropName, 100),
            publishedAt: item.createdAt ? new Date(item.createdAt).toISOString() : null
        }))
    };
};

module.exports = { loadAgriConnectContext };
