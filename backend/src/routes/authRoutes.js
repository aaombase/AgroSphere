const express = require("express");
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  registerValidation,
  loginValidation,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

router.post("/register", validate(registerValidation), register);
router.post("/login", validate(loginValidation), login);
router.get("/me", protect, getMe);
router.put("/me", protect, updateProfile);

module.exports = router;
