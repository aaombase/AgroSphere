const express = require("express");
const cors = require("cors");
const aiConfig = require("./config/aiConfig");
const errorHandler = require("./middleware/errorHandler");
const requestLogger = require("./middleware/requestLogger");
const { sendResponse, sendError } = require("./utils/response");

const authRoutes = require("./routes/authRoutes");
const farmRoutes = require("./routes/farmRoutes");
const hardwareRoutes = require("./routes/hardwareRoutes");
const intelligenceRoutes = require("./routes/intelligenceRoutes");
const assistantRoutes = require("./routes/assistantRoutes");
const digitalTwinRoutes = require("./routes/digitalTwinRoutes");
const alertRoutes = require("./routes/alertRoutes");
const iotIntegrationRoutes = require("./routes/iotIntegrationRoutes");
const expenseRoutes = require("./routes/expenseRoutes");

const app = express();

app.use(cors(aiConfig.cors));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

app.get("/", (req, res) => {
  return sendResponse(res, 200, "AgroSphere Unified Backend API", {
    version: "2.0.0",
    endpoints: {
      auth: "/api/auth",
      farm: "/api/farm",
      hardware: "/api/hardware",
      intelligence: "/api/intelligence",
      assistant: "/api/assistant",
      digitalTwin: "/api/digital-twin",
      alerts: "/api/alerts",
      iotIntegration: "/api/iot-integration",
      expenses: "/api/expenses",
    },
    aiServices: {
      mainAI: aiConfig.aiServiceUrl,
      demandSupply: aiConfig.demandServiceUrl,
    },
  });
});

app.get("/health", (req, res) => {
  return sendResponse(res, 200, "Service is healthy", {
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/farm", farmRoutes);
app.use("/api/hardware", hardwareRoutes);
app.use("/api/intelligence", intelligenceRoutes);
app.use("/api/assistant", assistantRoutes);
app.use("/api/digital-twin", digitalTwinRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/iot-integration", iotIntegrationRoutes);
app.use("/api/expenses", expenseRoutes);

app.use(errorHandler);

app.use((req, res) => {
  return sendError(res, 404, `Route ${req.method} ${req.originalUrl} not found`);
});

module.exports = app;
