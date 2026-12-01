// Login credentials are stored as a password hash; never return passwordHash to clients.

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  imageUrl:{
    type: String,
    trim: true,
  },
  phone: String,
    isVerified: { type: Boolean, default: false },
  passwordHash: { type: String, required: true },
  role: {
    type: String,
    enum: ["Customer", "Admin", "Super Admin"],
    default: "Customer",
  },
  status: { type: String, default: "Active" },
  address: String,
  location: String,
  joined: String,

  totalLogin: {
    type: Number,
    default: 0,
  },
  totalPasswordReset: {
    type: Number,
    default: 0,
  },
  // OTP fields for registration & forgot password
  otp: { type: String },
  otpExpiry: { type: Date },

  // Reset token generated after forgot-password OTP verification
  resetPasswordToken: { type: String },
  resetPasswordExpiry: { type: Date },
});
const User = mongoose.model("User", userSchema);

module.exports = User;
