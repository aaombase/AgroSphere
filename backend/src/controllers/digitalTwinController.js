const { body } = require("express-validator");
const Simulation = require("../models/Simulation");
const digitalTwinService = require("../services/digitalTwinService");
const asyncHandler = require("../utils/asyncHandler");
const { sendResponse } = require("../utils/response");
const AppError = require("../utils/AppError");

const simulationValidation = [
  body("crop").trim().notEmpty().withMessage("Crop is required"),
  body("mandi").trim().notEmpty().withMessage("Mandi is required"),
  body("plantingDelayDays")
    .optional()
    .isInt({ min: 0, max: 90 })
    .withMessage("Planting delay must be between 0 and 90 days"),
  body("fertilizerAdjustmentPercent")
    .optional()
    .isFloat({ min: -50, max: 100 })
    .withMessage("Fertilizer adjustment must be between -50% and 100%"),
  body("projectionYears")
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage("Projection years must be between 1 and 10"),
];

const runSimulation = asyncHandler(async (req, res) => {
  const {
    crop,
    mandi,
    plantingDelayDays = 0,
    fertilizerAdjustmentPercent = 0,
    projectionYears = 5,
  } = req.body;

  const simulationResult = await digitalTwinService.simulateScenario({
    farmerId: req.farmer.id,
    crop,
    mandi,
    plantingDelayDays,
    fertilizerAdjustmentPercent,
    projectionYears,
  });

  const simulation = await Simulation.create({
    farmerId: req.farmer.id,
    baseFarmSnapshot: simulationResult.baseFarmSnapshot,
    scenarioInputs: simulationResult.scenarioInputs,
    baselineResult: simulationResult.baselineResult,
    scenarioResult: simulationResult.scenarioResult,
    multiYearProjection: simulationResult.multiYearProjection,
    climateImpact: simulationResult.climateImpact,
    projectedFarmValue: simulationResult.projectedFarmValue,
    recommendation: simulationResult.recommendation,
    profitDifference: simulationResult.profitDifference,
  });

  return sendResponse(res, 200, "Simulation completed successfully", {
    simulation_id: simulation._id,
    baseline_profit: simulationResult.baselineResult.profit,
    scenario_profit: simulationResult.scenarioResult.profit,
    profit_difference: simulationResult.profitDifference,
    profit_change_percent: simulationResult.baselineResult.profit
      ? Math.round(
          (simulationResult.profitDifference /
            simulationResult.baselineResult.profit) *
            100
        )
      : 0,
    baseline_yield: simulationResult.baselineResult.yield,
    scenario_yield: simulationResult.scenarioResult.yield,
    yield_difference:
      simulationResult.scenarioResult.yield -
      simulationResult.baselineResult.yield,
    multi_year_projection: simulationResult.multiYearProjection,
    climate_impact: simulationResult.climateImpact,
    projected_farm_value: simulationResult.projectedFarmValue,
    recommendation: simulationResult.recommendation,
    scenario_inputs: simulationResult.scenarioInputs,
    timestamp: simulation.createdAt,
  });
});

const getSimulationHistory = asyncHandler(async (req, res) => {
  const { limit = 10, page = 1 } = req.query;
  const parsedLimit = parseInt(limit);
  const parsedPage = parseInt(page);

  const simulations = await Simulation.find({ farmerId: req.farmer.id })
    .sort({ createdAt: -1 })
    .limit(parsedLimit)
    .skip((parsedPage - 1) * parsedLimit)
    .select("-__v");

  const total = await Simulation.countDocuments({ farmerId: req.farmer.id });

  return sendResponse(res, 200, "Simulation history retrieved", {
    simulations,
    count: simulations.length,
    total,
    page: parsedPage,
    pages: Math.ceil(total / parsedLimit),
  });
});

const getSimulationById = asyncHandler(async (req, res) => {
  const simulation = await Simulation.findOne({
    _id: req.params.id,
    farmerId: req.farmer.id,
  });

  if (!simulation) {
    throw new AppError("Simulation not found", 404);
  }

  return sendResponse(res, 200, "Simulation retrieved", { simulation });
});

const compareSimulations = asyncHandler(async (req, res) => {
  const { simulationIds } = req.body;

  if (
    !simulationIds ||
    !Array.isArray(simulationIds) ||
    simulationIds.length < 2
  ) {
    throw new AppError(
      "Please provide at least 2 simulation IDs to compare",
      400
    );
  }

  const simulations = await Simulation.find({
    _id: { $in: simulationIds },
    farmerId: req.farmer.id,
  }).select("-__v");

  if (simulations.length < 2) {
    throw new AppError("Not enough simulations found", 404);
  }

  const comparison = simulations.map((sim) => ({
    simulation_id: sim._id,
    scenario_inputs: sim.scenarioInputs,
    profit_difference: sim.profitDifference,
    scenario_profit: sim.scenarioResult.profit,
    climate_risk: sim.climateImpact.risk_level,
    npv_5_year: sim.projectedFarmValue.npv_5_year,
    recommendation: sim.recommendation,
    created_at: sim.createdAt,
  }));

  const bestScenario = comparison.reduce((best, current) =>
    current.scenario_profit > best.scenario_profit ? current : best
  );

  return sendResponse(res, 200, "Simulations compared successfully", {
    count: comparison.length,
    simulations: comparison,
    best_scenario: bestScenario,
  });
});

const deleteSimulation = asyncHandler(async (req, res) => {
  const simulation = await Simulation.findOneAndDelete({
    _id: req.params.id,
    farmerId: req.farmer.id,
  });

  if (!simulation) {
    throw new AppError("Simulation not found", 404);
  }

  return sendResponse(res, 200, "Simulation deleted successfully", null);
});

module.exports = {
  runSimulation,
  getSimulationHistory,
  getSimulationById,
  compareSimulations,
  deleteSimulation,
  simulationValidation,
};
