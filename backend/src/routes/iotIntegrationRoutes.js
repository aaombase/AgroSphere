const express = require("express");
const router = express.Router();
const iotIntegrationController = require("../controllers/iotIntegrationController");
const { protect } = require("../middleware/authMiddleware");

router.get("/sensor-data/latest", iotIntegrationController.getLatestSensorData);
router.post(
  "/sensor-data/with-fallback",
  iotIntegrationController.getSensorDataWithFallback,
);
router.get("/hardware/status", iotIntegrationController.checkHardwareStatus);

router.post(
  "/analysis/terra-vitals",
  iotIntegrationController.getTerraVitalsAnalysis,
);
router.post(
  "/analysis/climate-resilience",
  iotIntegrationController.getClimateResilience,
);
router.post(
  "/analysis/yield-prediction",
  iotIntegrationController.getYieldPrediction,
);
router.post(
  "/analysis/comprehensive",
  iotIntegrationController.getComprehensiveAnalysis,
);

router.post(
  "/intelligence/price-forecast",
  iotIntegrationController.getPriceForecast,
);
router.post(
  "/intelligence/selling-decision",
  iotIntegrationController.getSellingDecision,
);
router.post(
  "/intelligence/nearby-mandis",
  iotIntegrationController.getNearbyMandis,
);
router.post(
  "/intelligence/prescriptive",
  iotIntegrationController.getPrescriptiveRecommendation,
);

module.exports = router;
