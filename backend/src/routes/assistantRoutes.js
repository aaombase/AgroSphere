const express = require("express");
const router = express.Router();
const {
  queryAssistant,
  queryValidation,
} = require("../controllers/assistantController");
const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

router.post("/query", protect, validate(queryValidation), queryAssistant);

module.exports = router;
