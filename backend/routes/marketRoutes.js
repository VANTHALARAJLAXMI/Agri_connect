
const express = require('express');
const MarketPrice = require('../models/MarketPrice');

const router = express.Router();

// GET all market prices
router.get('/', async (req, res) => {
    try {
        const prices = await MarketPrice.find().sort({ date: -1 });

        res.status(200).json({
            success: true,
            count: prices.length,
            marketPrices: prices
        });

    } catch (error) {
        console.error('Get market prices error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to retrieve market prices'
        });
    }
});

// GET market prices by crop name
router.get('/crop/:cropName', async (req, res) => {
    try {
        const prices = await MarketPrice.find({
            cropName: {
                $regex: `^${req.params.cropName}$`,
                $options: 'i'
            }
        }).sort({ date: -1 });

        res.status(200).json({
            success: true,
            count: prices.length,
            marketPrices: prices
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve crop prices'
        });
    }
});

// POST add a market price
router.post('/', async (req, res) => {
    try {
        const {
            cropName,
            marketName,
            price,
            unit,
            date
        } = req.body;

        if (!cropName || !marketName || price === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Crop name, market name and price are required'
            });
        }

        const newPrice = new MarketPrice({
            cropName,
            marketName,
            price,
            unit,
            date
        });

        const savedPrice = await newPrice.save();

        res.status(201).json({
            success: true,
            message: 'Market price added successfully',
            marketPrice: savedPrice
        });

    } catch (error) {
        console.error('Add market price error:', error.message);

        res.status(400).json({
            success: false,
            message: 'Failed to add market price'
        });
    }
});

module.exports = router;
