const { body } = require("express-validator");
const Farm = require("../models/Farm");
const SensorReading = require("../models/SensorReading");
const asyncHandler = require("../utils/asyncHandler");
const { sendResponse } = require("../utils/response");
const AppError = require("../utils/AppError");

const createFarmValidation = [
  body("area")
    .isFloat({ min: 0.1 })
    .withMessage("Farm area must be at least 0.1 acres"),
];

const createFarm = asyncHandler(async (req, res) => {
  const { area, soil, irrigationType, cropHistory, name } = req.body;

  const existingFarm = await Farm.findOne({ farmerId: req.farmer.id });
  if (existingFarm) {
    throw new AppError(
      "Farmer already has a farm. Use update endpoint instead.",
      400
    );
  }

  const farm = await Farm.create({
    farmerId: req.farmer.id,
    name: name || "My Farm",
    area,
    soil: soil || {},
    irrigationType: irrigationType || "none",
    cropHistory: cropHistory || [],
  });

  return sendResponse(res, 201, "Farm created successfully", { farm });
});

const getMyFarm = asyncHandler(async (req, res) => {
  const farm = await Farm.findOne({ farmerId: req.farmer.id });

  if (!farm) {
    throw new AppError("No farm found for this farmer", 404);
  }

  const latestReading = await SensorReading.findOne({ farmId: farm._id })
    .sort({ createdAt: -1 })
    .limit(1);

  return sendResponse(res, 200, "Farm retrieved successfully", {
    farm,
    latestSensorReading: latestReading,
  });
});

const updateFarm = asyncHandler(async (req, res) => {
  const { area, soil, irrigationType, cropHistory, name } = req.body;

  const farm = await Farm.findOne({ farmerId: req.farmer.id });

  if (!farm) {
    throw new AppError("No farm found for this farmer", 404);
  }

  if (area) farm.area = area;
  if (name) farm.name = name;
  if (soil) farm.soil = { ...farm.soil.toObject(), ...soil };
  if (irrigationType) farm.irrigationType = irrigationType;
  if (cropHistory) farm.cropHistory = cropHistory;

  await farm.save();

  return sendResponse(res, 200, "Farm updated successfully", { farm });
});

module.exports = {
  createFarm,
  getMyFarm,
  updateFarm,
  createFarmValidation,
};
