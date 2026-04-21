const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farmer",
      required: true,
    },
    type: {
      type: String,
      enum: ["price", "weather", "pest", "disease", "irrigation", "general"],
      required: true,
    },
    message: {
      type: String,
      required: true,
      maxlength: 1000,
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

alertSchema.index({ farmerId: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model("Alert", alertSchema);
