// Authentication queries are kept separate from general admin resource queries.

const User = require("../models/User");

const findUserByEmail = async ({email})=>{
  return await User.findOne({ email });
}

const findUserByEmailAndVerified =async ({email})=>{
  return await User.findOne({ email,isVerified:true });
}
/**
 * Update existing user by email if found, or create a new user record.
 * @param {Object} userData
 * @param {string} userData.fullName
 * @param {string} userData.email
 * @param {string} userData.password - Already hashed password
 * @param {string|number} userData.otp
 * @param {Date|number} userData.otpExpiry
 * @returns {Promise<{ user: Object, isNew: boolean }>}
 */
async function createOrUpdateUser({
  fullName,
  email,
  password,
  otp,
  otpExpiry,
}) {
  const normalizedEmail = email.trim().toLowerCase();

  // Check if a user already exists with this email
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    // Update existing user details, OTP, and expiry
    const updatedUser = await User.findByIdAndUpdate(
      existingUser._id,
      {
        $set: {
          fullName: fullName.trim(),
          email: normalizedEmail,
          passwordHash: password,
          otp,
          otpExpiry,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    return { user: updatedUser, isNew: false };
  }

  // Create new user if not already present
  const newUser = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    passwordHash:password,
    otp,
    otpExpiry,
  });

  return { user: newUser, isNew: true };
}

module.exports = { findUserByEmail,createOrUpdateUser,findUserByEmailAndVerified };
