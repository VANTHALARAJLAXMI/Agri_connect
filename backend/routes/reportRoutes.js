const express = require('express');
const CropReport = require('../models/CropReport');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/mine', authMiddleware, requireRole('farmer'), async (req, res) => {
    try {
        const reports = await CropReport.find({ farmer: req.user.id })
            .sort({ createdAt: -1 })
            .lean();
        return res.json({ reports });
    } catch (error) {
        console.error('List farmer crop reports error:', error.message);
        return res.status(500).json({ message: 'Unable to retrieve crop reports' });
    }
});

router.post('/', authMiddleware, requireRole('farmer'), async (req, res) => {
    const { cropName, symptoms, severity, location } = req.body || {};
    if (
        typeof cropName !== 'string' || !cropName.trim() ||
        typeof symptoms !== 'string' || !symptoms.trim() ||
        !['low', 'medium', 'serious'].includes(severity || 'medium')
    ) {
        return res.status(400).json({
            message: 'Crop name, symptoms, and a valid severity are required'
        });
    }
    try {
        const report = await CropReport.create({
            farmer: req.user.id,
            cropName: cropName.trim(),
            symptoms: symptoms.trim(),
            severity: severity || 'medium',
            location: typeof location === 'string' && location.trim()
                ? location.trim()
                : req.user.location || ''
        });
        return res.status(201).json({ report });
    } catch (error) {
        console.error('Create crop report error:', error.message);
        return res.status(500).json({ message: 'Unable to submit crop report' });
    }
});

module.exports = router;
