const express = require("express");
const router = express.Router();

const rateLimit = require("express-rate-limit");
const {
  register,
  loginUser,
  fetchPendingManufacturers,
  authorizeManufacturer,
  declineManufacturer,
  updatePassword,
  approveManufacturer,
  completeProfile,
  sendSignupOtp,
  verifySignupOtp
} = require("../controllers/authController");
const authenticate = require("../middleware/authMiddleware");

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: "Too many OTP requests. Please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/register", register);
router.post("/signup/send-otp", otpLimiter, sendSignupOtp);
router.post("/signup/verify-otp", otpLimiter, verifySignupOtp);
router.post("/login", loginUser);
router.post("/complete-profile", authenticate, completeProfile);
router.get("/pending-manufacturers", fetchPendingManufacturers);
router.post("/authorize", authorizeManufacturer);
router.post("/decline-manufacturer", declineManufacturer);
router.put("/update-password", updatePassword);
router.post("/approveMf", approveManufacturer);

router.get("/me", authenticate, async (req, res) => {
  try {
    res.status(200).json(req.user);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch user details." });
  }
});


module.exports = router;
