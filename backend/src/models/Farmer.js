const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const farmerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide farmer name"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    phone: {
      type: String,
      required: [true, "Please provide phone number"],
      unique: true,
      match: [/^[0-9]{10}$/, "Please provide valid 10-digit phone number"],
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Please provide password"],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ["farmer", "admin"],
      default: "farmer",
    },
    language: {
      type: String,
      enum: ["en", "hi", "mr"],
      default: "en",
    },
    location: {
      lat: { type: Number },
      lon: { type: Number },
    },
  },
  { timestamps: true }
);

// Indexes are automatically created by unique:true on phone and email fields

farmerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

farmerSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("Farmer", farmerSchema);
