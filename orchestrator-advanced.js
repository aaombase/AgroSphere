#!/usr/bin/env node

/**
 * ============================================================================
 * AGROSPHERE ADVANCED ORCHESTRATOR
 * ============================================================================
 * Production-ready orchestrator with:
 * - Configuration-driven service management
 * - Advanced port conflict resolution
 * - Health monitoring and auto-restart
 * - Graceful shutdown
 * - Detailed logging
 * ============================================================================
 */

const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");
const net = require("net");
const os = require("os");
const config = require("./services.config");

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

const state = {
  processes: new Map(),
  restartCounts: new Map(),
  healthChecks: new Map(),
  isShuttingDown: false,
  startTime: Date.now(),
  stats: {
    started: 0,
    failed: 0,
    restarted: 0,
  },
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Colored logging with service prefix
 */
function log(serviceName, message, level = "info") {
  if (!config.orchestrator.logTimestamp) {
    console.log(`[${serviceName}] ${message}`);
    return;
  }

  const timestamp = new Date().toLocaleTimeString();
  const color = config.colors[serviceName] || config.colors.SYSTEM;
  const levelColors = {
    debug: "\x1b[90m",
    info: color,
    warn: config.colors.WARNING,
    error: config.colors.ERROR,
    success: config.colors.SUCCESS,
  };

  const logColor = config.orchestrator.logColors
    ? levelColors[level]
    : "\x1b[0m";
  const prefix = `[${timestamp}] [${serviceName}]`;

  console.log(`${logColor}${prefix}\x1b[0m ${message}`);
}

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
 * Find next available port
 */
async function findAvailablePort(startPort) {
  const range = config.orchestrator.portScanRange;
  for (let i = 0; i < range; i++) {
    const port = startPort + i;
    if (await checkPort(port)) {
      return port;
    }
  }
  throw new Error(
    `No available ports in range ${startPort}-${startPort + range}`,
  );
}

/**
 * Kill process on port (Windows/Unix compatible)
 */
async function killProcessOnPort(port) {
  return new Promise((resolve) => {
    const isWindows = os.platform() === "win32";

    if (isWindows) {
      // Windows: Use netstat and taskkill
      const findCmd = spawn("cmd", ["/c", `netstat -ano | findstr :${port}`]);
      let output = "";

      findCmd.stdout.on("data", (data) => (output += data.toString()));
      findCmd.on("close", () => {
        if (!output) return resolve(false);

        const lines = output.split("\n");
        const pids = new Set();

        lines.forEach((line) => {
          const parts = line.trim().split(/\s+/);
          const pid = parts[parts.length - 1];
          if (pid && /^\d+$/.test(pid)) {
            pids.add(pid);
          }
        });

        if (pids.size === 0) return resolve(false);

        let killed = 0;
        pids.forEach((pid) => {
          const killCmd = spawn("taskkill", ["/F", "/PID", pid]);
          killCmd.on("close", (code) => {
            if (code === 0) killed++;
            if (killed === pids.size) resolve(true);
          });
        });
      });
    } else {
      // Unix: Use lsof and kill
      const findCmd = spawn("sh", ["-c", `lsof -ti:${port}`]);
      let output = "";

      findCmd.stdout.on("data", (data) => (output += data.toString()));
      findCmd.on("close", () => {
        if (!output) return resolve(false);

        const pids = output.trim().split("\n");
        let killed = 0;

        pids.forEach((pid) => {
          try {
            process.kill(pid, "SIGTERM");
            killed++;
          } catch (err) {
            // Process might already be dead
          }
        });

        resolve(killed > 0);
      });
    }
  });
}

/**
 * Get Python executable path from venv
 */
function getPythonPath(venvPath) {
  const isWindows = os.platform() === "win32";
  const pythonExe = isWindows ? "python.exe" : "python";
  const binDir = isWindows ? "Scripts" : "bin";
  const fullPath = path.join(venvPath, binDir, pythonExe);

  if (!fs.existsSync(fullPath)) {
    throw new Error(`Python executable not found: ${fullPath}`);
  }

  // Quote path if it contains spaces (Windows compatibility)
  if (fullPath.includes(" ")) {
    return `"${fullPath}"`;
  }

  return fullPath;
}

/**
 * Resolve path relative to project root
 */
function resolvePath(relativePath) {
  return path.resolve(__dirname, relativePath);
}

// ============================================================================
// PORT MANAGEMENT
// ============================================================================

/**
 * Handle port conflict based on strategy
 */
async function handlePortConflict(serviceName, port) {
  const strategy = config.orchestrator.portConflictStrategy;

  log(serviceName, `Port ${port} is busy`, "warn");

  switch (strategy) {
    case "kill":
      log(serviceName, `Attempting to kill process on port ${port}...`, "info");
      const killed = await killProcessOnPort(port);
      if (killed) {
        log(serviceName, `Successfully freed port ${port}`, "success");
        // Wait longer for port to be fully released (Windows needs more time)
        await new Promise((resolve) => setTimeout(resolve, 3000));

        // Verify port is actually free
        const isNowFree = await checkPort(port);
        if (isNowFree) {
          return port;
        }
        log(
          serviceName,
          `Port ${port} still busy after kill, finding alternative...`,
          "warn",
        );
      } else {
        log(serviceName, `Failed to kill process on port ${port}`, "error");
      }
    // Fall through to find-next

    case "find-next":
      const newPort = await findAvailablePort(port + 1);
      log(serviceName, `Using alternative port ${newPort}`, "warn");
      return newPort;

    case "fail":
      throw new Error(`Port ${port} is already in use`);

    default:
      throw new Error(`Unknown port conflict strategy: ${strategy}`);
  }
}

// ============================================================================
// SERVICE MANAGEMENT
// ============================================================================

/**
 * Start a single service
 */
async function startService(serviceConfig) {
  const { name, command, args, cwd, port, env, venv, optional, description } =
    serviceConfig;

  log(name, `Starting: ${description}`, "info");

  // Handle port conflicts
  let finalPort = port;
  if (port) {
    const isAvailable = await checkPort(port);
    if (!isAvailable) {
      try {
        finalPort = await handlePortConflict(name, port);
        serviceConfig.port = finalPort;
      } catch (err) {
        if (optional) {
          log(name, `Skipping optional service: ${err.message}`, "warn");
          return null;
        }
        throw err;
      }
    }
  }

  // Prepare command
  let finalCommand = command;
  let finalArgs = [...(args || [])];
  let finalCwd = cwd ? resolvePath(cwd) : __dirname;
  let finalEnv = {
    ...process.env,
    ...config.globalEnv,
    ...env,
    PYTHONIOENCODING: "utf-8", // Fix Unicode issues on Windows
  };

  // Handle Python services with venv
  if (venv) {
    const venvPath = resolvePath(venv);
    try {
      finalCommand = getPythonPath(venvPath);
      log(name, `Using venv: ${venvPath}`, "debug");
    } catch (err) {
      if (optional) {
        log(name, `Skipping optional service: ${err.message}`, "warn");
        return null;
      }
      throw err;
    }
  }

  // Update port in args if changed
  if (finalPort !== port && args) {
    finalArgs = args.map((arg) =>
      arg === port.toString() ? finalPort.toString() : arg,
    );
  }

  // Final port check right before spawning
  if (finalPort) {
    const isStillAvailable = await checkPort(finalPort);
    if (!isStillAvailable) {
      log(
        name,
        `Port ${finalPort} became busy, attempting to free it...`,
        "warn",
      );
      const killed = await killProcessOnPort(finalPort);
      if (killed) {
        log(name, `Freed port ${finalPort}`, "success");
        await new Promise((resolve) => setTimeout(resolve, 2000));
      } else {
        // Try alternative port
        const altPort = await findAvailablePort(finalPort + 1);
        log(name, `Using alternative port ${altPort}`, "warn");
        finalPort = altPort;
        serviceConfig.port = altPort;
        // Update args with new port
        if (args) {
          finalArgs = args.map((arg) =>
            arg === port.toString() || arg === (finalPort - 1).toString()
              ? altPort.toString()
              : arg,
          );
        }
      }
    }
  }

  // Spawn process
  const proc = spawn(finalCommand, finalArgs, {
    cwd: finalCwd,
    env: finalEnv,
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
  });

  // Handle stdout
  proc.stdout.on("data", (data) => {
    const lines = data.toString().split("\n");
    lines.forEach((line) => {
      if (line.trim()) {
        log(name, line.trim(), "info");
      }
    });
  });

  // Handle stderr
  proc.stderr.on("data", (data) => {
    const lines = data.toString().split("\n");
    lines.forEach((line) => {
      if (line.trim() && !line.includes("WARNING")) {
        log(name, line.trim(), "error");
      }
    });
  });

  // Handle process exit
  proc.on("exit", (code, signal) => {
    if (state.isShuttingDown) return;

    state.processes.delete(name);

    if (code !== 0 && code !== null) {
      log(name, `Crashed with exit code ${code}`, "error");
      state.stats.failed++;
      handleServiceCrash(serviceConfig);
    } else if (signal) {
      log(name, `Terminated by signal ${signal}`, "warn");
    }
  });

  // Handle process error
  proc.on("error", (err) => {
    log(name, `Failed to start: ${err.message}`, "error");
    if (!optional) {
      throw err;
    }
  });

  // Store process
  state.processes.set(name, {
    proc,
    config: serviceConfig,
    startTime: Date.now(),
  });

  // Wait for service to be ready (but don't block too long)
  if (port) {
    // Start health check in background, don't wait for it
    waitForService(name, finalPort).then((ready) => {
      if (ready) {
        log(name, "Health check passed ✓", "success");
      } else {
        log(
          name,
          "Health check timeout (service may still be starting)",
          "warn",
        );
      }
    });
  }

  state.stats.started++;
  log(name, "Started successfully ✓", "success");
  return proc;
}

/**
 * Wait for service to be ready
 */
async function waitForService(name, port, maxAttempts = 10) {
  const startTime = Date.now();

  for (let i = 0; i < maxAttempts; i++) {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const isReady = !(await checkPort(port));
    if (isReady) {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      log(name, `Ready on port ${port} (${elapsed}s)`, "success");
      return true;
    }

    if (i % 3 === 0 && i > 0) {
      log(name, `Waiting for service... (${i}s)`, "info");
    }
  }

  log(name, "Service did not respond to health check in time", "warn");
  return false;
}

/**
 * Handle service crash and auto-restart
 */
async function handleServiceCrash(serviceConfig) {
  if (!config.orchestrator.autoRestart) return;

  const { name } = serviceConfig;
  const restartCount = state.restartCounts.get(name) || 0;

  if (restartCount >= config.orchestrator.maxRestarts) {
    log(
      name,
      `Max restart attempts (${config.orchestrator.maxRestarts}) reached`,
      "error",
    );
    return;
  }

  state.restartCounts.set(name, restartCount + 1);
  const delay = config.orchestrator.restartDelay / 1000;
  log(
    name,
    `Auto-restarting in ${delay}s... (attempt ${restartCount + 1}/${config.orchestrator.maxRestarts})`,
    "warn",
  );

  await new Promise((resolve) =>
    setTimeout(resolve, config.orchestrator.restartDelay),
  );

  try {
    await startService(serviceConfig);
    state.stats.restarted++;
  } catch (err) {
    log(name, `Restart failed: ${err.message}`, "error");
  }
}

/**
 * Stop a single service
 */
async function stopService(name) {
  const entry = state.processes.get(name);
  if (!entry) return;

  const { proc } = entry;
  log(name, "Stopping...", "info");

  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      proc.kill("SIGKILL");
      log(name, "Force killed", "warn");
      resolve();
    }, config.orchestrator.shutdownTimeout);

    proc.once("exit", () => {
      clearTimeout(timeout);
      log(name, "Stopped ✓", "success");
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

  console.log("\n" + "=".repeat(70));
  log("SYSTEM", "Shutting down all services...", "warn");
  console.log("=".repeat(70) + "\n");

  // Get service names
  const services = Array.from(state.processes.keys());

  // Stop in reverse order if configured
  if (config.orchestrator.shutdownOrder === "reverse") {
    services.reverse();
  }

  // Stop all services
  for (const name of services) {
    await stopService(name);
  }

  // Print final stats
  const uptime = Math.floor((Date.now() - state.startTime) / 1000);
  console.log("\n" + "=".repeat(70));
  log("SYSTEM", "Shutdown complete", "success");
  log("SYSTEM", `Uptime: ${uptime}s`, "info");
  log("SYSTEM", `Services started: ${state.stats.started}`, "info");
  log("SYSTEM", `Services failed: ${state.stats.failed}`, "info");
  log("SYSTEM", `Services restarted: ${state.stats.restarted}`, "info");
  console.log("=".repeat(70) + "\n");

  process.exit(0);
}

// ============================================================================
// STARTUP SEQUENCE
// ============================================================================

/**
 * Get all enabled services
 */
function getEnabledServices() {
  const services = [];

  // Add system services
  config.system
    .filter((s) => s.enabled !== false)
    .forEach((s) => services.push({ ...s, type: "system" }));

  // Add Node services
  config.node
    .filter((s) => s.enabled !== false)
    .forEach((s) => services.push({ ...s, type: "node" }));

  // Add Python services
  config.python
    .filter((s) => s.enabled !== false)
    .forEach((s) => services.push({ ...s, type: "python" }));

  return services;
}

/**
 * Start all services
 */
async function startAllServices() {
  console.log("\n" + "=".repeat(70));
  console.log("  🚀 AGROSPHERE HACKATHON ORCHESTRATOR");
  console.log("=".repeat(70) + "\n");

  log("SYSTEM", "Initializing...", "info");
  log("SYSTEM", `Platform: ${os.platform()} ${os.arch()}`, "info");
  log("SYSTEM", `Node: ${process.version}`, "info");
  log("SYSTEM", `Working directory: ${__dirname}`, "info");
  console.log();

  const services = getEnabledServices();
  log("SYSTEM", `Starting ${services.length} services...`, "info");
  console.log();

  // Start services sequentially
  for (const serviceConfig of services) {
    try {
      await startService(serviceConfig);
      await new Promise((resolve) =>
        setTimeout(resolve, config.orchestrator.startupDelay),
      );
    } catch (err) {
      if (!serviceConfig.optional) {
        log("SYSTEM", `Critical service ${serviceConfig.name} failed`, "error");
        log("SYSTEM", err.message, "error");
        await stopAllServices();
        process.exit(1);
      }
    }
  }

  console.log("\n" + "=".repeat(70));
  log("SYSTEM", "All services started successfully! ✓", "success");
  console.log("=".repeat(70) + "\n");

  printServiceStatus();
}

/**
 * Print service status
 */
function printServiceStatus() {
  console.log("📊 Service Status:\n");

  for (const [name, entry] of state.processes) {
    const { config, startTime } = entry;
    const uptime = Math.floor((Date.now() - startTime) / 1000);
    const status = entry.proc.killed ? "❌" : "✅";
    const portInfo = config.port ? ` | Port: ${config.port}` : "";
    const uptimeInfo = ` | Uptime: ${uptime}s`;

    console.log(`  ${status} ${name}${portInfo}${uptimeInfo}`);
  }

  console.log("\n💡 Press CTRL+C to stop all services\n");
}

// ============================================================================
// SIGNAL HANDLERS
// ============================================================================

process.on("SIGINT", stopAllServices);
process.on("SIGTERM", stopAllServices);

process.on("uncaughtException", (err) => {
  log("SYSTEM", `Uncaught exception: ${err.message}`, "error");
  console.error(err.stack);
  stopAllServices();
});

process.on("unhandledRejection", (reason) => {
  log("SYSTEM", `Unhandled rejection: ${reason}`, "error");
  stopAllServices();
});

// ============================================================================
// MAIN
// ============================================================================

if (require.main === module) {
  startAllServices().catch((err) => {
    log("SYSTEM", `Startup failed: ${err.message}`, "error");
    console.error(err.stack);
    process.exit(1);
  });
}

module.exports = { startAllServices, stopAllServices };
