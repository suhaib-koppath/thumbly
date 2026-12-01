const express = require("express");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const { register, verifyOtp, login, forgotPassword, resetPassword, adminLogin } = require("../controllers/authController");
const { pickUserFields } = require("../utils/pickUserFiled");
const googleAuthController = require("../controllers/googleAuthController");

const router = express.Router();

router.post("/register",register);
router.post("/verify-otp", verifyOtp);
router.post("/login", login);
router.post("/admin/login", adminLogin);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// Example protected route using JWT middleware
router.get("/profile", requireAuth, (req, res) => {
  res.json({ message: "Protected route accessed", user: pickUserFields(req.user) });
});
router.get("/admin/profile", requireAuth,requireAdmin, (req, res) => {
  res.json({ message: "Admin route accessed", user: pickUserFields(req.user) });
});


// Triggered when frontend calls the Google auth API
router.get("/google", googleAuthController.initiateGoogleAuth.bind(googleAuthController));

// Callback URL configured in Google Cloud Console
router.get("/google/callback", googleAuthController.handleGoogleCallback.bind(googleAuthController));

module.exports = router;