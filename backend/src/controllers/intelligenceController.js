const { body } = require("express-validator");
const Farm = require("../models/Farm");
const SensorReading = require("../models/SensorReading");
const MarketPriceHistory = require("../models/MarketPriceHistory");
const aiOrchestrator = require("../services/aiOrchestrator");
const asyncHandler = require("../utils/asyncHandler");
const { sendResponse } = require("../utils/response");
const AppError = require("../utils/AppError");

const unifiedValidation = [
  body("crop").trim().notEmpty().withMessage("Crop is required"),
  body("mandi").trim().notEmpty().withMessage("Mandi is required"),
];

const forecastValidation = [
  body("mandi").trim().notEmpty().withMessage("Mandi is required"),
  body("commodity").trim().notEmpty().withMessage("Commodity is required"),
];

const getUnifiedIntelligence = asyncHandler(async (req, res) => {
  const { crop, mandi, storageCost } = req.body;

  const farm = await Farm.findOne({ farmerId: req.farmer.id });
  if (!farm) {
    throw new AppError("No farm found. Please create a farm first.", 404);
  }

  const latestReading = await SensorReading.findOne({ farmId: farm._id })
    .sort({ createdAt: -1 })
    .limit(1);

  const intelligence = await aiOrchestrator.getUnifiedIntelligence(
    {
      mandi,
      commodity: crop,
      lat: req.farmer.location?.lat,
      lon: req.farmer.location?.lon,
      storageCost: storageCost || 0,
    },
    req,
  );

  const responseData = {
    farm_profile: {
      area: farm.area,
      soil: farm.soil,
      irrigation: farm.irrigationType,
      crop_history: farm.cropHistory,
    },
    hardware_snapshot: latestReading
      ? {
          temperature: latestReading.temperature,
          humidity: latestReading.humidity,
          soil_npk: {
            nitrogen: latestReading.nitrogen,
            phosphorus: latestReading.phosphorus,
            potassium: latestReading.potassium,
          },
          soil_ph: latestReading.ph,
          soil_moisture: latestReading.moisture,
          last_updated: latestReading.createdAt,
        }
      : null,
    ...intelligence,
    climate_risk: latestReading
      ? {
          temperature_risk:
            latestReading.temperature > 35
              ? "high"
              : latestReading.temperature > 30
                ? "medium"
                : "low",
          moisture_risk:
            latestReading.moisture < 30
              ? "high"
              : latestReading.moisture < 50
                ? "medium"
                : "low",
          overall_risk: "medium",
        }
      : null,
  };

  return sendResponse(
    res,
    200,
    "Unified intelligence generated successfully",
    responseData,
  );
});

const getForecast = asyncHandler(async (req, res) => {
  const { mandi, commodity, modelType } = req.body;

  const forecast = await aiOrchestrator.getPriceForecast(
    mandi,
    commodity,
    modelType,
    req,
  );

  await MarketPriceHistory.create({
    farmerId: req.farmer._id,
    mandi,
    commodity,
    modelType: modelType || "baseline",
    currentPrice: forecast.predictions?.[0]?.predicted_price,
    predictedPeak: forecast.predictions
      ? Math.max(...forecast.predictions.map((p) => p.predicted_price))
      : null,
    avgPrice90d: forecast.summary?.avg_price,
    trend: forecast.summary?.trend,
    priceChangePercent: forecast.summary?.price_change_percent,
    fullForecastResponse: forecast,
  }).catch((err) =>
    console.error("Failed to save market history:", err.message),
  );

  return sendResponse(res, 200, "Forecast generated successfully", forecast);
});

const getSellingDecision = asyncHandler(async (req, res) => {
  const { mandi, commodity, storageCost, thresholdPercent } = req.body;

  if (!mandi || !commodity) {
    throw new AppError("Please provide mandi and commodity", 400);
  }

  const decision = await aiOrchestrator.getSellingDecision(
    mandi,
    commodity,
    storageCost,
    thresholdPercent,
    req,
  );

  return sendResponse(
    res,
    200,
    "Selling decision generated successfully",
    decision,
  );
});

const getNearbyMandis = asyncHandler(async (req, res) => {
  const { commodity, radiusKm, limit, latitude, longitude } = req.body;

  if (!commodity) {
    throw new AppError("Please provide commodity", 400);
  }

  // Get location from request body or farmer profile
  let lat, lon;

  if (latitude && longitude) {
    lat = latitude;
    lon = longitude;
  } else if (req.farmer && req.farmer.location) {
    lat = req.farmer.location.lat;
    lon = req.farmer.location.lon;
  } else {
    throw new AppError("Please provide latitude and longitude", 400);
  }

  const mandis = await aiOrchestrator.getNearbyMandis(
    lat,
    lon,
    commodity,
    radiusKm,
    limit,
    req,
  );

  return sendResponse(res, 200, "Nearby mandis retrieved successfully", mandis);
});

const getCommodities = asyncHandler(async (req, res) => {
  const commodities = await aiOrchestrator.getCommodities(req);
  return sendResponse(
    res,
    200,
    "Commodities retrieved successfully",
    commodities,
  );
});

const getMarkets = asyncHandler(async (req, res) => {
  const markets = await aiOrchestrator.getMarkets(req);
  return sendResponse(res, 200, "Markets retrieved successfully", markets);
});

module.exports = {
  getUnifiedIntelligence,
  getForecast,
  getSellingDecision,
  getNearbyMandis,
  getCommodities,
  getMarkets,
  unifiedValidation,
  forecastValidation,
};
