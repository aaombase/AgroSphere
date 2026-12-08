const mongoose = require("mongoose");
const { body } = require("express-validator");
const Expense = require("../models/Expense");
const asyncHandler = require("../utils/asyncHandler");
const { sendResponse } = require("../utils/response");
const AppError = require("../utils/AppError");

const EXPENSE_CATEGORIES = [
  "seeds",
  "fertilizer",
  "labor",
  "equipment",
  "pesticide",
  "irrigation",
  "transport",
  "other",
];

const createExpenseValidation = [
  body("amount")
    .isFloat({ gt: 0 })
    .withMessage("Amount must be greater than zero"),
  body("category")
    .isIn(EXPENSE_CATEGORIES)
    .withMessage("A valid expense category is required"),
  body("description")
    .optional({ values: "null" })
    .trim()
    .isLength({ max: 200 })
    .withMessage("Description cannot exceed 200 characters"),
  body("date")
    .isISO8601({ strict: true })
    .withMessage("A valid expense date is required"),
];

const updateExpenseValidation = [
  body("amount")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Amount must be greater than zero"),
  body("category")
    .optional()
    .isIn(EXPENSE_CATEGORIES)
    .withMessage("A valid expense category is required"),
  body("description")
    .optional({ values: "null" })
    .trim()
    .isLength({ max: 200 })
    .withMessage("Description cannot exceed 200 characters"),
  body("date")
    .optional()
    .isISO8601({ strict: true })
    .withMessage("A valid expense date is required"),
];

const getMonthRange = (month) => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month || "")) {
    throw new AppError("Month must use YYYY-MM format", 400);
  }

  const [year, monthNumber] = month.split("-").map(Number);
  return {
    start: new Date(Date.UTC(year, monthNumber - 1, 1)),
    end: new Date(Date.UTC(year, monthNumber, 1)),
  };
};

const getExpenses = asyncHandler(async (req, res) => {
  const { month, category } = req.query;
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(Number.parseInt(req.query.limit, 10) || 50, 1),
    100
  );

  const query = { farmerId: req.farmer.id };
  if (month) {
    const { start, end } = getMonthRange(month);
    query.date = { $gte: start, $lt: end };
  }
  if (category) {
    if (!EXPENSE_CATEGORIES.includes(category)) {
      throw new AppError("Invalid expense category", 400);
    }
    query.category = category;
  }

  const [expenses, total] = await Promise.all([
    Expense.find(query)
      .sort({ date: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Expense.countDocuments(query),
  ]);

  return sendResponse(res, 200, "Expenses retrieved successfully", {
    expenses,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

const createExpense = asyncHandler(async (req, res) => {
  const { amount, category, description, date } = req.body;
  const expense = await Expense.create({
    farmerId: req.farmer.id,
    amount,
    category,
    description: description || "",
    date: new Date(date),
  });

  return sendResponse(res, 201, "Expense created successfully", { expense });
});

const updateExpense = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError("Invalid expense id", 400);
  }

  const allowedFields = ["amount", "category", "description", "date"];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = field === "date" ? new Date(req.body[field]) : req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError("At least one expense field must be provided", 400);
  }

  const expense = await Expense.findOne({
    _id: req.params.id,
    farmerId: req.farmer.id,
  });

  if (!expense) {
    throw new AppError("Expense not found", 404);
  }

  Object.assign(expense, updates);
  await expense.save();

  return sendResponse(res, 200, "Expense updated successfully", { expense });
});

const deleteExpense = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError("Invalid expense id", 400);
  }

  const expense = await Expense.findOneAndDelete({
    _id: req.params.id,
    farmerId: req.farmer.id,
  });

  if (!expense) {
    throw new AppError("Expense not found", 404);
  }

  return sendResponse(res, 200, "Expense deleted successfully", {
    id: expense._id,
  });
});

const getExpenseSummary = asyncHandler(async (req, res) => {
  const { start, end } = getMonthRange(req.query.month);
  const [summary] = await Expense.aggregate([
    {
      $match: {
        farmerId: new mongoose.Types.ObjectId(req.farmer.id),
        date: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: "$category",
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
    { $sort: { total: -1 } },
  ]);

  const categories = Object.fromEntries(
    EXPENSE_CATEGORIES.map((category) => [category, 0])
  );
  const categoryCounts = Object.fromEntries(
    EXPENSE_CATEGORIES.map((category) => [category, 0])
  );

  const rows = summary ? [summary] : [];
  // The aggregation below returns one row per category; keep the result shape
  // stable so clients can render categories with no spending as zero.
  const grouped = rows.length ? rows : [];
  const total = grouped.reduce((sum, row) => sum + row.total, 0);

  return sendResponse(res, 200, "Expense summary retrieved successfully", {
    month: req.query.month,
    total,
    count: grouped.reduce((sum, row) => sum + row.count, 0),
    categories,
    categoryCounts,
  });
});

module.exports = {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
  createExpenseValidation,
  updateExpenseValidation,
};
