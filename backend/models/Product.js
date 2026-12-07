const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
    {
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Farmer',
            required: true,
            index: true
        },
        name: { type: String, required: true, trim: true, maxlength: 120 },
        description: { type: String, trim: true, maxlength: 2000, default: '' },
        image: { type: String, default: '' },
        category: {
            type: String,
            enum: ['Vegetables', 'Fruits', 'Grains', 'Pulses', 'Spices', 'Other'],
            required: true
        },
        price: { type: Number, required: true, min: 0.01 },
        quantity: { type: Number, required: true, min: 0 },
        unit: { type: String, required: true, default: 'kg' },
        location: { type: String, required: true },
        isActive: { type: Boolean, default: true, index: true },
        reviewStatus: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
            index: true
        },
        reviewNote: { type: String, trim: true, maxlength: 1000, default: '' },
        reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', default: null },
        reviewedAt: { type: Date, default: null }
    },
    { timestamps: true }
);

productSchema.index({ isActive: 1, category: 1, createdAt: -1 });
productSchema.index({ reviewStatus: 1, createdAt: -1 });

module.exports = mongoose.model('Product', productSchema);
