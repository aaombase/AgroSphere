const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farmer",
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: [true, "Expense amount is required"],
      min: [0.01, "Expense amount must be greater than zero"],
    },
    category: {
      type: String,
      required: [true, "Expense category is required"],
      enum: [
        "seeds",
        "fertilizer",
        "labor",
        "equipment",
        "pesticide",
        "irrigation",
        "transport",
        "other",
      ],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [200, "Description cannot exceed 200 characters"],
      default: "",
    },
    date: {
      type: Date,
      required: [true, "Expense date is required"],
    },
  },
  { timestamps: true }
);

expenseSchema.index({ farmerId: 1, date: -1 });
expenseSchema.index({ farmerId: 1, category: 1, date: -1 });

module.exports = mongoose.model("Expense", expenseSchema);
