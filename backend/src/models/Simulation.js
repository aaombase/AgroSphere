const mongoose = require("mongoose");

const simulationSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farmer",
      required: true,
    },
    baseFarmSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    scenarioInputs: {
      crop: { type: String, required: true },
      mandi: { type: String, required: true },
      plantingDelayDays: { type: Number, default: 0 },
      fertilizerAdjustmentPercent: { type: Number, default: 0 },
      projectionYears: { type: Number, default: 5 },
    },
    baselineResult: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    scenarioResult: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    multiYearProjection: [
      {
        year: Number,
        projected_profit: Number,
        projected_yield: Number,
        climate_risk_score: Number,
        temperature_trend: Number,
      },
    ],
    climateImpact: {
      risk_level: {
        type: String,
        enum: ["LOW", "MEDIUM", "HIGH"],
      },
      impact_percent: Number,
      temperature_increase: Number,
      yield_impact: Number,
    },
    projectedFarmValue: {
      npv_5_year: Number,
      npv_10_year: Number,
      discount_rate: Number,
    },
    recommendation: {
      type: String,
      required: true,
    },
    profitDifference: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

simulationSchema.index({ farmerId: 1, createdAt: -1 });

module.exports = mongoose.model("Simulation", simulationSchema);
