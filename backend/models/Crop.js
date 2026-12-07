
const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema(
    {
        cropName: {
            type: String,
            required: true,
            trim: true
        },

        soilType: {
            type: String,
            required: true
        },

        season: {
            type: String,
            required: true
        },

        description: {
            type: String
        },

        suitableLocations: [{
            type: String
        }]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Crop', cropSchema);
