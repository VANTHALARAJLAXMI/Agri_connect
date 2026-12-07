
const mongoose = require('mongoose');

const marketPriceSchema = new mongoose.Schema(
    {
        cropName: {
            type: String,
            required: true
        },

        marketName: {
            type: String,
            required: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        unit: {
            type: String,
            default: 'quintal'
        },

        date: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('MarketPrice', marketPriceSchema);
