const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const Product = require('../models/Product');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/authMiddleware');

const router = express.Router();
const categories = ['Vegetables', 'Fruits', 'Grains', 'Pulses', 'Spices', 'Other'];
const uploadDirectory = path.join(__dirname, '..', 'uploads', 'products');
const imageExtensions = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
};
const upload = multer({
    storage: multer.diskStorage({
        destination: (_req, _file, callback) => {
            fs.mkdir(uploadDirectory, { recursive: true }, (error) => {
                callback(error, uploadDirectory);
            });
        },
        filename: (_req, file, callback) => {
            callback(
                null,
                `${crypto.randomBytes(16).toString('hex')}${imageExtensions[file.mimetype]}`
            );
        }
    }),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, callback) => {
        if (!imageExtensions[file.mimetype]) {
            return callback(new Error('Upload a JPEG, PNG, or WebP product photo'));
        }
        return callback(null, true);
    }
});

const receiveProductImage = (req, res, next) => {
    upload.single('image')(req, res, (error) => {
        if (!error) return next();
        if (error instanceof multer.MulterError) {
            const tooLarge = error.code === 'LIMIT_FILE_SIZE';
            return res.status(tooLarge ? 413 : 400).json({
                message: tooLarge
                    ? 'Product photos must be 5 MB or smaller'
                    : 'Upload only one product photo'
            });
        }
        if (error.message === 'Upload a JPEG, PNG, or WebP product photo') {
            return res.status(400).json({ message: error.message });
        }
        console.error('Product photo upload failed:', error.message);
        return res.status(500).json({ message: 'Unable to process product photo' });
    });
};

const discardUploadedImage = (file) => {
    if (!file) return;
    fs.unlink(file.path, (error) => {
        if (error && error.code !== 'ENOENT') {
            console.error('Unable to remove unused product photo:', error.message);
        }
    });
};

router.get('/', async (req, res) => {
    try {
        const filter = {
            isActive: true,
            quantity: { $gt: 0 },
            $or: [
                { reviewStatus: 'approved' },
                { reviewStatus: { $exists: false } }
            ]
        };
        if (req.query.category && !categories.includes(req.query.category)) {
            return res.status(400).json({ message: 'Choose a valid product category' });
        }
        if (req.query.category) {
            filter.category = req.query.category;
        }
        if (req.query.search) {
            const search = String(req.query.search).trim();
            if (search.length > 100) {
                return res.status(400).json({ message: 'Search text must be 100 characters or fewer' });
            }
            const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            filter.name = { $regex: escaped, $options: 'i' };
        }
        const minPrice = req.query.minPrice === undefined || req.query.minPrice === ''
            ? null
            : Number(req.query.minPrice);
        const maxPrice = req.query.maxPrice === undefined || req.query.maxPrice === ''
            ? null
            : Number(req.query.maxPrice);
        const minQuantity = req.query.minQuantity === undefined || req.query.minQuantity === ''
            ? null
            : Number(req.query.minQuantity);
        if (
            (minPrice !== null && (!Number.isFinite(minPrice) || minPrice < 0)) ||
            (maxPrice !== null && (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
            (minQuantity !== null && (!Number.isInteger(minQuantity) || minQuantity < 1))
        ) {
            return res.status(400).json({
                message: 'Price filters must be non-negative numbers and minimum stock must be a positive whole number'
            });
        }
        if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
            return res.status(400).json({ message: 'Minimum price cannot exceed maximum price' });
        }
        if (minPrice !== null || maxPrice !== null) {
            filter.price = {};
            if (minPrice !== null) filter.price.$gte = minPrice;
            if (maxPrice !== null) filter.price.$lte = maxPrice;
        }
        if (minQuantity !== null) filter.quantity.$gte = minQuantity;
        if (req.query.location) {
            const location = String(req.query.location).trim();
            if (location.length > 120) {
                return res.status(400).json({ message: 'Location filter must be 120 characters or fewer' });
            }
            const escaped = location.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            filter.location = { $regex: escaped, $options: 'i' };
        }
        const products = await Product.find(filter)
            .populate('seller', 'name location')
            .sort({ createdAt: -1 })
            .limit(100);
        return res.json({ products });
    } catch (error) {
        console.error('List products error:', error.message);
        return res.status(500).json({ message: 'Unable to retrieve products' });
    }
});

router.get('/mine', authMiddleware, requireRole('farmer'), async (req, res) => {
    try {
        const products = await Product.find({ seller: req.user.id })
            .sort({ createdAt: -1 })
            .lean();
        return res.json({ products });
    } catch (error) {
        console.error('List seller products error:', error.message);
        return res.status(500).json({ message: 'Unable to retrieve your products' });
    }
});

router.post('/', authMiddleware, requireRole('farmer'), receiveProductImage, async (req, res) => {
    try {
        const { name, description, category, price, quantity, unit, location } =
            req.body || {};
        if (!req.file) {
            return res.status(400).json({
                message: 'A product photo is required (JPEG, PNG, or WebP; maximum 5 MB)'
            });
        }
        if (
            typeof name !== 'string' || !name.trim() ||
            !categories.includes(category) ||
            !Number.isFinite(Number(price)) || Number(price) <= 0 ||
            !Number.isFinite(Number(quantity)) || Number(quantity) <= 0
        ) {
            discardUploadedImage(req.file);
            return res.status(400).json({
                message: 'Enter a name, valid category, positive price, and stock'
            });
        }
        const product = await Product.create({
            seller: req.user.id,
            name: name.trim(),
            description: description || '',
            category,
            price: Number(price),
            quantity: Number(quantity),
            unit: typeof unit === 'string' && unit.trim() ? unit.trim() : 'kg',
            location: typeof location === 'string' && location.trim()
                ? location.trim()
                : req.user.name,
            image: `/uploads/products/${req.file.filename}`
        });
        return res.status(201).json({ product });
    } catch (error) {
        discardUploadedImage(req.file);
        console.error('Create product error:', error.message);
        return res.status(500).json({ message: 'Unable to create product' });
    }
});

router.patch('/:id', authMiddleware, requireRole('farmer', 'admin'), receiveProductImage, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            discardUploadedImage(req.file);
            return res.status(404).json({ message: 'Product not found' });
        }
        if (req.user.role !== 'admin' && product.seller.toString() !== req.user.id) {
            discardUploadedImage(req.file);
            return res.status(403).json({ message: 'You cannot edit this product' });
        }

        const allowed = ['name', 'description', 'category', 'price', 'quantity', 'unit', 'location'];
        if (req.user.role === 'admin') allowed.push('isActive');
        for (const field of allowed) {
            if (req.body[field] !== undefined) product[field] = req.body[field];
        }
        if (req.file) product.image = `/uploads/products/${req.file.filename}`;
        if (
            req.user.role === 'farmer' &&
            (allowed.some((field) => req.body[field] !== undefined) || req.file)
        ) {
            product.reviewStatus = 'pending';
            product.reviewNote = '';
            product.reviewedBy = null;
            product.reviewedAt = null;
        }
        await product.save();
        return res.json({ product });
    } catch (error) {
        discardUploadedImage(req.file);
        console.error('Update product error:', error.message);
        return res.status(400).json({ message: 'Unable to update product' });
    }
});

router.delete('/:id', authMiddleware, requireRole('farmer', 'admin'), async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        if (req.user.role !== 'admin' && product.seller.toString() !== req.user.id) {
            return res.status(403).json({ message: 'You cannot remove this product' });
        }
        product.isActive = false;
        await product.save();
        return res.json({ message: 'Product removed from marketplace' });
    } catch (error) {
        console.error('Remove product error:', error.message);
        return res.status(400).json({ message: 'Unable to remove product' });
    }
});

module.exports = router;
