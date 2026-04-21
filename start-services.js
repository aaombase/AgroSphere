#!/usr/bin/env node

/**
 * ============================================================================
 * QUICK START SCRIPT - Simplified Orchestrator
 * ============================================================================
 * Starts all services without excessive health checking
 * ============================================================================
 */

const { spawn } = require("child_process");
const path = require("path");
const os = require("os");

const services = [
  {
    name: "Backend",
    command: "node",
    args: ["server.js"],
    cwd: "backend",
    color: "\x1b[36m",
  },
  {
    name: "Unified-Gateway",
    command: `"${path.join(__dirname, "venv_gateway", "Scripts", "python.exe")}"`,
    args: ["unified_api_gateway.py"],
    cwd: ".",
    color: "\x1b[33m",
  },
  {
    name: "Yield-Explainer",
    command: `"${path.join(__dirname, "yield-engine", "venv_yield_explainer", "Scripts", "python.exe")}"`,
    args: ["yield_explainer_service.py"],
    cwd: "yield-engine",
    color: "\x1b[32m",
  },
  {
    name: "Climate-Resilience",
    command: `"${path.join(__dirname, "climate-resilience-service", "venv_climate", "Scripts", "python.exe")}"`,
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
    color: "\x1b[34m",
  },
];

const processes = [];

function log(name, message, color = "\x1b[37m") {
  const timestamp = new Date().toLocaleTimeString();
  console.log(`${color}[${timestamp}] [${name}]\x1b[0m ${message}`);
}

function startService(service) {
  const { name, command, args, cwd, color } = service;

  log(name, "Starting...", color);

  const proc = spawn(command, args, {
    cwd: path.join(__dirname, cwd),
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      ...process.env,
      PYTHONIOENCODING: "utf-8",
      PYTHONUNBUFFERED: "1",
    },
  });

  proc.stdout.on("data", (data) => {
    const lines = data.toString().split("\n");
    lines.forEach((line) => {
      if (line.trim()) {
        log(name, line.trim(), color);
      }
    });
  });

  proc.stderr.on("data", (data) => {
    const lines = data.toString().split("\n");
    lines.forEach((line) => {
      if (line.trim() && !line.includes("WARNING")) {
        log(name, line.trim(), "\x1b[31m");
      }
    });
  });

  proc.on("exit", (code) => {
    if (code !== 0 && code !== null) {
      log(name, `Exited with code ${code}`, "\x1b[31m");
    }
  });

  processes.push({ name, proc });
  return proc;
}

async function main() {
  console.log("\n" + "=".repeat(70));
  console.log("  🚀 AGROSPHERE - QUICK START");
  console.log("=".repeat(70) + "\n");

  log("SYSTEM", "Starting all services...", "\x1b[36m");
  console.log();

  // Start services with delays
  for (const service of services) {
    startService(service);
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  console.log("\n" + "=".repeat(70));
  log("SYSTEM", "All services started!", "\x1b[32m");
  console.log("=".repeat(70) + "\n");

  console.log("📊 Services:");
  console.log("  • Backend: http://localhost:5000");
  console.log("  • Unified Gateway: http://localhost:9000/docs");
  console.log("  • Yield Explainer: http://localhost:8003");
  console.log("  • Climate Resilience: http://localhost:8001");
  console.log("\n💡 Press CTRL+C to stop all services\n");
}

// Shutdown handler
process.on("SIGINT", async () => {
  console.log("\n\n" + "=".repeat(70));
  log("SYSTEM", "Stopping all services...", "\x1b[33m");
  console.log("=".repeat(70) + "\n");

  for (const { name, proc } of processes) {
    try {
      proc.kill("SIGTERM");
      log(name, "Stopped", "\x1b[32m");
    } catch (err) {
      // Ignore
    }
  }

  console.log();
  process.exit(0);
});

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
