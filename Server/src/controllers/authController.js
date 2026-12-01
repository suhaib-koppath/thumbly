const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const {
  findUserByEmail,
  createOrUpdateUser,
  findUserByEmailAndVerified,
} = require("../repositories/userRepository");
const sendEmail = require("../utils/sendEmail");
const { pickUserFields } = require("../utils/pickUserFiled");

// Helper to generate a 6-digit OTP
const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

// Generate JWT Token
const generatejwtToken = (user) => {
  const token = jwt.sign(
    { id: user._id, sub: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
  return token;
};
/**
 * 1. REGISTER
 * Creates an unverified user, generates OTP, and sends it to email.
 */
exports.register = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    const existingUser = await findUserByEmailAndVerified({ email });
    if (existingUser && existingUser.isVerified) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await createOrUpdateUser({
      fullName,
      email,
      password: hashedPassword,
      otp,
      otpExpiry,
    });

    await sendEmail({
      to: email,
      subject: "Verify Your Account - OTP",
      text: `Your registration OTP is: ${otp}. It is valid for 10 minutes.`,
    });

    res.status(201).json({
      message: "OTP sent to your email.",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * 2. VERIFY OTP (Works for both Registration & Forgot Password)
 * Pass { email, otp, type: "register" | "forgot" }
 */
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp, type } = req.body;

    const user = await findUserByEmail({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.otp || user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (user.otpExpiry < Date.now()) {
      return res.status(400).json({ message: "OTP has expired" });
    }

    // Clear OTP once verified
    user.otp = undefined;
    user.otpExpiry = undefined;

    if (type === "forgot") {
      // Generate a secure reset token to allow password reset
      const resetToken = crypto.randomBytes(32).toString("hex");
      user.resetPasswordToken = resetToken;
      user.resetPasswordExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
      await user.save();

      return res.status(200).json({
        message: "OTP verified. You can now reset your password.",
        resetToken, // Frontend sends this token to /reset-password
      });
    }

    // Default: registration verification
    user.isVerified = true;
    await user.save();
    const token = generatejwtToken(user);
    res.status(200).json({
      message: "Account verified successfully",
      token,
      user: { id: user._id, name: user.fullName, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * 3. LOGIN
 * Checks credentials & verification status, then returns JWT token.
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await findUserByEmail({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    if (!user.isVerified) {
      return res
        .status(403)
        .json({ message: "Please verify your email first" });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(400).json({ message: "Invalid Password" });

    // Generate JWT Token
    const token = generatejwtToken(user);

    res.status(200).json({
      message: "Login successful",
      token,
      user: pickUserFields(user),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
/**
 * 4. FORGOT PASSWORD
 * Generates OTP and sends it to the user's email.
 */
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (!user.isVerified)
      return res
        .status(403)
        .json({ message: "Please verify your email first" });
    const otp = generateOtp();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    await sendEmail({
      to: email,
      subject: "Password Reset OTP",
      text: `Your password reset OTP is: ${otp}. It is valid for 10 minutes.`,
    });

    res.status(200).json({ message: "Password reset OTP sent to your email" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * 5. RESET PASSWORD
 * Requires the resetToken received after OTP verification.
 */
exports.resetPassword = async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;
    if (!newPassword) {
      return res.status(400).json({ message: "enter new Password" });
    }

    const user = await User.findOne({
      resetPasswordToken: resetToken,
      resetPasswordExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return res
        .status(400)
        .json({ message: "Invalid or expired reset token" });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiry = undefined;
    await user.save();

    const token = generatejwtToken(user);
    res.status(200).json({
      token,
      user: pickUserFields(user),
      message: "Password updated successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * 6. ADMIN LOGIN
 * Checks credentials & verification status, then returns JWT token.
 */

function requireAdmin(user) {
  if (!user || !["Admin", "Super Admin"].includes(user.role))
    return { message: "Administrator access required." };
}
exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await findUserByEmail({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    if (!user.isVerified) {
      return res
        .status(403)
        .json({ message: "Please verify your email first" });
    }

    const isAdmin = requireAdmin(user);
    if (isAdmin) res.status(403).json({ message: isAdmin.message });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(400).json({ message: "Invalid Password" });

    // Generate JWT Token
    const token = generatejwtToken(user);

    res.status(200).json({
      message: "Login successful",
      token,
      user: pickUserFields(user),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
