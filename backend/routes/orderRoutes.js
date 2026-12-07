const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', authMiddleware, requireRole('buyer'), async (req, res) => {
    const { productId, quantity, shippingAddress } = req.body || {};
    const requestedQuantity = Number(quantity);
    if (
        typeof productId !== 'string' ||
        !Number.isInteger(requestedQuantity) ||
        requestedQuantity < 1 ||
        typeof shippingAddress !== 'string' ||
        !shippingAddress.trim()
    ) {
        return res.status(400).json({
            message: 'Product, positive whole-number quantity, and delivery address are required'
        });
    }

    let reservedProduct;
    try {
        const product = await Product.findById(productId);
        if (
            !product ||
            !product.isActive ||
            ['pending', 'rejected'].includes(product.reviewStatus)
        ) {
            return res.status(404).json({ message: 'Product is unavailable' });
        }
        if (product.seller.toString() === req.user.id) {
            return res.status(400).json({ message: 'You cannot buy your own product' });
        }

        reservedProduct = await Product.findOneAndUpdate(
            {
                _id: productId,
                seller: { $ne: req.user.id },
                isActive: true,
                quantity: { $gte: requestedQuantity },
                $or: [
                    { reviewStatus: 'approved' },
                    { reviewStatus: { $exists: false } }
                ]
            },
            { $inc: { quantity: -requestedQuantity } },
            { new: true }
        );
        if (!reservedProduct) {
            return res.status(409).json({
                message: 'Product stock changed or is insufficient'
            });
        }

        const totalAmount = Math.round(
            product.price * requestedQuantity * 100
        ) / 100;
        const order = await Order.create({
            buyer: req.user.id,
            seller: product.seller,
            product: product._id,
            productName: product.name,
            quantity: requestedQuantity,
            unit: product.unit,
            unitPrice: product.price,
            totalAmount,
            paymentStatus: 'demo_paid',
            paymentMode: 'demo',
            orderStatus: 'confirmed',
            shippingAddress: shippingAddress.trim()
        });
        return res.status(201).json({
            message: 'Demo order confirmed. No real payment was taken.',
            order
        });
    } catch (error) {
        if (reservedProduct) {
            await Product.updateOne(
                { _id: reservedProduct._id },
                { $inc: { quantity: requestedQuantity } }
            );
        }
        console.error('Create order error:', error.message);
        return res.status(500).json({ message: 'Unable to place order' });
    }
});

router.get('/', authMiddleware, requireRole('farmer', 'buyer'), async (req, res) => {
    try {
        const filter = req.user.role === 'farmer'
            ? { seller: req.user.id }
            : { buyer: req.user.id };
        const orders = await Order.find(filter)
            .populate('buyer', 'name email phone')
            .populate('seller', 'name email phone')
            .sort({ createdAt: -1 });
        return res.json({ orders });
    } catch (error) {
        console.error('List orders error:', error.message);
        return res.status(500).json({ message: 'Unable to retrieve orders' });
    }
});

router.patch('/:id/status', authMiddleware, requireRole('farmer'), async (req, res) => {
    const { status } = req.body || {};
    if (!['processing', 'completed'].includes(status)) {
        return res.status(400).json({ message: 'Invalid order status' });
    }
    try {
        const order = await Order.findOneAndUpdate(
            {
                _id: req.params.id,
                seller: req.user.id,
                orderStatus: { $in: ['confirmed', 'processing'] }
            },
            { $set: { orderStatus: status } },
            { new: true, runValidators: true }
        );
        if (!order) return res.status(404).json({ message: 'Order not found or unavailable' });
        return res.json({ order });
    } catch (error) {
        console.error('Update order status error:', error.message);
        return res.status(400).json({ message: 'Unable to update order' });
    }
});

router.get('/earnings', authMiddleware, requireRole('farmer'), async (req, res) => {
    try {
        const [summary] = await Order.aggregate([
            {
                $match: {
                    seller: new mongoose.Types.ObjectId(req.user.id),
                    paymentStatus: 'demo_paid',
                    orderStatus: { $ne: 'cancelled' }
                }
            },
            {
                $group: {
                    _id: null,
                    totalEarnings: { $sum: '$totalAmount' },
                    orderCount: { $sum: 1 }
                }
            }
        ]);
        const orders = await Order.find({
            seller: req.user.id,
            paymentStatus: 'demo_paid',
            orderStatus: { $ne: 'cancelled' }
        }).populate('buyer', 'name').sort({ createdAt: -1 }).lean();
        const earningsOrders = orders.map((order) => ({
            ...order,
            buyerName: order.buyer?.name || 'Buyer'
        }));
        return res.json({
            totalEarnings: summary ? summary.totalEarnings : 0,
            orderCount: summary ? summary.orderCount : 0,
            demoMode: true,
            orders: earningsOrders
        });
    } catch (error) {
        console.error('Get farmer earnings error:', error.message);
        return res.status(500).json({ message: 'Unable to retrieve earnings' });
    }
});

module.exports = router;
