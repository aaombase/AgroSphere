const jwt = require("jsonwebtoken");
const { body } = require("express-validator");
const Farmer = require("../models/Farmer");
const asyncHandler = require("../utils/asyncHandler");
const { sendResponse, sendError } = require("../utils/response");
const AppError = require("../utils/AppError");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "30d",
  });
};

const registerValidation = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("phone")
    .matches(/^[0-9]{10}$/)
    .withMessage("Valid 10-digit phone number is required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("language").optional().isIn(["en", "hi", "mr"]),
];

const loginValidation = [
  body("phone").notEmpty().withMessage("Phone number is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

const register = asyncHandler(async (req, res) => {
  const { name, phone, password, language, location, email } = req.body;

  const farmerExists = await Farmer.findOne({ phone });
  if (farmerExists) {
    throw new AppError("Farmer with this phone number already exists", 400);
  }

  const farmer = await Farmer.create({
    name,
    phone,
    password,
    email: email || undefined,
    language: language || "en",
    location: location || {},
  });

  const token = generateToken(farmer._id);

  return sendResponse(res, 201, "Farmer registered successfully", {
    farmer: {
      id: farmer._id,
      name: farmer.name,
      phone: farmer.phone,
      email: farmer.email,
      language: farmer.language,
      location: farmer.location,
      role: farmer.role,
    },
    token,
  });
});

const login = asyncHandler(async (req, res) => {
  const { phone, password } = req.body;

  const farmer = await Farmer.findOne({ phone }).select("+password");
  if (!farmer) {
    throw new AppError("Invalid credentials", 401);
  }

  const isMatch = await farmer.matchPassword(password);
  if (!isMatch) {
    throw new AppError("Invalid credentials", 401);
  }

  const token = generateToken(farmer._id);

  return sendResponse(res, 200, "Login successful", {
    farmer: {
      id: farmer._id,
      name: farmer.name,
      phone: farmer.phone,
      email: farmer.email,
      language: farmer.language,
      location: farmer.location,
      role: farmer.role,
    },
    token,
  });
});

const getMe = asyncHandler(async (req, res) => {
  const farmer = await Farmer.findById(req.farmer.id);

  if (!farmer) {
    throw new AppError("Farmer not found", 404);
  }

  return sendResponse(res, 200, "Profile retrieved successfully", {
    farmer: {
      id: farmer._id,
      name: farmer.name,
      phone: farmer.phone,
      email: farmer.email,
      language: farmer.language,
      location: farmer.location,
      role: farmer.role,
      createdAt: farmer.createdAt,
    },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, language, location, email } = req.body;
  const farmer = await Farmer.findById(req.farmer.id);

  if (!farmer) {
    throw new AppError("Farmer not found", 404);
  }

  if (name) farmer.name = name;
  if (language) farmer.language = language;
  if (location) farmer.location = location;
  if (email) farmer.email = email;

  await farmer.save();

  return sendResponse(res, 200, "Profile updated successfully", {
    farmer: {
      id: farmer._id,
      name: farmer.name,
      phone: farmer.phone,
      email: farmer.email,
      language: farmer.language,
      location: farmer.location,
      role: farmer.role,
    },
  });
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  registerValidation,
  loginValidation,
};
