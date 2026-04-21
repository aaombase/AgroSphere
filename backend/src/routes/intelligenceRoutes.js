const express = require("express");
const router = express.Router();
const {
  getUnifiedIntelligence,
  getForecast,
  getSellingDecision,
  getNearbyMandis,
  getCommodities,
  getMarkets,
  unifiedValidation,
  forecastValidation,
} = require("../controllers/intelligenceController");
const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

router.post("/unified", validate(unifiedValidation), getUnifiedIntelligence);
router.post("/forecast", validate(forecastValidation), getForecast);
router.post("/selling-decision", getSellingDecision);
router.post("/nearby-mandis", getNearbyMandis);

router.get("/commodities", getCommodities);
router.get("/markets", getMarkets);

module.exports = router;
