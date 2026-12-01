const mongoose = require("mongoose");

const contactInfoSchema = new mongoose.Schema(
  {
    // Mobile number for general/voice calls
    mobileNumber: {
      type: String,
      required: [true, "Mobile number is required"],
      trim: true,
    },
    // WhatsApp number (and optional prefilled link/message)
    whatsappNumber: {
      type: String,
      required: [true, "WhatsApp number is required"],
      trim: true,
    },
    // Official contact email
    email: {
      type: String,
      required: [true, "Email address is required"],
      trim: true,
      lowercase: true,
    },
    // Customer contact / support details
    customerContact: {
      phone: {
        type: String,
        default: "",
        trim: true,
      },
      email: {
        type: String,
        default: "",
        trim: true,
        lowercase: true,
      },
      supportHours: {
        type: String,
        default: "",
        trim: true,
      },
    },
    // Website's main branch location details
    mainBranchLocation: {
      branchName: {
        type: String,
        default: "Main Branch",
        trim: true,
      },
      addressLine1: {
        type: String,
        required: [true, "Main branch address is required"],
        trim: true,
      },
      addressLine2: {
        type: String,
        default: "",
        trim: true,
      },
      city: {
        type: String,
        default: "",
        trim: true,
      },
      state: {
        type: String,
        default: "",
        trim: true,
      },
      postalCode: {
        type: String,
        default: "",
        trim: true,
      },
      country: {
        type: String,
        default: "",
        trim: true,
      },
      googleMapsUrl: {
        type: String,
        default: "",
        trim: true,
      },
      coordinates: {
        lat: {
          type: Number,
          default: null,
        },
        lng: {
          type: Number,
          default: null,
        },
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ContactInfo", contactInfoSchema);