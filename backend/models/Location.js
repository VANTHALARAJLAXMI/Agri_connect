
const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema(
    {
        level: {
            type: String,
            enum: ['state', 'district', 'subdistrict', 'village'],
            required: true,
            index: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        nameTe: {
            type: String,
            trim: true,
            default: ''
        },
        lgdCode: {
            type: String,
            trim: true,
            default: undefined
        },
        parentLgdCode: {
            type: String,
            trim: true,
            default: undefined
        },
        stateLgdCode: {
            type: String,
            trim: true,
            default: undefined
        },
        districtLgdCode: {
            type: String,
            trim: true,
            default: undefined
        },
        subdistrictLgdCode: {
            type: String,
            trim: true,
            default: undefined
        },
        source: {
            type: String,
            enum: ['LGD', 'manual', 'legacy'],
            default: 'manual'
        },
        lastSyncedAt: {
            type: Date,
            default: undefined
        },
        isActive: {
            type: Boolean,
            default: true
        },
        state: {
            type: String,
            required: true,
            index: true
        },
        district: {
            type: String,
            default: ''
        },
        subdistrict: {
            type: String,
            default: ''
        }
    },
    { timestamps: true }
);

// Prevent duplicate locations within the same hierarchy.
locationSchema.index(
    { level: 1, state: 1, district: 1, subdistrict: 1, name: 1 },
    { unique: true }
);

// LGD codes must be unique within a level, not across all levels.
locationSchema.index(
    { level: 1, lgdCode: 1 },
    {
        unique: true,
        partialFilterExpression: {
            lgdCode: { $type: 'string', $gt: '' }
        }
    }
);

locationSchema.index({ level: 1, parentLgdCode: 1, name: 1 });

module.exports = mongoose.model('Location', locationSchema);