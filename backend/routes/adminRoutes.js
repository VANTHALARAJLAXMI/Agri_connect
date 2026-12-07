const express = require('express');
const bcrypt = require('bcryptjs');
const Farmer = require('../models/Farmer');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Crop = require('../models/Crop');
const MarketPrice = require('../models/MarketPrice');
const Scheme = require('../models/Scheme');
const Location = require('../models/Location');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(authMiddleware, requireRole('admin'));

router.get('/summary', async (req, res) => {
    try {
        const [farmers, buyers, officers, pendingAccounts, products, orders, pendingOrders] = await Promise.all([
            Farmer.countDocuments({ role: 'farmer' }),
            Farmer.countDocuments({ role: 'buyer' }),
            Farmer.countDocuments({ role: 'officer' }),
            Farmer.countDocuments({ role: { $in: ['farmer', 'buyer'] }, accountStatus: 'pending' }),
            Product.countDocuments(),
            Order.countDocuments(),
            Order.countDocuments({ orderStatus: { $in: ['confirmed', 'processing'] } })
        ]);
        return res.json({ farmers, buyers, officers, pendingAccounts, products, orders, pendingOrders });
    } catch (error) {
        console.error('Admin summary error:', error.message);
        return res.status(500).json({ message: 'Unable to load admin summary' });
    }
});

router.get('/users', async (req, res) => {
    try {
        const filter = {};
        if (['farmer', 'buyer', 'officer', 'admin'].includes(req.query.role)) {
            filter.role = req.query.role;
        }
        const users = await Farmer.find(filter)
            .select('-password')
            .sort({ createdAt: -1 })
            .limit(500)
            .lean();
        return res.json({ users });
    } catch (error) {
        console.error('Admin list users error:', error.message);
        return res.status(500).json({ message: 'Unable to list accounts' });
    }
});

router.post('/officers', async (req, res) => {
    const { name, email, phone, password } = req.body || {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (
        typeof name !== 'string' || !name.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
        typeof phone !== 'string' || !phone.trim() ||
        typeof password !== 'string' || password.length < 12
    ) {
        return res.status(400).json({
            message: 'Name, valid email, phone, and a password of at least 12 characters are required'
        });
    }
    try {
        const officer = await Farmer.create({
            name: name.trim(),
            email: normalizedEmail,
            phone: phone.trim(),
            password: await bcrypt.hash(password, 12),
            role: 'officer',
            accountStatus: 'active'
        });
        return res.status(201).json({
            message: 'Agriculture officer account created',
            officer: {
                id: officer._id,
                name: officer.name,
                email: officer.email,
                role: officer.role,
                accountStatus: officer.accountStatus
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Email is already registered' });
        }
        console.error('Create officer error:', error.message);
        return res.status(500).json({ message: 'Unable to create officer account' });
    }
});

router.patch('/users/:id/status', async (req, res) => {
    const { accountStatus } = req.body || {};
    if (!['active', 'suspended'].includes(accountStatus)) {
        return res.status(400).json({ message: 'Invalid account status' });
    }
    if (req.params.id === req.user.id) {
        return res.status(400).json({ message: 'You cannot suspend your own account' });
    }
    try {
        const user = await Farmer.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'Account not found' });
        if (user.role === 'admin') {
            return res.status(403).json({ message: 'Admin accounts cannot be suspended here' });
        }
        user.accountStatus = accountStatus;
        await user.save();
        return res.json({
            user: { id: user._id, name: user.name, role: user.role, accountStatus }
        });
    } catch (error) {
        console.error('Admin update user error:', error.message);
        return res.status(400).json({ message: 'Unable to update account' });
    }
});

router.get('/products', async (req, res) => {
    try {
        const products = await Product.find()
            .populate('seller', 'name email')
            .sort({ createdAt: -1 })
            .limit(500)
            .lean();
        return res.json({ products });
    } catch (error) {
        console.error('Admin list products error:', error.message);
        return res.status(500).json({ message: 'Unable to list products' });
    }
});

router.get('/orders', async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('buyer', 'name email')
            .populate('seller', 'name email')
            .sort({ createdAt: -1 })
            .limit(500)
            .lean();
        return res.json({ orders });
    } catch (error) {
        console.error('Admin list orders error:', error.message);
        return res.status(500).json({ message: 'Unable to list orders' });
    }
});

router.patch('/orders/:id/status', async (req, res) => {
    const { status } = req.body || {};
    if (!['processing', 'completed', 'cancelled'].includes(status)) {
        return res.status(400).json({ message: 'Invalid order status' });
    }
    try {
        const order = await Order.findOneAndUpdate(
            { _id: req.params.id, orderStatus: { $ne: 'cancelled' } },
            {
                $set: {
                    orderStatus: status,
                    ...(status === 'cancelled' ? { paymentStatus: 'refunded' } : {})
                }
            },
            { new: false, runValidators: true }
        );
        if (!order) return res.status(404).json({ message: 'Order not found or already cancelled' });
        if (status === 'cancelled') {
            await Product.updateOne(
                { _id: order.product },
                { $inc: { quantity: order.quantity } }
            );
        }
        return res.json({ message: 'Order updated', orderStatus: status });
    } catch (error) {
        console.error('Admin update order error:', error.message);
        return res.status(400).json({ message: 'Unable to update order' });
    }
});

router.get('/content', async (req, res) => {
    try {
        const [crops, marketPrices, schemes, locations] = await Promise.all([
            Crop.find().sort({ createdAt: -1 }).limit(200).lean(),
            MarketPrice.find().sort({ date: -1 }).limit(200).lean(),
            Scheme.find().sort({ createdAt: -1 }).limit(200).lean(),
            Location.countDocuments()
        ]);
        return res.json({ crops, marketPrices, schemes, locationCount: locations });
    } catch (error) {
        console.error('Admin content error:', error.message);
        return res.status(500).json({ message: 'Unable to load site content' });
    }
});

router.post('/crops', async (req, res) => {
    try {
        const { cropName, soilType, season, description, suitableLocations } =
            req.body || {};
        if (
            typeof cropName !== 'string' || !cropName.trim() ||
            typeof soilType !== 'string' || !soilType.trim() ||
            typeof season !== 'string' || !season.trim()
        ) {
            return res.status(400).json({
                message: 'Crop name, soil type, and season are required'
            });
        }
        const crop = await Crop.create({
            cropName: cropName.trim(),
            soilType: soilType.trim(),
            season: season.trim(),
            description: description || '',
            suitableLocations: Array.isArray(suitableLocations) ? suitableLocations : []
        });
        return res.status(201).json({ crop });
    } catch (error) {
        console.error('Admin add crop error:', error.message);
        return res.status(400).json({ message: 'Unable to add crop information' });
    }
});

router.delete('/crops/:id', async (req, res) => {
    try {
        const result = await Crop.findByIdAndDelete(req.params.id);
        if (!result) return res.status(404).json({ message: 'Crop not found' });
        return res.json({ message: 'Crop information removed' });
    } catch (error) {
        return res.status(400).json({ message: 'Unable to remove crop information' });
    }
});

router.delete('/locations/:id', async (req, res) => {
    try {
        const location = await Location.findById(req.params.id);
        if (!location) return res.status(404).json({ message: 'Location not found' });
        if (location.level === 'state') {
            return res.status(403).json({
                message: 'The India state and union territory list is fixed'
            });
        }
        const childLevel = {
            state: 'district',
            district: 'subdistrict',
            subdistrict: 'village'
        }[location.level];
        if (childLevel) {
            const filter = location.level === 'state'
                ? { level: childLevel, state: location.state }
                : location.level === 'district'
                    ? { level: childLevel, state: location.state, district: location.name }
                    : {
                        level: childLevel,
                        state: location.state,
                        district: location.district,
                        subdistrict: location.name
                    };
            if (await Location.exists(filter)) {
                return res.status(409).json({
                    message: 'Remove child locations before removing this location'
                });
            }
        }
        await location.deleteOne();
        return res.json({ message: 'Location removed' });
    } catch (error) {
        console.error('Admin delete location error:', error.message);
        return res.status(400).json({ message: 'Unable to remove location' });
    }
});

module.exports = router;
