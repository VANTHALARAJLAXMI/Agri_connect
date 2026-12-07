const express = require('express');
const Advisory = require('../models/Advisory');
const CropReport = require('../models/CropReport');
const Product = require('../models/Product');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(authMiddleware, requireRole('officer'));

router.get('/summary', async (req, res) => {
    try {
        const [pendingListings, openReports, seriousReports, publishedAdvisories] =
            await Promise.all([
                Product.countDocuments({ reviewStatus: 'pending' }),
                CropReport.countDocuments({ status: { $ne: 'resolved' } }),
                CropReport.countDocuments({
                    severity: 'serious',
                    status: { $ne: 'resolved' }
                }),
                Advisory.countDocuments({ author: req.user.id, isPublished: true })
            ]);
        return res.json({ pendingListings, openReports, seriousReports, publishedAdvisories });
    } catch (error) {
        console.error('Officer summary error:', error.message);
        return res.status(500).json({ message: 'Unable to load officer summary' });
    }
});

router.get('/products', async (req, res) => {
    try {
        const products = await Product.find({ reviewStatus: 'pending' })
            .populate('seller', 'name email phone location')
            .sort({ createdAt: 1 })
            .limit(300)
            .lean();
        return res.json({ products });
    } catch (error) {
        console.error('Officer list pending products error:', error.message);
        return res.status(500).json({ message: 'Unable to retrieve pending listings' });
    }
});

router.patch('/products/:id/review', async (req, res) => {
    const { reviewStatus, reviewNote = '' } = req.body || {};
    if (
        !['approved', 'rejected'].includes(reviewStatus) ||
        typeof reviewNote !== 'string' ||
        reviewNote.length > 1000
    ) {
        return res.status(400).json({ message: 'Choose approve/reject and provide a valid note' });
    }
    try {
        const product = await Product.findOneAndUpdate(
            { _id: req.params.id, reviewStatus: 'pending' },
            {
                $set: {
                    reviewStatus,
                    reviewNote: reviewNote.trim(),
                    reviewedBy: req.user.id,
                    reviewedAt: new Date()
                }
            },
            { new: true, runValidators: true }
        );
        if (!product) {
            return res.status(404).json({ message: 'Pending listing not found' });
        }
        return res.json({ product });
    } catch (error) {
        console.error('Officer review product error:', error.message);
        return res.status(400).json({ message: 'Unable to review listing' });
    }
});

router.get('/reports', async (req, res) => {
    try {
        const reports = await CropReport.find({ status: { $ne: 'resolved' } })
            .populate('farmer', 'name email phone location')
            .sort({ severity: -1, createdAt: 1 })
            .limit(300)
            .lean();
        return res.json({ reports });
    } catch (error) {
        console.error('Officer list crop reports error:', error.message);
        return res.status(500).json({ message: 'Unable to retrieve crop reports' });
    }
});

router.patch('/reports/:id', async (req, res) => {
    const { status, officerResponse } = req.body || {};
    if (
        !['open', 'reviewing', 'resolved'].includes(status) ||
        (officerResponse !== undefined &&
            (typeof officerResponse !== 'string' || officerResponse.length > 3000))
    ) {
        return res.status(400).json({ message: 'Provide a valid report status and response' });
    }
    try {
        const update = {
            status,
            reviewedBy: req.user.id,
            reviewedAt: new Date()
        };
        if (officerResponse !== undefined) update.officerResponse = officerResponse.trim();
        const report = await CropReport.findByIdAndUpdate(
            req.params.id,
            { $set: update },
            { new: true, runValidators: true }
        ).populate('farmer', 'name email phone location');
        if (!report) return res.status(404).json({ message: 'Crop report not found' });
        return res.json({ report });
    } catch (error) {
        console.error('Officer update crop report error:', error.message);
        return res.status(400).json({ message: 'Unable to update crop report' });
    }
});

module.exports = router;
