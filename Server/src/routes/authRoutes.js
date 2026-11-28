const express = require("express");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const { register, verifyOtp, login, forgotPassword, resetPassword, adminLogin } = require("../controllers/authController");
const { pickUserFields } = require("../utils/pickUserFiled");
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
module.exports = router;