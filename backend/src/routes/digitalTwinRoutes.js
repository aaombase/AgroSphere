const express = require("express");
const router = express.Router();
const {
  runSimulation,
  getSimulationHistory,
  getSimulationById,
  compareSimulations,
  deleteSimulation,
  simulationValidation,
} = require("../controllers/digitalTwinController");
const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

router.post("/simulate", protect, validate(simulationValidation), runSimulation);
router.get("/history", protect, getSimulationHistory);
router.get("/simulation/:id", protect, getSimulationById);
router.post("/compare", protect, compareSimulations);
router.delete("/simulation/:id", protect, deleteSimulation);

module.exports = router;
