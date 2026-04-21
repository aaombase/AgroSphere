const aiOrchestrator = require("./aiOrchestrator");
const Farm = require("../models/Farm");
const SensorReading = require("../models/SensorReading");

/**
 * Digital Twin Service - What-If Simulator
 * Simulates crop scenarios using existing AI services
 */

// Constants
const DISCOUNT_RATE = 0.08; // 8% discount rate for NPV
const YIELD_PENALTY_PER_DAY = 0.005; // 0.5% yield reduction per day delay
const CLIMATE_TEMP_INCREASE_PER_YEAR = 0.15; // 0.15°C per year
const SOIL_DEGRADATION_RATE = 0.02; // 2% per year with high fertilizer
const BASE_YIELD_PER_ACRE = 450; // kg per acre (simplified assumption)
const FERTILIZER_YIELD_IMPACT = 0.003; // 0.3% yield change per 1% fertilizer change

/**
 * Calculate baseline scenario (current conditions)
 */
const calculateBaseline = async (
  farmerId,
  crop,
  mandi,
  farmProfile,
  sensorData,
) => {
  try {
    // Call AI services for baseline
    const [forecast, sellingDecision, demandSignal] = await Promise.allSettled([
      aiOrchestrator.getAdvancedForecast(mandi, crop),
      aiOrchestrator.getSellingDecision(mandi, crop, 0),
      aiOrchestrator.getDemandSignal(crop),
    ]);

    // Extract forecast data
    const forecastData =
      forecast.status === "fulfilled" ? forecast.value : null;
    const sellingData =
      sellingDecision.status === "fulfilled" ? sellingDecision.value : null;
    const demandData =
      demandSignal.status === "fulfilled" ? demandSignal.value : null;

    // Calculate baseline yield (simplified)
    const baseYield = calculateYield(farmProfile, sensorData, 0, 0);

    // Calculate baseline profit
    const peakPrice = forecastData?.predictions
      ? Math.max(...forecastData.predictions.map((p) => p.predicted_price))
      : 3000;

    const avgPrice = forecastData?.summary?.avg_price || peakPrice * 0.9;

    // Simplified cost calculation
    const costPerAcre = 15000; // Base cost per acre
    const totalCost = costPerAcre * farmProfile.area;
    const totalRevenue = avgPrice * baseYield;
    const baselineProfit = totalRevenue - totalCost;

    return {
      yield: baseYield,
      peak_price: peakPrice,
      avg_price: avgPrice,
      total_revenue: totalRevenue,
      total_cost: totalCost,
      profit: baselineProfit,
      forecast_data: forecastData,
      selling_data: sellingData,
      demand_data: demandData,
    };
  } catch (error) {
    console.error("Baseline calculation error:", error.message);
    throw new Error(`Failed to calculate baseline: ${error.message}`);
  }
};

/**
 * Calculate yield based on farm conditions and modifications
 */
const calculateYield = (
  farmProfile,
  sensorData,
  plantingDelayDays,
  fertilizerAdjustmentPercent,
) => {
  // Base yield per acre
  let yieldPerAcre = BASE_YIELD_PER_ACRE;

  // Soil quality impact
  if (sensorData) {
    const soilQuality =
      (sensorData.nitrogen + sensorData.phosphorus + sensorData.potassium) / 3;
    const soilFactor = soilQuality / 50; // Normalize around 50
    yieldPerAcre *= soilFactor;
  }

  // Planting delay penalty
  if (plantingDelayDays > 0) {
    const delayPenalty = 1 - plantingDelayDays * YIELD_PENALTY_PER_DAY;
    yieldPerAcre *= Math.max(delayPenalty, 0.7); // Minimum 70% yield
  }

  // Fertilizer adjustment impact
  if (fertilizerAdjustmentPercent !== 0) {
    const fertilizerImpact =
      1 + fertilizerAdjustmentPercent * FERTILIZER_YIELD_IMPACT;
    yieldPerAcre *= fertilizerImpact;
  }

  // Total yield
  const totalYield = yieldPerAcre * farmProfile.area;

  return Math.round(totalYield);
};

/**
 * Calculate scenario with modifications
 */
const calculateScenario = async (
  farmerId,
  crop,
  mandi,
  farmProfile,
  sensorData,
  plantingDelayDays,
  fertilizerAdjustmentPercent,
) => {
  try {
    // Calculate modified yield
    const scenarioYield = calculateYield(
      farmProfile,
      sensorData,
      plantingDelayDays,
      fertilizerAdjustmentPercent,
    );

    // Call AI services (same as baseline, but in real scenario might adjust parameters)
    const [forecast, sellingDecision] = await Promise.allSettled([
      aiOrchestrator.getAdvancedForecast(mandi, crop),
      aiOrchestrator.getSellingDecision(mandi, crop, 0),
    ]);

    const forecastData =
      forecast.status === "fulfilled" ? forecast.value : null;
    const sellingData =
      sellingDecision.status === "fulfilled" ? sellingDecision.value : null;

    // Calculate scenario profit
    const peakPrice = forecastData?.predictions
      ? Math.max(...forecastData.predictions.map((p) => p.predicted_price))
      : 3000;

    const avgPrice = forecastData?.summary?.avg_price || peakPrice * 0.9;

    // Adjust cost based on fertilizer
    const baseCostPerAcre = 15000;
    const fertilizerCostAdjustment = (fertilizerAdjustmentPercent / 100) * 2000; // ₹2000 per 1% increase
    const costPerAcre = baseCostPerAcre + fertilizerCostAdjustment;
    const totalCost = costPerAcre * farmProfile.area;

    const totalRevenue = avgPrice * scenarioYield;
    const scenarioProfit = totalRevenue - totalCost;

    return {
      yield: scenarioYield,
      peak_price: peakPrice,
      avg_price: avgPrice,
      total_revenue: totalRevenue,
      total_cost: totalCost,
      profit: scenarioProfit,
      forecast_data: forecastData,
      selling_data: sellingData,
    };
  } catch (error) {
    console.error("Scenario calculation error:", error.message);
    throw new Error(`Failed to calculate scenario: ${error.message}`);
  }
};

/**
 * Project multi-year outcomes
 */
const projectMultiYear = (
  baselineResult,
  scenarioResult,
  farmProfile,
  sensorData,
  plantingDelayDays,
  fertilizerAdjustmentPercent,
  projectionYears,
) => {
  const projections = [];
  let currentYield = scenarioResult.yield;
  let currentTemp = sensorData?.temperature || 28;

  for (let year = 1; year <= projectionYears; year++) {
    // Climate trend - temperature increases
    currentTemp += CLIMATE_TEMP_INCREASE_PER_YEAR;

    // Temperature impact on yield
    let tempImpact = 1.0;
    if (currentTemp > 35) {
      tempImpact = 0.95; // 5% reduction in extreme heat
    } else if (currentTemp > 32) {
      tempImpact = 0.98; // 2% reduction in high heat
    }

    // Soil degradation if high fertilizer
    let soilDegradation = 1.0;
    if (fertilizerAdjustmentPercent > 20) {
      soilDegradation = 1 - year * SOIL_DEGRADATION_RATE;
    }

    // Calculate projected yield
    const projectedYield = Math.round(
      currentYield * tempImpact * soilDegradation,
    );

    // Price appreciation (2% per year)
    const priceAppreciation = Math.pow(1.02, year);
    const projectedPrice = scenarioResult.avg_price * priceAppreciation;

    // Calculate profit
    const costAppreciation = Math.pow(1.03, year); // Costs increase 3% per year
    const projectedCost = scenarioResult.total_cost * costAppreciation;
    const projectedRevenue = projectedPrice * projectedYield;
    const projectedProfit = projectedRevenue - projectedCost;

    // Climate risk score (0-100)
    const climateRiskScore = Math.min(
      100,
      Math.round(((currentTemp - 28) / 10) * 100 + year * 2),
    );

    projections.push({
      year,
      projected_profit: Math.round(projectedProfit),
      projected_yield: projectedYield,
      climate_risk_score: climateRiskScore,
      temperature_trend: Math.round(currentTemp * 10) / 10,
    });

    // Update yield for next iteration
    currentYield = projectedYield;
  }

  return projections;
};

/**
 * Calculate climate impact
 */
const calculateClimateImpact = (baselineResult, multiYearProjection) => {
  const lastYear = multiYearProjection[multiYearProjection.length - 1];
  const firstYear = multiYearProjection[0];

  const yieldChange =
    ((lastYear.projected_yield - baselineResult.yield) / baselineResult.yield) *
    100;
  const tempIncrease =
    lastYear.temperature_trend - (firstYear.temperature_trend - 0.15);

  let riskLevel = "LOW";
  if (lastYear.climate_risk_score > 60) {
    riskLevel = "HIGH";
  } else if (lastYear.climate_risk_score > 30) {
    riskLevel = "MEDIUM";
  }

  return {
    risk_level: riskLevel,
    impact_percent: Math.round(yieldChange * 10) / 10,
    temperature_increase: Math.round(tempIncrease * 10) / 10,
    yield_impact: Math.round(yieldChange * 10) / 10,
  };
};

/**
 * Calculate Net Present Value (NPV)
 */
const calculateNPV = (multiYearProjection, discountRate = DISCOUNT_RATE) => {
  let npv5Year = 0;
  let npv10Year = 0;

  for (let i = 0; i < multiYearProjection.length; i++) {
    const year = i + 1;
    const profit = multiYearProjection[i].projected_profit;
    const discountedProfit = profit / Math.pow(1 + discountRate, year);

    if (year <= 5) {
      npv5Year += discountedProfit;
    }
    if (year <= 10) {
      npv10Year += discountedProfit;
    }
  }

  return {
    npv_5_year: Math.round(npv5Year),
    npv_10_year: Math.round(npv10Year),
    discount_rate: discountRate,
  };
};

/**
 * Generate smart recommendation
 */
const generateRecommendation = (
  baselineResult,
  scenarioResult,
  plantingDelayDays,
  fertilizerAdjustmentPercent,
  climateImpact,
) => {
  const profitDiff = scenarioResult.profit - baselineResult.profit;
  const profitDiffPercent = (profitDiff / baselineResult.profit) * 100;

  let recommendation = "";

  if (profitDiff > 0) {
    recommendation = `✅ Recommended: This scenario improves profit by ₹${Math.abs(Math.round(profitDiff))} (${Math.round(profitDiffPercent)}%). `;

    if (plantingDelayDays > 0) {
      recommendation += `Delaying planting by ${plantingDelayDays} days allows better market timing. `;
    }

    if (fertilizerAdjustmentPercent > 0) {
      recommendation += `Increasing fertilizer by ${fertilizerAdjustmentPercent}% boosts yield. `;
    } else if (fertilizerAdjustmentPercent < 0) {
      recommendation += `Reducing fertilizer by ${Math.abs(fertilizerAdjustmentPercent)}% cuts costs without major yield loss. `;
    }
  } else {
    recommendation = `⚠️ Not Recommended: This scenario reduces profit by ₹${Math.abs(Math.round(profitDiff))} (${Math.abs(Math.round(profitDiffPercent))}%). `;
    recommendation += `Current planting strategy is more optimal. `;
  }

  // Climate warning
  if (climateImpact.risk_level === "HIGH") {
    recommendation += `⚠️ High climate risk detected - consider drought-resistant varieties.`;
  } else if (climateImpact.risk_level === "MEDIUM") {
    recommendation += `Note: Moderate climate risk over projection period.`;
  }

  return recommendation;
};

/**
 * Main simulation function
 */
const simulateScenario = async (params) => {
  const {
    farmerId,
    crop,
    mandi,
    plantingDelayDays = 0,
    fertilizerAdjustmentPercent = 0,
    projectionYears = 5,
  } = params;

  try {
    // 1. Get farm profile
    const farmProfile = await Farm.findOne({ farmerId });
    if (!farmProfile) {
      throw new Error("Farm profile not found");
    }

    // 2. Get latest sensor data
    const sensorData = await SensorReading.findOne({ farmId: farmProfile._id })
      .sort({ timestamp: -1 })
      .limit(1);

    // 3. Calculate baseline
    const baselineResult = await calculateBaseline(
      farmerId,
      crop,
      mandi,
      farmProfile,
      sensorData,
    );

    // 4. Calculate scenario
    const scenarioResult = await calculateScenario(
      farmerId,
      crop,
      mandi,
      farmProfile,
      sensorData,
      plantingDelayDays,
      fertilizerAdjustmentPercent,
    );

    // 5. Multi-year projection
    const multiYearProjection = projectMultiYear(
      baselineResult,
      scenarioResult,
      farmProfile,
      sensorData,
      plantingDelayDays,
      fertilizerAdjustmentPercent,
      projectionYears,
    );

    // 6. Climate impact
    const climateImpact = calculateClimateImpact(
      baselineResult,
      multiYearProjection,
    );

    // 7. NPV calculation
    const projectedFarmValue = calculateNPV(multiYearProjection);

    // 8. Generate recommendation
    const recommendation = generateRecommendation(
      baselineResult,
      scenarioResult,
      plantingDelayDays,
      fertilizerAdjustmentPercent,
      climateImpact,
    );

    // 9. Calculate profit difference
    const profitDifference = scenarioResult.profit - baselineResult.profit;

    return {
      baseFarmSnapshot: {
        area: farmProfile.area,
        soil: farmProfile.soil,
        irrigation: farmProfile.irrigationType,
        sensor_data: sensorData
          ? {
              temperature: sensorData.temperature,
              humidity: sensorData.humidity,
              soil_moisture: sensorData.moisture,
            }
          : null,
      },
      scenarioInputs: {
        crop,
        mandi,
        plantingDelayDays,
        fertilizerAdjustmentPercent,
        projectionYears,
      },
      baselineResult: {
        yield: baselineResult.yield,
        profit: Math.round(baselineResult.profit),
        revenue: Math.round(baselineResult.total_revenue),
        cost: Math.round(baselineResult.total_cost),
        avg_price: Math.round(baselineResult.avg_price),
      },
      scenarioResult: {
        yield: scenarioResult.yield,
        profit: Math.round(scenarioResult.profit),
        revenue: Math.round(scenarioResult.total_revenue),
        cost: Math.round(scenarioResult.total_cost),
        avg_price: Math.round(scenarioResult.avg_price),
      },
      multiYearProjection,
      climateImpact,
      projectedFarmValue,
      recommendation,
      profitDifference: Math.round(profitDifference),
    };
  } catch (error) {
    console.error("Simulation error:", error.message);
    throw new Error(`Simulation failed: ${error.message}`);
  }
};

module.exports = {
  simulateScenario,
};
