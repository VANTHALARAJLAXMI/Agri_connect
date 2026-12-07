const mongoose = require('mongoose');

const advisorySchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 160 },
        body: { type: String, required: true, trim: true, maxlength: 5000 },
        cropName: { type: String, trim: true, maxlength: 100, default: 'General' },
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Farmer',
            required: true,
            index: true
        },
        isPublished: { type: Boolean, default: true, index: true }
    },
    { timestamps: true }
);

advisorySchema.index({ isPublished: 1, createdAt: -1 });

module.exports = mongoose.model('Advisory', advisorySchema);
