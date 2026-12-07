
const express = require('express');
const MarketPrice = require('../models/MarketPrice');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/authMiddleware');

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
router.post('/', authMiddleware, requireRole('admin'), async (req, res) => {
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

router.patch('/:id', authMiddleware, requireRole('admin'), async (req, res) => {
    try {
        const fields = ['cropName', 'marketName', 'price', 'unit', 'date'];
        const updates = {};
        fields.forEach((field) => {
            if (req.body[field] !== undefined) updates[field] = req.body[field];
        });
        const price = await MarketPrice.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { new: true, runValidators: true }
        );
        if (!price) return res.status(404).json({ message: 'Market price not found' });
        return res.json({ marketPrice: price });
    } catch (error) {
        console.error('Update market price error:', error.message);
        return res.status(400).json({ message: 'Unable to update market price' });
    }
});

router.delete('/:id', authMiddleware, requireRole('admin'), async (req, res) => {
    try {
        const price = await MarketPrice.findByIdAndDelete(req.params.id);
        if (!price) return res.status(404).json({ message: 'Market price not found' });
        return res.json({ message: 'Market price removed' });
    } catch (error) {
        return res.status(400).json({ message: 'Unable to remove market price' });
    }
});

module.exports = router;
