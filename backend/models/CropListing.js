const mongoose = require("mongoose");

const cropListingSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    cropName: {
      type: String,
      required: true
    },

    quantity: {
      type: Number,
      required: true
    },

    unit: {
      type: String,
      enum: ["kg", "quintal"],
      default: "kg"
    },

    expectedPrice: {
      type: Number,
      required: true
    },

    village: String,
    district: String,

    image: String,

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "CropListing",
  cropListingSchema
);