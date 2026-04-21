const axios = require("axios");
const aiConfig = require("../config/aiConfig");

const aiService = axios.create({
  baseURL: aiConfig.aiServiceUrl,
  timeout: aiConfig.timeout,
  headers: { "Content-Type": "application/json" },
});

const demandService = axios.create({
  baseURL: aiConfig.demandServiceUrl,
  timeout: aiConfig.timeout,
  headers: { "Content-Type": "application/json" },
});

const logServiceCall = (
  req,
  serviceName,
  endpoint,
  payload,
  startTime,
  response,
  error,
) => {
  if (!req || !req._serviceLogs) return;
  req._serviceLogs.push({
    serviceName,
    endpoint,
    requestPayload: payload,
    responseStatus: error ? "error" : "success",
    responsePayload: response ? { status: response.status } : null,
    errorMessage: error ? error.message : null,
    executionMs: Date.now() - startTime,
  });
};

const getPriceForecast = async (
  mandi,
  commodity,
  modelType = "baseline",
  req = null,
) => {
  const startTime = Date.now();
  const payload = { mandi, commodity, model_type: modelType };
  try {
    const response = await aiService.post(aiConfig.endpoints.forecast, payload);
    logServiceCall(
      req,
      "price_forecast",
      aiConfig.endpoints.forecast,
      payload,
      startTime,
      response,
      null,
    );
    return response.data;
  } catch (error) {
    logServiceCall(
      req,
      "price_forecast",
      aiConfig.endpoints.forecast,
      payload,
      startTime,
      null,
      error,
    );
    throw new Error(
      `Price forecast failed: ${error.response?.data?.error || error.message}`,
    );
  }
};

const getAdvancedForecast = async (mandi, commodity, req = null) => {
  const startTime = Date.now();
  const payload = { mandi, commodity };
  try {
    const response = await aiService.post(
      aiConfig.endpoints.forecastAdvanced,
      payload,
    );
    logServiceCall(
      req,
      "advanced_forecast",
      aiConfig.endpoints.forecastAdvanced,
      payload,
      startTime,
      response,
      null,
    );
    return response.data;
  } catch (error) {
    logServiceCall(
      req,
      "advanced_forecast",
      aiConfig.endpoints.forecastAdvanced,
      payload,
      startTime,
      null,
      error,
    );
    throw new Error(
      `Advanced forecast failed: ${error.response?.data?.error || error.message}`,
    );
  }
};

const getSellingDecision = async (
  mandi,
  commodity,
  storageCost = 0,
  thresholdPercent = 5.0,
  req = null,
) => {
  const startTime = Date.now();
  const payload = {
    mandi,
    commodity,
    storage_cost: storageCost,
    threshold_percent: thresholdPercent,
  };
  try {
    const response = await aiService.post(
      aiConfig.endpoints.sellingDecision,
      payload,
    );
    logServiceCall(
      req,
      "selling_decision",
      aiConfig.endpoints.sellingDecision,
      payload,
      startTime,
      response,
      null,
    );
    return response.data;
  } catch (error) {
    logServiceCall(
      req,
      "selling_decision",
      aiConfig.endpoints.sellingDecision,
      payload,
      startTime,
      null,
      error,
    );
    throw new Error(
      `Selling decision failed: ${error.response?.data?.error || error.message}`,
    );
  }
};

const getNearbyMandis = async (
  lat,
  lon,
  commodity,
  radiusKm = 150,
  limit = 5,
  req = null,
) => {
  const startTime = Date.now();
  const payload = {
    latitude: lat,
    longitude: lon,
    commodity,
    radius_km: radiusKm,
  };
  try {
    // Use Unified Gateway
    const axios = require("axios");
    const response = await axios.post(
      "http://localhost:9000/market/nearby-mandis",
      payload,
      { timeout: 10000 },
    );
    logServiceCall(
      req,
      "nearby_mandis",
      "http://localhost:9000/market/nearby-mandis",
      payload,
      startTime,
      response,
      null,
    );
    return response.data;
  } catch (error) {
    logServiceCall(
      req,
      "nearby_mandis",
      aiConfig.endpoints.nearbyMandis,
      payload,
      startTime,
      null,
      error,
    );
    throw new Error(
      `Nearby mandis failed: ${error.response?.data?.error || error.message}`,
    );
  }
};

const getDemandSignal = async (crop, req = null) => {
  const startTime = Date.now();
  const payload = { crop: crop.toLowerCase() };
  try {
    const response = await demandService.post(
      aiConfig.endpoints.demandPredict,
      payload,
    );
    logServiceCall(
      req,
      "demand_signal",
      aiConfig.endpoints.demandPredict,
      payload,
      startTime,
      response,
      null,
    );
    return response.data;
  } catch (error) {
    logServiceCall(
      req,
      "demand_signal",
      aiConfig.endpoints.demandPredict,
      payload,
      startTime,
      null,
      error,
    );
    return null;
  }
};

const getAssistantResponse = async (query, language = "en", req = null) => {
  const startTime = Date.now();
  const payload = { query, language };
  try {
    const response = await aiService.post(
      aiConfig.endpoints.assistant,
      payload,
    );
    logServiceCall(
      req,
      "assistant",
      aiConfig.endpoints.assistant,
      payload,
      startTime,
      response,
      null,
    );
    return response.data;
  } catch (error) {
    logServiceCall(
      req,
      "assistant",
      aiConfig.endpoints.assistant,
      payload,
      startTime,
      null,
      error,
    );
    throw new Error(
      `Assistant query failed: ${error.response?.data?.error || error.message}`,
    );
  }
};

const getCommodities = async (req = null) => {
  const startTime = Date.now();
  try {
    // Return hardcoded list of supported commodities
    const commodities = [
      "Bajra",
      "Gram",
      "Bhindi (Ladies Finger)",
      "Bottle gourd",
      "Brinjal",
      "Cabbage",
      "Cauliflower",
      "Coriander (Leaves)",
      "Cucumbar (Kheera)",
      "Green Chilli",
      "Jowar",
      "Maize",
      "Onion",
      "Soybean",
      "Tomato",
      "Wheat",
    ];

    return { commodities };
  } catch (error) {
    logServiceCall(
      req,
      "price_forecast",
      "commodities",
      {},
      startTime,
      null,
      error,
    );
    throw new Error(`Failed to fetch commodities: ${error.message}`);
  }
};

const getMarkets = async (req = null) => {
  const startTime = Date.now();
  try {
    // Return hardcoded list of supported markets
    const markets = [
      "Mumbai",
      "Pune",
      "Nashik",
      "Nagpur",
      "Aurangabad",
      "Solapur",
      "Kolhapur",
      "Ahmednagar",
      "Jalgaon",
      "Sangli",
    ];

    return { markets };
  } catch (error) {
    logServiceCall(
      req,
      "price_forecast",
      "markets",
      {},
      startTime,
      null,
      error,
    );
    throw new Error(`Failed to fetch markets: ${error.message}`);
  }
};

const checkHealth = async () => {
  const [aiHealth, demandHealth] = await Promise.allSettled([
    aiService.get(aiConfig.endpoints.health),
    demandService.get(aiConfig.endpoints.demandHealth),
  ]);

  return {
    aiService: {
      status: aiHealth.status === "fulfilled" ? "healthy" : "unhealthy",
      data: aiHealth.status === "fulfilled" ? aiHealth.value.data : null,
    },
    demandService: {
      status: demandHealth.status === "fulfilled" ? "healthy" : "unhealthy",
      data:
        demandHealth.status === "fulfilled" ? demandHealth.value.data : null,
    },
  };
};

const getUnifiedIntelligence = async (params, req = null) => {
  const { mandi, commodity, lat, lon, storageCost = 0 } = params;

  const [forecast, sellingDecision, nearbyMandis, demandSignal] =
    await Promise.allSettled([
      getPriceForecast(mandi, commodity, "baseline", req),
      getSellingDecision(mandi, commodity, storageCost, 5.0, req),
      lat && lon
        ? getNearbyMandis(lat, lon, commodity, 150, 5, req)
        : Promise.resolve(null),
      getDemandSignal(commodity, req),
    ]);

  return {
    forecast_summary:
      forecast.status === "fulfilled"
        ? {
            success: true,
            current_price: forecast.value.predictions?.[0]?.predicted_price,
            predicted_peak:
              forecast.value.predictions &&
              forecast.value.predictions.length > 0
                ? Math.max(
                    ...forecast.value.predictions.map((p) => p.predicted_price),
                  )
                : null,
            trend: forecast.value.summary?.trend,
            price_change_percent: forecast.value.summary?.price_change_percent,
            avg_price_90d: forecast.value.summary?.avg_price,
          }
        : {
            success: false,
            error: forecast.reason?.message || "Forecast unavailable",
          },

    selling_decision:
      sellingDecision.status === "fulfilled"
        ? {
            success: true,
            recommendation: sellingDecision.value.decision?.recommendation,
            confidence: sellingDecision.value.decision?.confidence,
            expected_gain: sellingDecision.value.decision?.expected_gain,
            reasoning: sellingDecision.value.decision?.reasoning,
          }
        : {
            success: false,
            error: sellingDecision.reason?.message || "Decision unavailable",
          },

    nearby_best_mandi:
      nearbyMandis.status === "fulfilled" && nearbyMandis.value
        ? {
            success: true,
            total_found: nearbyMandis.value.total_found,
            best_mandi: nearbyMandis.value.mandis?.[0] || null,
            alternatives: nearbyMandis.value.mandis?.slice(1, 3) || [],
          }
        : {
            success: false,
            error: "Location not provided or service unavailable",
          },

    demand_signal:
      demandSignal.status === "fulfilled" && demandSignal.value
        ? {
            success: true,
            prediction: demandSignal.value.prediction,
            trend: demandSignal.value.trend,
          }
        : {
            success: false,
            error: "Demand service unavailable",
          },

    metadata: {
      mandi,
      commodity,
      timestamp: new Date().toISOString(),
    },
  };
};

module.exports = {
  getPriceForecast,
  getAdvancedForecast,
  getSellingDecision,
  getNearbyMandis,
  getDemandSignal,
  getAssistantResponse,
  getCommodities,
  getMarkets,
  checkHealth,
  getUnifiedIntelligence,
};
