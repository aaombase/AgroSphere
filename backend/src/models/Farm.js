const mongoose = require("mongoose");

const farmSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farmer",
      required: true,
    },
    name: {
      type: String,
      trim: true,
      default: "My Farm",
    },
    area: {
      type: Number,
      required: [true, "Please provide farm area in acres"],
      min: [0.1, "Area must be at least 0.1 acres"],
    },
    soil: {
      nitrogen: { type: Number, default: 0, min: 0 },
      phosphorus: { type: Number, default: 0, min: 0 },
      potassium: { type: Number, default: 0, min: 0 },
      ph: { type: Number, default: 7.0, min: 0, max: 14 },
      moisture: { type: Number, default: 50, min: 0, max: 100 },
    },
    irrigationType: {
      type: String,
      enum: ["drip", "sprinkler", "flood", "none"],
      default: "none",
    },
    cropHistory: [
      {
        crop: { type: String, required: true },
        season: { type: String },
        year: { type: Number },
        yield: { type: Number, min: 0 },
      },
    ],
  },
  { timestamps: true }
);

farmSchema.index({ farmerId: 1 });

module.exports = mongoose.model("Farm", farmSchema);
