/**
 * ============================================================================
 * SERVICE CONFIGURATION
 * ============================================================================
 * Centralized configuration for all services in the AgroSphere stack.
 * Modify this file to add/remove services or change ports.
 * ============================================================================
 */

const path = require("path");

module.exports = {
  // ========================================
  // SYSTEM SERVICES
  // ========================================
  system: [
    {
      name: "MongoDB",
      enabled: false, // Disabled - Using MongoDB Atlas cloud
      command: "mongod",
      args: ["--dbpath", "C:\\data\\db"],
      port: 27017,
      optional: true,
      description: "MongoDB Database Server (Not needed - using Atlas)",
      healthCheck: "port",
    },
  ],

  // ========================================
  // NODE.JS SERVICES
  // ========================================
  node: [
    {
      name: "Backend",
      enabled: true,
      command: "node",
      args: ["server.js"],
      cwd: "backend",
      port: 5000,
      env: {
        PORT: "5000",
        NODE_ENV: "development",
      },
      description: "Main Express Backend API",
      healthCheck: "port",
    },
  ],

  // ========================================
  // PYTHON SERVICES
  // ========================================
  python: [
    {
      name: "Unified-Gateway",
      enabled: true,
      command: "python",
      args: ["unified_api_gateway.py"],
      cwd: ".",
      venv: "venv_gateway",
      port: 9000,
      description: "Unified API Gateway (FastAPI)",
      healthCheck: "port",
    },
    {
      name: "Yield-Explainer",
      enabled: true,
      command: "python",
      args: ["yield_explainer_service.py"],
      cwd: "yield-engine",
      venv: "yield-engine/venv_yield_explainer",
      port: 8003,
      description: "Yield Prediction & Explanation Service",
      healthCheck: "port",
    },
    {
      name: "Climate-Resilience",
      enabled: true,
      command: "python",
      args: [
        "-m",
        "uvicorn",
        "app.main:app",
        "--host",
        "0.0.0.0",
        "--port",
        "8001",
      ],
      cwd: "climate-resilience-service",
      venv: "climate-resilience-service/venv_climate",
      port: 8001,
      description: "Climate Resilience Score Calculator",
      healthCheck: "port",
    },
    {
      name: "Plant-Disease",
      enabled: false, // Disabled by default (large model)
      command: "python",
      args: [
        "-m",
        "uvicorn",
        "app.main:app",
        "--host",
        "0.0.0.0",
        "--port",
        "8002",
      ],
      cwd: "plant-disease-service",
      venv: "plant-disease-service/venv_plant",
      port: 8002,
      optional: true,
      description: "Plant Disease Detection (CNN)",
      healthCheck: "port",
    },
    {
      name: "Demand-Supply",
      enabled: false, // Disabled by default
      command: "python",
      args: ["main.py"],
      cwd: "demand_supply_service",
      venv: "demand_supply_service/venv_demand",
      port: 8006,
      optional: true,
      description: "Demand-Supply Forecasting",
      healthCheck: "port",
    },
  ],

  // ========================================
  // ORCHESTRATOR SETTINGS
  // ========================================
  orchestrator: {
    // Startup settings
    startupDelay: 2000, // Delay between service starts (ms)
    startupTimeout: 60000, // Max time to wait for service startup (ms)

    // Health check settings
    healthCheckInterval: 10000, // Health check interval (ms)
    healthCheckTimeout: 5000, // Health check timeout (ms)

    // Restart settings
    autoRestart: true, // Enable auto-restart on crash
    restartDelay: 3000, // Delay before restart (ms)
    maxRestarts: 3, // Max auto-restarts per service

    // Shutdown settings
    shutdownTimeout: 5000, // Graceful shutdown timeout (ms)
    shutdownOrder: "reverse", // 'reverse' or 'forward'

    // Port management
    portConflictStrategy: "kill", // 'kill', 'find-next', or 'fail'
    portScanRange: 100, // Range to scan for alternative ports

    // Logging
    logLevel: "info", // 'debug', 'info', 'warn', 'error'
    logTimestamp: true,
    logColors: true,
  },

  // ========================================
  // COLOR SCHEME
  // ========================================
  colors: {
    MongoDB: "\x1b[35m", // Magenta
    Backend: "\x1b[36m", // Cyan
    "Unified-Gateway": "\x1b[33m", // Yellow
    "Yield-Explainer": "\x1b[32m", // Green
    "Climate-Resilience": "\x1b[34m", // Blue
    "Plant-Disease": "\x1b[31m", // Red
    "Demand-Supply": "\x1b[35m", // Magenta
    SYSTEM: "\x1b[36m", // Cyan
    ERROR: "\x1b[31m", // Red
    SUCCESS: "\x1b[32m", // Green
    WARNING: "\x1b[33m", // Yellow
  },

  // ========================================
  // ENVIRONMENT VARIABLES
  // ========================================
  globalEnv: {
    NODE_ENV: "development",
    PYTHONUNBUFFERED: "1", // Disable Python output buffering
    PYTHONIOENCODING: "utf-8", // Fix Unicode issues on Windows
  },
};
