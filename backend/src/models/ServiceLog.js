const mongoose = require("mongoose");

const serviceLogSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farmer",
      default: null,
    },
    serviceName: {
      type: String,
      required: true,
      enum: [
        "price_forecast",
        "advanced_forecast",
        "selling_decision",
        "nearby_mandis",
        "demand_signal",
        "assistant",
        "terra_vitals",
        "climate_resilience",
        "yield_prediction",
        "prescriptive",
        "comprehensive",
        "unified_intelligence",
        "digital_twin",
      ],
    },
    endpoint: {
      type: String,
      required: true,
    },
    requestPayload: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    responseStatus: {
      type: String,
      enum: ["success", "error", "timeout", "unavailable"],
      required: true,
    },
    responsePayload: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    errorMessage: {
      type: String,
      default: null,
    },
    executionMs: {
      type: Number,
      required: true,
    },
    totalExecutionMs: {
      type: Number,
      default: null,
    },
  },
  { timestamps: true }
);

serviceLogSchema.index({ farmerId: 1, createdAt: -1 });
serviceLogSchema.index({ serviceName: 1, createdAt: -1 });
serviceLogSchema.index({ responseStatus: 1 });
serviceLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });

module.exports = mongoose.model("ServiceLog", serviceLogSchema);
