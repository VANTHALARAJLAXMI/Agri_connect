const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
    {
        buyer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Farmer',
            required: true,
            index: true
        },
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Farmer',
            required: true,
            index: true
        },
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true
        },
        productName: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        unit: { type: String, required: true },
        unitPrice: { type: Number, required: true, min: 0 },
        totalAmount: { type: Number, required: true, min: 0 },
        paymentStatus: {
            type: String,
            enum: ['demo_paid', 'refunded'],
            default: 'demo_paid',
            index: true
        },
        paymentMode: { type: String, default: 'demo' },
        orderStatus: {
            type: String,
            enum: ['confirmed', 'processing', 'completed', 'cancelled'],
            default: 'confirmed',
            index: true
        },
        shippingAddress: { type: String, required: true }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
