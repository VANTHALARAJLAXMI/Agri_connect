
const mongoose = require('mongoose');

const schemeSchema = new mongoose.Schema(
    {
        schemeName: {
            type: String,
            required: true
        },

        description: {
            type: String,
            required: true
        },

        eligibility: {
            type: String
        },

        benefits: {
            type: String
        },

        applicationLink: {
            type: String
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Scheme', schemeSchema);
