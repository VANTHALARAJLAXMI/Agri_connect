const mongoose = require('mongoose');

const cropReportSchema = new mongoose.Schema(
    {
        farmer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Farmer',
            required: true,
            index: true
        },
        cropName: { type: String, required: true, trim: true, maxlength: 120 },
        symptoms: { type: String, required: true, trim: true, maxlength: 3000 },
        location: { type: String, trim: true, maxlength: 300, default: '' },
        severity: {
            type: String,
            enum: ['low', 'medium', 'serious'],
            default: 'medium',
            index: true
        },
        status: {
            type: String,
            enum: ['open', 'reviewing', 'resolved'],
            default: 'open',
            index: true
        },
        officerResponse: { type: String, trim: true, maxlength: 3000, default: '' },
        reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', default: null },
        reviewedAt: { type: Date, default: null }
    },
    { timestamps: true }
);

cropReportSchema.index({ status: 1, severity: 1, createdAt: -1 });

module.exports = mongoose.model('CropReport', cropReportSchema);
