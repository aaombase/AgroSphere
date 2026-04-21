const { body } = require("express-validator");
const Alert = require("../models/Alert");
const asyncHandler = require("../utils/asyncHandler");
const { sendResponse } = require("../utils/response");
const AppError = require("../utils/AppError");

const createAlertValidation = [
  body("type")
    .isIn(["price", "weather", "pest", "disease", "irrigation", "general"])
    .withMessage("Valid alert type is required"),
  body("message").trim().notEmpty().withMessage("Message is required"),
  body("severity")
    .optional()
    .isIn(["low", "medium", "high", "critical"]),
];

const getAlerts = asyncHandler(async (req, res) => {
  const { isRead, type, limit = 50 } = req.query;

  const query = { farmerId: req.farmer.id };
  if (isRead !== undefined) query.isRead = isRead === "true";
  if (type) query.type = type;

  const alerts = await Alert.find(query)
    .sort({ createdAt: -1 })
    .limit(parseInt(limit));

  const unreadCount = await Alert.countDocuments({
    farmerId: req.farmer.id,
    isRead: false,
  });

  return sendResponse(res, 200, "Alerts retrieved successfully", {
    alerts,
    count: alerts.length,
    unreadCount,
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  const alert = await Alert.findOne({
    _id: req.params.id,
    farmerId: req.farmer.id,
  });

  if (!alert) {
    throw new AppError("Alert not found", 404);
  }

  alert.isRead = true;
  await alert.save();

  return sendResponse(res, 200, "Alert marked as read", { alert });
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Alert.updateMany(
    { farmerId: req.farmer.id, isRead: false },
    { isRead: true }
  );

  return sendResponse(res, 200, "All alerts marked as read", null);
});

const createAlert = asyncHandler(async (req, res) => {
  const { type, message, severity } = req.body;

  const alert = await Alert.create({
    farmerId: req.farmer.id,
    type,
    message,
    severity: severity || "medium",
  });

  return sendResponse(res, 201, "Alert created", { alert });
});

module.exports = {
  getAlerts,
  markAsRead,
  markAllAsRead,
  createAlert,
  createAlertValidation,
};
