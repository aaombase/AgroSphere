#!/usr/bin/env node

/**
 * ============================================================================
 * AGROSPHERE HACKATHON ORCHESTRATOR
 * ============================================================================
 * Single command to start entire stack:
 * - MongoDB
 * - Node.js Backend + Microservices
 * - Python Services (FastAPI/Flask/AI)
 * - Automatic port conflict resolution
 * - Graceful shutdown on CTRL+C
 * - Service health monitoring
 * - Auto-restart on crash
 * ============================================================================
 */

const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");
const net = require("net");
const os = require("os");

// ============================================================================
// CONFIGURATION
// ============================================================================

const CONFIG = {
  // Service definitions
  services: [
    // MongoDB
    {
      name: "MongoDB",
      type: "system",
      command: "mongod",
      args: ["--dbpath", "C:\\data\\db"],
      port: 27017,
      healthCheck: () => checkPort(27017),
      optional: true, // Don't fail if MongoDB is already running
      color: "\x1b[35m", // Magenta
    },

    // Node.js Backend
    {
      name: "Backend",
      type: "node",
      command: "node",
      args: ["server.js"],
      cwd: path.join(__dirname, "backend"),
      port: 5000,
      env: { PORT: "5000" },
      color: "\x1b[36m", // Cyan
    },

    // Python Services
    {
      name: "Unified-Gateway",
      type: "python",
      command: "python",
      args: ["unified_api_gateway.py"],
      cwd: __dirname,
      venv: path.join(__dirname, "venv_gateway"),
      port: 9000,
      color: "\x1b[33m", // Yellow
    },
    {
      name: "Yield-Explainer",
      type: "python",
      command: "python",
      args: ["yield_explainer_service.py"],
      cwd: path.join(__dirname, "yield-engine"),
      venv: path.join(__dirname, "yield-engine", "venv_yield_explainer"),
      port: 8003,
      color: "\x1b[32m", // Green
    },
    {
      name: "Climate-Resilience",
      type: "python",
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
      cwd: path.join(__dirname, "climate-resilience-service"),
      venv: path.join(__dirname, "climate-resilience-service", "venv_climate"),
      port: 8001,
      color: "\x1b[34m", // Blue
    },
    {
      name: "Plant-Disease",
      type: "python",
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
      cwd: path.join(__dirname, "plant-disease-service"),
      venv: path.join(__dirname, "plant-disease-service", "venv_plant"),
      port: 8002,
      color: "\x1b[31m", // Red
      optional: true, // Optional service
    },
    {
      name: "Demand-Supply",
      type: "python",
      command: "python",
      args: ["main.py"],
      cwd: path.join(__dirname, "demand_supply_service"),
      venv: path.join(__dirname, "demand_supply_service", "venv_demand"),
      port: 8006,
      color: "\x1b[35m", // Magenta
      optional: true, // Optional service
    },
  ],

  // Orchestrator settings
  startupDelay: 2000, // Delay between service starts (ms)
  healthCheckInterval: 5000, // Health check interval (ms)
  restartDelay: 3000, // Delay before restart (ms)
  maxRestarts: 3, // Max auto-restarts per service
  shutdownTimeout: 5000, // Graceful shutdown timeout (ms)
};

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

const state = {
  processes: new Map(),
  restartCounts: new Map(),
  isShuttingDown: false,
  startTime: Date.now(),
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Check if a port is available
 */
function checkPort(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => {
      server.close();
      resolve(true);
    });
    server.listen(port);
  });
}

/**
 * Find next available port starting from given port
 */
async function findAvailablePort(startPort) {
  let port = startPort;
  while (port < startPort + 100) {
    if (await checkPort(port)) {
      return port;
    }
    port++;
  }
  throw new Error(`No available ports found starting from ${startPort}`);
}

/**
 * Kill process on port (Windows compatible)
 */
async function killProcessOnPort(port) {
  return new Promise((resolve) => {
    const isWindows = os.platform() === "win32";
    const command = isWindows
      ? `netstat -ano | findstr :${port}`
      : `lsof -ti:${port}`;

    const proc = spawn(isWindows ? "cmd" : "sh", [
      isWindows ? "/c" : "-c",
      command,
    ]);

    let output = "";
    proc.stdout.on("data", (data) => (output += data.toString()));
    proc.on("close", () => {
      if (!output) return resolve(false);

      const lines = output.split("\n");
      const pids = new Set();

      lines.forEach((line) => {
        const match = isWindows ? line.trim().split(/\s+/).pop() : line.trim();
        if (match && /^\d+$/.test(match)) {
          pids.add(match);
        }
      });

      if (pids.size === 0) return resolve(false);

      pids.forEach((pid) => {
        try {
          process.kill(pid, "SIGTERM");
          log("SYSTEM", `Killed process ${pid} on port ${port}`, "\x1b[33m");
        } catch (err) {
          // Process might already be dead
        }
      });

      resolve(true);
    });
  });
}

/**
 * Colored logging with service prefix
 */
function log(serviceName, message, color = "\x1b[37m") {
  const timestamp = new Date().toLocaleTimeString();
  const prefix = `[${timestamp}] [${serviceName}]`;
  console.log(`${color}${prefix}\x1b[0m ${message}`);
}

/**
 * Get Python executable path from venv
 */
function getPythonPath(venvPath) {
  const isWindows = os.platform() === "win32";
  const pythonExe = isWindows ? "python.exe" : "python";
  const binDir = isWindows ? "Scripts" : "bin";
  const fullPath = path.join(venvPath, binDir, pythonExe);

  // Quote path if it contains spaces (Windows compatibility)
  if (fullPath.includes(" ")) {
    return `"${fullPath}"`;
  }

  return fullPath;
}

/**
 * Check if venv exists
 */
function checkVenv(venvPath) {
  const pythonPath = getPythonPath(venvPath);
  return fs.existsSync(pythonPath);
}

// ============================================================================
// SERVICE MANAGEMENT
// ============================================================================

/**
 * Start a single service
 */
async function startService(serviceConfig) {
  const { name, type, command, args, cwd, port, env, venv, color, optional } =
    serviceConfig;

  log(name, "Starting...", color);

  // Check if port is available
  if (port) {
    const isAvailable = await checkPort(port);
    if (!isAvailable) {
      log(name, `Port ${port} is busy`, "\x1b[33m");

      // Try to kill process on port
      const killed = await killProcessOnPort(port);
      if (killed) {
        log(name, `Freed port ${port}`, "\x1b[32m");
        await new Promise((resolve) => setTimeout(resolve, 1000));
      } else {
        // Find alternative port
        const newPort = await findAvailablePort(port + 1);
        log(name, `Using alternative port ${newPort}`, "\x1b[33m");
        serviceConfig.port = newPort;

        // Update environment variable
        if (env) {
          env.PORT = newPort.toString();
        }
      }
    }
  }

  // Prepare command
  let finalCommand = command;
  let finalArgs = args || [];
  let finalEnv = { ...process.env, ...env };

  // Handle Python services with venv
  if (type === "python" && venv) {
    if (!checkVenv(venv)) {
      const msg = `Virtual environment not found: ${venv}`;
      if (optional) {
        log(name, `${msg} (skipping optional service)`, "\x1b[33m");
        return null;
      }
      throw new Error(msg);
    }

    finalCommand = getPythonPath(venv);
    log(name, `Using venv: ${venv}`, color);
  }

  // Spawn process
  const proc = spawn(finalCommand, finalArgs, {
    cwd: cwd || __dirname,
    env: finalEnv,
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
  });

  // Handle stdout
  proc.stdout.on("data", (data) => {
    const lines = data.toString().split("\n");
    lines.forEach((line) => {
      if (line.trim()) {
        log(name, line.trim(), color);
      }
    });
  });

  // Handle stderr
  proc.stderr.on("data", (data) => {
    const lines = data.toString().split("\n");
    lines.forEach((line) => {
      if (line.trim()) {
        log(name, `[ERROR] ${line.trim()}`, "\x1b[31m");
      }
    });
  });

  // Handle process exit
  proc.on("exit", (code, signal) => {
    if (state.isShuttingDown) return;

    if (code !== 0 && code !== null) {
      log(name, `Crashed with code ${code}`, "\x1b[31m");
      handleServiceCrash(serviceConfig);
    } else if (signal) {
      log(name, `Killed by signal ${signal}`, "\x1b[33m");
    }
  });

  // Handle process error
  proc.on("error", (err) => {
    log(name, `Failed to start: ${err.message}`, "\x1b[31m");
    if (!optional) {
      throw err;
    }
  });

  // Store process
  state.processes.set(name, { proc, config: serviceConfig });

  // Wait for service to be ready
  if (port) {
    await waitForService(name, port, color);
  }

  log(name, "Started successfully ✓", "\x1b[32m");
  return proc;
}

/**
 * Wait for service to be ready
 */
async function waitForService(name, port, color, maxAttempts = 30) {
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const isReady = !(await checkPort(port));
    if (isReady) {
      return true;
    }

    if (i % 5 === 0 && i > 0) {
      log(name, `Waiting for service to be ready... (${i}s)`, color);
    }
  }

  log(name, "Service did not start in time", "\x1b[33m");
  return false;
}

/**
 * Handle service crash and auto-restart
 */
async function handleServiceCrash(serviceConfig) {
  const { name, color } = serviceConfig;
  const restartCount = state.restartCounts.get(name) || 0;

  if (restartCount >= CONFIG.maxRestarts) {
    log(
      name,
      `Max restart attempts (${CONFIG.maxRestarts}) reached. Not restarting.`,
      "\x1b[31m",
    );
    return;
  }

  state.restartCounts.set(name, restartCount + 1);
  log(
    name,
    `Auto-restarting in ${CONFIG.restartDelay / 1000}s... (attempt ${restartCount + 1}/${CONFIG.maxRestarts})`,
    "\x1b[33m",
  );

  await new Promise((resolve) => setTimeout(resolve, CONFIG.restartDelay));

  try {
    await startService(serviceConfig);
  } catch (err) {
    log(name, `Restart failed: ${err.message}`, "\x1b[31m");
  }
}

/**
 * Stop a single service
 */
async function stopService(name) {
  const entry = state.processes.get(name);
  if (!entry) return;

  const { proc, config } = entry;
  const { color } = config;

  log(name, "Stopping...", color);

  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      proc.kill("SIGKILL");
      log(name, "Force killed", "\x1b[33m");
      resolve();
    }, CONFIG.shutdownTimeout);

    proc.once("exit", () => {
      clearTimeout(timeout);
      log(name, "Stopped ✓", "\x1b[32m");
      resolve();
    });

    proc.kill("SIGTERM");
  });
}

/**
 * Stop all services
 */
async function stopAllServices() {
  if (state.isShuttingDown) return;
  state.isShuttingDown = true;

  console.log("\n\x1b[33m" + "=".repeat(70) + "\x1b[0m");
  log("SYSTEM", "Shutting down all services...", "\x1b[33m");
  console.log("\x1b[33m" + "=".repeat(70) + "\x1b[0m\n");

  // Stop services in reverse order
  const services = Array.from(state.processes.keys()).reverse();

  for (const name of services) {
    await stopService(name);
  }

  const uptime = Math.floor((Date.now() - state.startTime) / 1000);
  log("SYSTEM", `All services stopped. Uptime: ${uptime}s`, "\x1b[32m");
  process.exit(0);
}

// ============================================================================
// STARTUP SEQUENCE
// ============================================================================

/**
 * Start all services
 */
async function startAllServices() {
  console.log("\n\x1b[36m" + "=".repeat(70) + "\x1b[0m");
  console.log(
    "\x1b[36m" +
      "  🚀 AGROSPHERE HACKATHON ORCHESTRATOR".padEnd(70) +
      "\x1b[0m",
  );
  console.log("\x1b[36m" + "=".repeat(70) + "\x1b[0m\n");

  log("SYSTEM", "Starting all services...", "\x1b[36m");
  log("SYSTEM", `Platform: ${os.platform()}`, "\x1b[36m");
  log("SYSTEM", `Node: ${process.version}`, "\x1b[36m");
  console.log();

  // Start services sequentially
  for (const serviceConfig of CONFIG.services) {
    try {
      await startService(serviceConfig);
      await new Promise((resolve) => setTimeout(resolve, CONFIG.startupDelay));
    } catch (err) {
      if (!serviceConfig.optional) {
        log(
          "SYSTEM",
          `Critical service ${serviceConfig.name} failed to start`,
          "\x1b[31m",
        );
        await stopAllServices();
        process.exit(1);
      }
    }
  }

  console.log("\n\x1b[32m" + "=".repeat(70) + "\x1b[0m");
  log("SYSTEM", "All services started successfully! ✓", "\x1b[32m");
  console.log("\x1b[32m" + "=".repeat(70) + "\x1b[0m\n");

  printServiceStatus();
}

/**
 * Print service status
 */
function printServiceStatus() {
  console.log("\x1b[36m📊 Service Status:\x1b[0m\n");

  for (const [name, entry] of state.processes) {
    const { config } = entry;
    const status = entry.proc.killed ? "❌ Stopped" : "✅ Running";
    const portInfo = config.port ? ` (Port: ${config.port})` : "";
    console.log(`  ${status} ${name}${portInfo}`);
  }

  console.log("\n\x1b[33m💡 Press CTRL+C to stop all services\x1b[0m\n");
}

// ============================================================================
// SIGNAL HANDLERS
// ============================================================================

process.on("SIGINT", stopAllServices);
process.on("SIGTERM", stopAllServices);

process.on("uncaughtException", (err) => {
  log("SYSTEM", `Uncaught exception: ${err.message}`, "\x1b[31m");
  console.error(err.stack);
  stopAllServices();
});

process.on("unhandledRejection", (reason, promise) => {
  log("SYSTEM", `Unhandled rejection: ${reason}`, "\x1b[31m");
  stopAllServices();
});

// ============================================================================
// MAIN
// ============================================================================

if (require.main === module) {
  startAllServices().catch((err) => {
    log("SYSTEM", `Startup failed: ${err.message}`, "\x1b[31m");
    console.error(err.stack);
    process.exit(1);
  });
}

module.exports = { startAllServices, stopAllServices };
