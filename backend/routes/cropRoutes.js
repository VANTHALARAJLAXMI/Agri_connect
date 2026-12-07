
const express = require('express');
const Crop = require('../models/Crop');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

// GET all crops
router.get('/', async (req, res) => {
    try {
        const crops = await Crop.find();

        res.status(200).json({
            success: true,
            count: crops.length,
            crops: crops
        });

    } catch (error) {
        console.error('Get crops error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to retrieve crops'
        });
    }
});

// GET crop by ID
router.get('/:id', async (req, res) => {
    try {
        const crop = await Crop.findById(req.params.id);

        if (!crop) {
            return res.status(404).json({
                success: false,
                message: 'Crop not found'
            });
        }

        res.status(200).json({
            success: true,
            crop: crop
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Invalid crop ID'
        });
    }
});

// POST add a new crop
router.post('/', authMiddleware, requireRole('admin'), async (req, res) => {
    try {
        const {
            cropName,
            soilType,
            season,
            description,
            suitableLocations
        } = req.body;

        if (!cropName) {
            return res.status(400).json({
                success: false,
                message: 'Crop name is required'
            });
        }

        const newCrop = new Crop({
            cropName,
            soilType,
            season,
            description,
            suitableLocations
        });

        const savedCrop = await newCrop.save();

        res.status(201).json({
            success: true,
            message: 'Crop added successfully',
            crop: savedCrop
        });

    } catch (error) {
        console.error('Add crop error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to add crop'
        });
    }
});

module.exports = router;
