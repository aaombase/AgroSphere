const express = require("express");
const router = express.Router();
const {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
  createExpenseValidation,
  updateExpenseValidation,
} = require("../controllers/expenseController");
const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

router.use(protect);

router.get("/summary", getExpenseSummary);
router.get("/", getExpenses);
router.post("/", validate(createExpenseValidation), createExpense);
router.put("/:id", validate(updateExpenseValidation), updateExpense);
router.delete("/:id", deleteExpense);

module.exports = router;
