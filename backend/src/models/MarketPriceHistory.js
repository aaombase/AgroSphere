const mongoose = require("mongoose");

const marketPriceHistorySchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farmer",
      required: true,
    },
    mandi: {
      type: String,
      required: true,
      trim: true,
    },
    commodity: {
      type: String,
      required: true,
      trim: true,
    },
    modelType: {
      type: String,
      enum: ["baseline", "advanced", "ndvi"],
      default: "baseline",
    },
    currentPrice: {
      type: Number,
    },
    predictedPeak: {
      type: Number,
    },
    avgPrice90d: {
      type: Number,
    },
    trend: {
      type: String,
    },
    priceChangePercent: {
      type: Number,
    },
    sellingDecision: {
      recommendation: String,
      confidence: Number,
      expectedGain: Number,
      reasoning: String,
    },
    fullForecastResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  { timestamps: true }
);

marketPriceHistorySchema.index({ farmerId: 1, createdAt: -1 });
marketPriceHistorySchema.index({ mandi: 1, commodity: 1, createdAt: -1 });

module.exports = mongoose.model(
  "MarketPriceHistory",
  marketPriceHistorySchema
);
