const express = require('express');
const Advisory = require('../models/Advisory');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const advisories = await Advisory.find({ isPublished: true })
            .populate('author', 'name')
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();
        return res.json({ advisories });
    } catch (error) {
        console.error('List advisories error:', error.message);
        return res.status(500).json({ message: 'Unable to retrieve advisories' });
    }
});

router.post('/', authMiddleware, requireRole('officer'), async (req, res) => {
    const { title, body, cropName } = req.body || {};
    if (
        typeof title !== 'string' || !title.trim() ||
        typeof body !== 'string' || !body.trim()
    ) {
        return res.status(400).json({ message: 'Advisory title and guidance are required' });
    }
    try {
        const advisory = await Advisory.create({
            title: title.trim(),
            body: body.trim(),
            cropName: typeof cropName === 'string' && cropName.trim()
                ? cropName.trim()
                : 'General',
            author: req.user.id
        });
        return res.status(201).json({ advisory });
    } catch (error) {
        console.error('Publish advisory error:', error.message);
        return res.status(500).json({ message: 'Unable to publish advisory' });
    }
});

module.exports = router;
