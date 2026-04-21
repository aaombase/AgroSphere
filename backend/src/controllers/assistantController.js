const { body } = require("express-validator");
const aiOrchestrator = require("../services/aiOrchestrator");
const asyncHandler = require("../utils/asyncHandler");
const { sendResponse } = require("../utils/response");
const AppError = require("../utils/AppError");

const queryValidation = [
  body("query").trim().notEmpty().withMessage("Query is required"),
];

const queryAssistant = asyncHandler(async (req, res) => {
  const { query } = req.body;
  const language = req.body.language || req.farmer?.language || "en";

  const response = await aiOrchestrator.getAssistantResponse(
    query,
    language,
    req
  );

  return sendResponse(res, 200, "Assistant response generated", response);
});

module.exports = {
  queryAssistant,
  queryValidation,
};
