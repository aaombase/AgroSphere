const express = require("express");
const router = express.Router();
const {
  createFarm,
  getMyFarm,
  updateFarm,
  createFarmValidation,
} = require("../controllers/farmController");
const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

router.post("/create", protect, validate(createFarmValidation), createFarm);
router.get("/my", protect, getMyFarm);
router.put("/update", protect, updateFarm);

module.exports = router;
