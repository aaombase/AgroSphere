const axios = require("axios");
const aiConfig = require("../config/aiConfig");

class IoTIntegrationService {
  constructor() {
    this.lastSensorData = null;
    this.lastFetchTime = null;
    this.cacheTimeout = 10000;
    // Use Unified Gateway for all AI services
    this.unifiedGatewayUrl =
      process.env.UNIFIED_GATEWAY_URL || "http://localhost:9000";
  }

  async getLatestSensorData() {
    try {
      if (this.lastSensorData && this.lastFetchTime) {
        const timeSinceLastFetch = Date.now() - this.lastFetchTime;
        if (timeSinceLastFetch < this.cacheTimeout) {
          return this.lastSensorData;
        }
      }

      const response = await axios.get(
        `${aiConfig.iotBackendUrl}/api/sensor-data`,
        {
          timeout: 5000,
          headers: { "ngrok-skip-browser-warning": "true" },
        },
      );

      if (response.data) {
        this.lastSensorData = response.data;
        this.lastFetchTime = Date.now();
        return response.data;
      }

      return null;
    } catch (error) {
      console.warn("IoT hardware data unavailable:", error.message);
      return null;
    }
  }

  async getSensorDataWithFallback(manualInput = null) {
    const hardwareData = await this.getLatestSensorData();

    if (hardwareData) {
      return {
        source: "hardware",
        data: hardwareData,
        timestamp: hardwareData.timestamp || new Date().toISOString(),
      };
    }

    if (manualInput) {
      return {
        source: "manual",
        data: manualInput,
        timestamp: new Date().toISOString(),
      };
    }

    throw new Error(
      "No sensor data available. Please provide manual input or check IoT hardware connection.",
    );
  }

  async getTerraVitalsAnalysis({
    manualInput = null,
    cropType = "wheat",
    fieldSizeAcres = 1.0,
  }) {
    // TerraVitals service has been removed
    return {
      error: "TerraVitals service is no longer available",
      message:
        "This service has been deprecated. Please use alternative analysis methods.",
      integrated_health_score: null,
      limiting_factor: "SERVICE_UNAVAILABLE",
      data_source: "none",
    };
  }

  async getClimateResilienceScore({
    manualInput = null,
    crop = "wheat",
    region = "maharashtra",
    season = "rabi",
    areaHectares = 1.0,
    irrigationAvailable = true,
  }) {
    const sensorResult = await this.getSensorDataWithFallback(manualInput);
    const sensorData = sensorResult.data;

    const resilienceRequest = {
      crop,
      region,
      season,
      area_hectares: areaHectares,
      irrigation_available: irrigationAvailable,
      sensor_data: {
        temperature: sensorData.temperature_celsius,
        humidity: sensorData.humidity_percent,
        soil_moisture: sensorData.soil_moisture_percent,
        ph: sensorData.ph || 7.0,
        N: sensorData.npk?.nitrogen_mg_kg || 0,
        P: sensorData.npk?.phosphorus_mg_kg || 0,
        K: sensorData.npk?.potassium_mg_kg || 0,
      },
      location:
        sensorData.location?.latitude && sensorData.location?.longitude
          ? {
              latitude: sensorData.location.latitude,
              longitude: sensorData.location.longitude,
            }
          : null,
    };

    try {
      const response = await axios.post(
        `${aiConfig.climateServiceUrl}/calculate`,
        resilienceRequest,
        { timeout: 10000 },
      );

      return {
        ...response.data,
        data_source: sensorResult.source,
        sensor_timestamp: sensorResult.timestamp,
      };
    } catch (error) {
      console.error("Climate resilience request failed:");
      console.error("Request:", JSON.stringify(resilienceRequest, null, 2));
      console.error("Error:", error.response?.data || error.message);
      throw error;
    }
  }

  async getYieldPrediction({
    manualInput = null,
    crop = "wheat",
    region = "Maharashtra",
    language = "en",
  }) {
    const sensorResult = await this.getSensorDataWithFallback(manualInput);
    const sensorData = sensorResult.data;

    const yieldRequest = {
      region,
      crop,
      language,
      use_hardware: false,
      sensor_data: {
        temperature_celsius: sensorData.temperature_celsius,
        humidity_percent: sensorData.humidity_percent,
        soil_moisture_percent: sensorData.soil_moisture_percent,
        ph: sensorData.ph || 7.0,
        nitrogen_mg_kg: sensorData.npk?.nitrogen_mg_kg || 0,
        phosphorus_mg_kg: sensorData.npk?.phosphorus_mg_kg || 0,
        potassium_mg_kg: sensorData.npk?.potassium_mg_kg || 0,
      },
    };

    const response = await axios.post(
      `${aiConfig.yieldServiceUrl}/predict-and-explain`,
      yieldRequest,
      { timeout: 10000 },
    );

    return {
      ...response.data,
      data_source: sensorResult.source,
      sensor_timestamp: sensorResult.timestamp,
    };
  }

  async getComprehensiveAnalysis({
    manualInput = null,
    crop = "wheat",
    region = "maharashtra",
    season = "rabi",
    area = 1.0,
    language = "en",
  }) {
    const sensorResult = await this.getSensorDataWithFallback(manualInput);

    const [climateResilience, yieldPrediction] = await Promise.allSettled([
      this.getClimateResilienceScore({
        manualInput: sensorResult.data,
        crop,
        region,
        season,
        areaHectares: area,
      }),
      this.getYieldPrediction({
        manualInput: sensorResult.data,
        crop,
        region,
        language,
      }),
    ]);

    return {
      data_source: sensorResult.source,
      sensor_data: sensorResult.data,
      timestamp: sensorResult.timestamp,
      analyses: {
        climate_resilience:
          climateResilience.status === "fulfilled"
            ? climateResilience.value
            : { error: climateResilience.reason?.message },
        yield_prediction:
          yieldPrediction.status === "fulfilled"
            ? yieldPrediction.value
            : { error: yieldPrediction.reason?.message },
      },
      summary: this._generateSummary(
        sensorResult,
        climateResilience.status === "fulfilled"
          ? climateResilience.value
          : null,
        yieldPrediction.status === "fulfilled" ? yieldPrediction.value : null,
      ),
    };
  }

  _generateSummary(sensorResult, climateResilience, yieldPrediction) {
    const summary = {
      overall_status: "unknown",
      critical_issues: [],
      recommendations: [],
      data_quality: sensorResult.source === "hardware" ? "high" : "medium",
    };

    if (climateResilience && !climateResilience.error) {
      summary.resilience_score = climateResilience.total_score;
      summary.risk_category = climateResilience.risk_category;

      if (climateResilience.total_score < 50) {
        summary.critical_issues.push("Low climate resilience");
      }

      if (climateResilience.recommendations) {
        summary.recommendations.push(
          ...climateResilience.recommendations.slice(0, 3),
        );
      }
    }

    if (yieldPrediction && !yieldPrediction.error) {
      summary.predicted_yield = yieldPrediction.prediction?.expected_yield_tph;
      summary.yield_confidence = yieldPrediction.prediction?.confidence_score;
    }

    if (summary.critical_issues.length > 2) {
      summary.overall_status = "critical";
    } else if (summary.critical_issues.length > 0) {
      summary.overall_status = "warning";
    } else {
      summary.overall_status = "good";
    }

    return summary;
  }

  async getPriceForecast({
    manualInput = null,
    commodity = "Wheat",
    market = "Pune",
    days = 30,
  }) {
    const sensorResult = await this.getSensorDataWithFallback(manualInput);

    const response = await axios.post(
      `${this.unifiedGatewayUrl}/market/price-forecast`,
      { commodity, market, days },
      { timeout: 10000 },
    );

    return {
      ...response.data,
      data_source: sensorResult.source,
      sensor_timestamp: sensorResult.timestamp,
      location: sensorResult.data.location,
    };
  }

  async getSellingDecision({
    manualInput = null,
    commodity = "Wheat",
    market = "Pune",
    current_price = 2500,
    quantity_kg = 1000,
  }) {
    const sensorResult = await this.getSensorDataWithFallback(manualInput);

    const response = await axios.post(
      `${this.unifiedGatewayUrl}/market/selling-decision`,
      {
        commodity,
        market,
        current_price,
        quantity_kg,
      },
      { timeout: 10000 },
    );

    return {
      ...response.data,
      data_source: sensorResult.source,
      sensor_timestamp: sensorResult.timestamp,
      location: sensorResult.data.location,
    };
  }

  async getNearbyMandis({
    manualInput = null,
    commodity = "Wheat",
    radiusKm = 50,
  }) {
    const sensorResult = await this.getSensorDataWithFallback(manualInput);
    const location = sensorResult.data.location;

    if (!location || !location.latitude || !location.longitude) {
      throw new Error(
        "Location data not available from hardware or manual input",
      );
    }

    const response = await axios.post(
      `${this.unifiedGatewayUrl}/market/nearby-mandis`,
      {
        latitude: location.latitude,
        longitude: location.longitude,
        commodity,
        radius_km: radiusKm,
      },
      { timeout: 10000 },
    );

    return {
      ...response.data,
      data_source: sensorResult.source,
      sensor_timestamp: sensorResult.timestamp,
      search_location: location,
    };
  }

  async getPrescriptiveRecommendation({
    manualInput = null,
    crop = "wheat",
    region = "Maharashtra",
    language = "en",
  }) {
    const sensorResult = await this.getSensorDataWithFallback(manualInput);

    // Use yield prediction as prescriptive recommendation
    return await this.getYieldPrediction({
      manualInput: sensorResult.data,
      crop,
      region,
      language,
    });
  }

  async isHardwareAvailable() {
    try {
      const response = await axios.get(
        `${aiConfig.iotBackendUrl}/api/sensor-data`,
        {
          timeout: 3000,
          headers: { "ngrok-skip-browser-warning": "true" },
        },
      );
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }

  async getHardwareStatus() {
    try {
      const latestData = await this.getLatestSensorData();

      return {
        available: latestData !== null,
        endpoint: aiConfig.iotBackendUrl,
        node_id: latestData?.node_id || null,
        status: latestData?.status || null,
        latest_data_age: latestData
          ? Date.now() - new Date(latestData.timestamp).getTime()
          : null,
        last_update: latestData?.timestamp || null,
        location: latestData?.location || null,
        market_warning: latestData?.market_warning || false,
      };
    } catch (error) {
      return {
        available: false,
        endpoint: aiConfig.iotBackendUrl,
        error: error.message,
      };
    }
  }
}

module.exports = new IoTIntegrationService();
