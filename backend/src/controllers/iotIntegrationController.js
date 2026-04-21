const iotIntegrationService = require("../services/iotIntegrationService");
const asyncHandler = require("../utils/asyncHandler");
const { sendResponse, sendError } = require("../utils/response");

exports.getLatestSensorData = asyncHandler(async (req, res) => {
  const sensorData = await iotIntegrationService.getLatestSensorData();

  if (!sensorData) {
    return sendError(
      res,
      404,
      "No sensor data available from IoT hardware. Please provide manual input or check hardware connection."
    );
  }

  return sendResponse(res, 200, "Sensor data retrieved", {
    source: "hardware",
    ...sensorData,
  });
});

exports.getTerraVitalsAnalysis = asyncHandler(async (req, res) => {
  const { manualInput, cropType = "wheat", fieldSizeAcres = 1.0 } = req.body;

  const analysis = await iotIntegrationService.getTerraVitalsAnalysis({
    manualInput,
    cropType,
    fieldSizeAcres,
  });

  return sendResponse(res, 200, "TerraVitals analysis completed", analysis);
});

exports.getClimateResilience = asyncHandler(async (req, res) => {
  const {
    manualInput,
    crop = "wheat",
    region = "maharashtra",
    season = "rabi",
    areaHectares = 1.0,
    irrigationAvailable = true,
  } = req.body;

  const analysis = await iotIntegrationService.getClimateResilienceScore({
    manualInput,
    crop,
    region,
    season,
    areaHectares,
    irrigationAvailable,
  });

  return sendResponse(res, 200, "Climate resilience analysis completed", analysis);
});

exports.getYieldPrediction = asyncHandler(async (req, res) => {
  const {
    manualInput,
    crop = "wheat",
    district = "pune",
    season = "rabi",
    area = 1.0,
  } = req.body;

  const prediction = await iotIntegrationService.getYieldPrediction({
    manualInput,
    crop,
    district,
    season,
    area,
  });

  return sendResponse(res, 200, "Yield prediction completed", prediction);
});

exports.getComprehensiveAnalysis = asyncHandler(async (req, res) => {
  const {
    manualInput,
    crop = "wheat",
    region = "maharashtra",
    season = "rabi",
    area = 1.0,
  } = req.body;

  const analysis = await iotIntegrationService.getComprehensiveAnalysis({
    manualInput,
    crop,
    region,
    season,
    area,
  });

  return sendResponse(res, 200, "Comprehensive analysis completed", analysis);
});

exports.checkHardwareStatus = asyncHandler(async (req, res) => {
  const status = await iotIntegrationService.getHardwareStatus();
  return sendResponse(res, 200, "Hardware status retrieved", status);
});

exports.getSensorDataWithFallback = asyncHandler(async (req, res) => {
  const { manualInput } = req.body;
  const sensorResult =
    await iotIntegrationService.getSensorDataWithFallback(manualInput);
  return sendResponse(res, 200, "Sensor data retrieved", sensorResult);
});

exports.getPriceForecast = asyncHandler(async (req, res) => {
  const {
    manualInput,
    mandi = "Pune",
    commodity = "Onion",
    modelType = "baseline",
  } = req.body;

  const forecast = await iotIntegrationService.getPriceForecast({
    manualInput,
    mandi,
    commodity,
    modelType,
  });

  return sendResponse(res, 200, "Price forecast completed", forecast);
});

exports.getSellingDecision = asyncHandler(async (req, res) => {
  const {
    manualInput,
    mandi = "Pune",
    commodity = "Onion",
    storageCost = 0,
    thresholdPercent = 5.0,
  } = req.body;

  const decision = await iotIntegrationService.getSellingDecision({
    manualInput,
    mandi,
    commodity,
    storageCost,
    thresholdPercent,
  });

  return sendResponse(res, 200, "Selling decision completed", decision);
});

exports.getNearbyMandis = asyncHandler(async (req, res) => {
  const {
    manualInput,
    commodity = "Onion",
    radiusKm = 150,
    limit = 5,
  } = req.body;

  const mandis = await iotIntegrationService.getNearbyMandis({
    manualInput,
    commodity,
    radiusKm,
    limit,
  });

  return sendResponse(res, 200, "Nearby mandis retrieved", mandis);
});

exports.getPrescriptiveRecommendation = asyncHandler(async (req, res) => {
  const {
    manualInput,
    state = "Maharashtra",
    district = "Pune",
    areaHectares = 1.0,
    costPerHectare = 15000,
    plantingMonth = null,
    cropOptions = null,
    language = "en",
  } = req.body;

  const recommendation =
    await iotIntegrationService.getPrescriptiveRecommendation({
      manualInput,
      state,
      district,
      areaHectares,
      costPerHectare,
      plantingMonth,
      cropOptions,
      language,
    });

  return sendResponse(
    res,
    200,
    "Prescriptive recommendation completed",
    recommendation
  );
});
