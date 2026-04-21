const express = require("express");
const router = express.Router();
const {
  getAlerts,
  markAsRead,
  markAllAsRead,
  createAlert,
  createAlertValidation,
} = require("../controllers/alertController");
const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

router.get("/", protect, getAlerts);
router.put("/read/all", protect, markAllAsRead);
router.put("/read/:id", protect, markAsRead);
router.post("/create", protect, validate(createAlertValidation), createAlert);

module.exports = router;
