const mongoose = require("mongoose");

const locationSchema = new mongoose.Schema(
  {
    place: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    district: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    state: {
      type: String,
      default: "kerala",
      lowercase: true,
    },
    country: {
      type: String,
      default: "India",
      lowercase: true,
    },
    pincode: {
      type: String,
        default: null,
    },
    // GeoJSON format: [longitude, latitude]
    coordinates: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [lng, lat] e.g. [76.1912, 10.8058]
        // required: false,
        default: [null, null],
      },
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true },
);

locationSchema.index({ coordinates: "2dsphere" });

const Location = mongoose.model("Location", locationSchema);

module.exports = Location;
