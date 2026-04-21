module.exports = {
  aiServiceUrl: process.env.AI_SERVICE_URL || "http://localhost:8000",
  demandServiceUrl: process.env.DEMAND_SERVICE_URL || "http://localhost:8006",
  timeout: parseInt(process.env.API_TIMEOUT) || 30000,

  iotBackendUrl:
    process.env.IOT_BACKEND_URL ||
    "https://mamie-prognosticable-chadwick.ngrok-free.dev",
  terraVitalsUrl: process.env.TERRAVITALS_URL || "http://localhost:8000",
  climateServiceUrl: process.env.CLIMATE_SERVICE_URL || "http://localhost:8001",
  yieldServiceUrl: process.env.YIELD_SERVICE_URL || "http://localhost:8003",
  prescriptiveServiceUrl:
    process.env.PRESCRIPTIVE_SERVICE_URL || "http://localhost:8003",

  endpoints: {
    forecast: "/api/v1/forecast",
    forecastAdvanced: "/api/v1/forecast/advanced",
    sellingDecision: "/api/v1/selling/decision",
    nearbyMandis: "/api/v1/mandi/nearby",
    assistant: "/api/v1/assistant/query",
    commodities: "/api/v1/commodities",
    markets: "/api/v1/markets",
    health: "/api/v1/health",

    demandPredict: "/predict",
    demandHealth: "/health",
  },

  cors: {
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(",")
      : ["http://localhost:8081", "http://localhost:19006", "http://localhost:3000"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  },
};
