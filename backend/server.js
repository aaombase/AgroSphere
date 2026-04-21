require("dotenv").config();
const app = require("./src/app");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log("");
    console.log("🌾 ═══════════════════════════════════════════════════════════");
    console.log("   AgroSphere Unified Backend v2.0 — MERN + JWT + AI");
    console.log("═══════════════════════════════════════════════════════════");
    console.log("");
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`✅ Environment: ${process.env.NODE_ENV || "development"}`);
    console.log("");
    console.log("🔗 API Endpoints:");
    console.log(`   - Root: http://localhost:${PORT}/`);
    console.log(`   - Health: http://localhost:${PORT}/health`);
    console.log(`   - Auth: http://localhost:${PORT}/api/auth`);
    console.log(`   - Farm: http://localhost:${PORT}/api/farm`);
    console.log(`   - Hardware: http://localhost:${PORT}/api/hardware`);
    console.log(`   - Intelligence: http://localhost:${PORT}/api/intelligence`);
    console.log(`   - Assistant: http://localhost:${PORT}/api/assistant`);
    console.log(`   - Digital Twin: http://localhost:${PORT}/api/digital-twin`);
    console.log(`   - Alerts: http://localhost:${PORT}/api/alerts`);
    console.log(`   - IoT Integration: http://localhost:${PORT}/api/iot-integration`);
    console.log("");
    console.log("🤖 AI Services:");
    console.log(`   - Main AI: ${process.env.AI_SERVICE_URL}`);
    console.log(`   - Demand-Supply: ${process.env.DEMAND_SERVICE_URL}`);
    console.log("");
    console.log("═══════════════════════════════════════════════════════════");
    console.log("");
  });

  process.on("unhandledRejection", (err) => {
    console.error(`❌ Unhandled Rejection: ${err.message}`);
    server.close(() => process.exit(1));
  });

  process.on("SIGTERM", () => {
    console.log("👋 SIGTERM received. Shutting down gracefully...");
    server.close(() => {
      console.log("✅ Process terminated");
    });
  });

  process.on("SIGINT", () => {
    console.log("👋 SIGINT received. Shutting down gracefully...");
    server.close(() => {
      console.log("✅ Process terminated");
      process.exit(0);
    });
  });
};

startServer().catch((err) => {
  console.error("❌ Failed to start server:", err.message);
  process.exit(1);
});
