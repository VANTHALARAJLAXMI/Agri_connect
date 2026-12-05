
const express = require('express');
const Scheme = require('../models/Scheme');

const router = express.Router();

// GET all government schemes
router.get('/', async (req, res) => {
    try {
        const schemes = await Scheme.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: schemes.length,
            schemes: schemes
        });

    } catch (error) {
        console.error('Get schemes error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to retrieve schemes'
        });
    }
});

// GET a scheme by ID
router.get('/:id', async (req, res) => {
    try {
        const scheme = await Scheme.findById(req.params.id);

        if (!scheme) {
            return res.status(404).json({
                success: false,
                message: 'Scheme not found'
            });
        }

        res.status(200).json({
            success: true,
            scheme: scheme
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Invalid scheme ID'
        });
    }
});

// POST add a new government scheme
router.post('/', async (req, res) => {
    try {
        const {
            schemeName,
            description,
            eligibility,
            benefits,
            applicationLink
        } = req.body;

        if (!schemeName) {
            return res.status(400).json({
                success: false,
                message: 'Scheme name is required'
            });
        }

        const newScheme = new Scheme({
            schemeName,
            description,
            eligibility,
            benefits,
            applicationLink
        });

        const savedScheme = await newScheme.save();

        res.status(201).json({
            success: true,
            message: 'Government scheme added successfully',
            scheme: savedScheme
        });

    } catch (error) {
        console.error('Add scheme error:', error.message);

        res.status(400).json({
            success: false,
            message: 'Failed to add scheme'
        });
    }
});

module.exports = router;
