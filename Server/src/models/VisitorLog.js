const mongoose = require("mongoose");

const visitorLogSchema = new mongoose.Schema(
  {
    // Optional: Populated if the user is logged in, null for anonymous visits
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    // Track whether it's a normal website visit or a login event
    eventType: {
      type: String,
      enum: ["visit", "login"],
      default: "visit",
      index: true,
    },
    // Unique anonymous visitor/session identifier from client/cookie
    visitorId: {
      type: String,
      trim: true,
      index: true,
    },
    path: {
      type: String,
      default: "/",
      trim: true,
    },
    referrer: {
      type: String,
      default: "direct",
      trim: true,
    },

    // System / Device / Browser details
    systemInfo: {
      deviceType: {
        type: String,
        enum: ["desktop", "mobile", "tablet", "bot", "unknown"],
        default: "unknown",
      },
      os: {
        type: String,
        default: "Unknown",
        trim: true,
      },
      browser: {
        type: String,
        default: "Unknown",
        trim: true,
      },
      platform: {
        type: String,
        default: "Unknown",
        trim: true,
      },
      screenResolution: {
        type: String,
        default: "",
        trim: true,
      },
      language: {
        type: String,
        default: "",
        trim: true,
      },
      userAgent: {
        type: String,
        default: "",
        trim: true,
      },
    },

    // Network / IP / Location details
    networkInfo: {
      ipAddress: {
        type: String,
        default: "",
        trim: true,
        index: true,
      },
      isp: {
        type: String,
        default: "",
        trim: true,
      },
      connectionType: {
        type: String,
        default: "",
        trim: true,
      },
      country: {
        type: String,
        default: "Unknown",
        trim: true,
      },
      region: {
        type: String,
        default: "",
        trim: true,
      },
      place: {
        type: String,
        default: "Unknown",
        trim: true,
      },
      district: {
        type: String,
        default: "Unknown",
        trim: true,
      },
      fullAddress: {
        type: String,
        default: "Unknown",
        trim: true,
      },
      coordinates: {
        lat: { type: Number, default: null },
        lng: { type: Number, default: null },
      },
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// Useful compound indexes for time-series & graph aggregations
visitorLogSchema.index({ createdAt: -1 });
visitorLogSchema.index({ eventType: 1, createdAt: -1 });

module.exports = mongoose.model("VisitorLog", visitorLogSchema);