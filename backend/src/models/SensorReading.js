const mongoose = require("mongoose");

const sensorReadingSchema = new mongoose.Schema(
  {
    farmId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farm",
      required: true,
    },
    temperature: {
      type: Number,
      required: true,
    },
    humidity: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    nitrogen: {
      type: Number,
      default: 0,
      min: 0,
    },
    phosphorus: {
      type: Number,
      default: 0,
      min: 0,
    },
    potassium: {
      type: Number,
      default: 0,
      min: 0,
    },
    ph: {
      type: Number,
      default: 7.0,
      min: 0,
      max: 14,
    },
    moisture: {
      type: Number,
      default: 50,
      min: 0,
      max: 100,
    },
  },
  { timestamps: true }
);

sensorReadingSchema.index({ farmId: 1, createdAt: -1 });

module.exports = mongoose.model("SensorReading", sensorReadingSchema);
