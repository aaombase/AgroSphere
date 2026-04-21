const { body } = require("express-validator");
const SensorReading = require("../models/SensorReading");
const Farm = require("../models/Farm");
const asyncHandler = require("../utils/asyncHandler");
const { sendResponse } = require("../utils/response");
const AppError = require("../utils/AppError");

const sensorDataValidation = [
  body("temperature").isNumeric().withMessage("Temperature is required"),
  body("humidity").isNumeric().withMessage("Humidity is required"),
];

const storeSensorData = asyncHandler(async (req, res) => {
  const {
    temperature,
    humidity,
    nitrogen,
    phosphorus,
    potassium,
    ph,
    moisture,
  } = req.body;

  const farm = await Farm.findOne({ farmerId: req.farmer.id });
  if (!farm) {
    throw new AppError("No farm found. Please create a farm first.", 404);
  }

  const reading = await SensorReading.create({
    farmId: farm._id,
    temperature,
    humidity,
    nitrogen: nitrogen || 0,
    phosphorus: phosphorus || 0,
    potassium: potassium || 0,
    ph: ph || 7.0,
    moisture: moisture || 50,
  });

  farm.soil = {
    nitrogen: nitrogen || farm.soil.nitrogen,
    phosphorus: phosphorus || farm.soil.phosphorus,
    potassium: potassium || farm.soil.potassium,
    ph: ph || farm.soil.ph,
    moisture: moisture || farm.soil.moisture,
  };
  await farm.save();

  return sendResponse(res, 201, "Sensor data stored successfully", { reading });
});

const getLatestReading = asyncHandler(async (req, res) => {
  // If authenticated, get farm-specific data
  if (req.farmer && req.farmer.id) {
    const farm = await Farm.findOne({ farmerId: req.farmer.id });
    if (!farm) {
      throw new AppError("No farm found", 404);
    }

    const reading = await SensorReading.findOne({ farmId: farm._id })
      .sort({ createdAt: -1 })
      .limit(1);

    if (!reading) {
      throw new AppError("No sensor data found", 404);
    }

    return sendResponse(res, 200, "Latest reading retrieved", { reading });
  }

  // For unauthenticated users, return latest reading from any farm
  const reading = await SensorReading.findOne()
    .sort({ createdAt: -1 })
    .limit(1);

  if (!reading) {
    throw new AppError("No sensor data found", 404);
  }

  return sendResponse(res, 200, "Latest reading retrieved", { reading });
});

const getSensorHistory = asyncHandler(async (req, res) => {
  const { limit = 100 } = req.query;

  // If authenticated, get farm-specific data
  if (req.farmer && req.farmer.id) {
    const farm = await Farm.findOne({ farmerId: req.farmer.id });
    if (!farm) {
      throw new AppError("No farm found", 404);
    }

    const readings = await SensorReading.find({ farmId: farm._id })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    return sendResponse(res, 200, "Sensor history retrieved", {
      count: readings.length,
      readings,
    });
  }

  // For unauthenticated users, return latest readings from all farms
  const readings = await SensorReading.find()
    .sort({ createdAt: -1 })
    .limit(parseInt(limit));

  return sendResponse(res, 200, "Sensor history retrieved", {
    count: readings.length,
    readings,
  });
});

module.exports = {
  storeSensorData,
  getLatestReading,
  getSensorHistory,
  sensorDataValidation,
};
