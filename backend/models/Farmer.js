
const mongoose = require('mongoose');

const farmerSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        phone: {
            type: String,
            required: true
        },

        role: {
            type: String,
            enum: ['farmer', 'buyer', 'officer', 'admin'],
            default: 'farmer',
            index: true
        },

        accountStatus: {
            type: String,
            enum: ['pending', 'active', 'suspended'],
            default: 'active',
            index: true
        },

        location: {
            type: String,
            default: ''
        },

        locationDetails: {
            state: { type: String, default: '' },
            stateLgdCode: { type: String, default: '' },
            district: { type: String, default: '' },
            districtLgdCode: { type: String, default: '' },
            subdistrict: { type: String, default: '' },
            subdistrictLgdCode: { type: String, default: '' },
            village: { type: String, default: '' },
            villageLgdCode: { type: String, default: '' }
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Farmer', farmerSchema);
