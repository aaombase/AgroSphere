const mongoose = require("mongoose");

const yieldPredictionHistorySchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farmer",
      required: true,
    },
    farmId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farm",
      default: null,
    },
    crop: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    district: {
      type: String,
      lowercase: true,
      trim: true,
    },
    season: {
      type: String,
      lowercase: true,
      trim: true,
    },
    area: {
      type: Number,
      min: 0,
    },
    inputData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    predictedYield: {
      type: Number,
      required: true,
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100,
    },
    dataSource: {
      type: String,
      enum: ["hardware", "manual"],
      default: "manual",
    },
    fullResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  { timestamps: true }
);

yieldPredictionHistorySchema.index({ farmerId: 1, createdAt: -1 });
yieldPredictionHistorySchema.index({ crop: 1, district: 1 });

module.exports = mongoose.model(
  "YieldPredictionHistory",
  yieldPredictionHistorySchema
);
