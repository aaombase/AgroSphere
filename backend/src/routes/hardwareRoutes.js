const express = require("express");
const router = express.Router();
const {
  storeSensorData,
  getLatestReading,
  getSensorHistory,
  sensorDataValidation,
} = require("../controllers/hardwareController");
const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

router.post("/sensor-data", validate(sensorDataValidation), storeSensorData);
router.get("/latest", getLatestReading);
router.get("/history", getSensorHistory);

module.exports = router;
