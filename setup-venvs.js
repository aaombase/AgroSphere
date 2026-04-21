#!/usr/bin/env node

/**
 * ============================================================================
 * VIRTUAL ENVIRONMENT SETUP SCRIPT
 * ============================================================================
 * Automatically creates Python virtual environments for all services
 * and installs dependencies.
 * ============================================================================
 */

const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");
const os = require("os");

const PYTHON_SERVICES = [
  {
    name: "Unified Gateway",
    venvPath: "venv_gateway",
    requirements: "unified_gateway_requirements.txt",
  },
  {
    name: "Yield Explainer",
    venvPath: "yield-engine/venv_yield_explainer",
    requirements: "yield-engine/requirements_explainer.txt",
  },
  {
    name: "Climate Resilience",
    venvPath: "climate-resilience-service/venv_climate",
    requirements: "climate-resilience-service/requirements.txt",
  },
  {
    name: "Plant Disease",
    venvPath: "plant-disease-service/venv_plant",
    requirements: "plant-disease-service/requirements.txt",
  },
  {
    name: "Demand Supply",
    venvPath: "demand_supply_service/venv_demand",
    requirements: "demand_supply_service/requirements.txt",
  },
];

function log(message, color = "\x1b[36m") {
  console.log(`${color}${message}\x1b[0m`);
}

function runCommand(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const proc = spawn(command, args, {
      cwd: cwd || __dirname,
      shell: true,
      stdio: "inherit",
    });

    proc.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with code ${code}`));
      }
    });

    proc.on("error", reject);
  });
}

function checkVenvExists(venvPath) {
  const isWindows = os.platform() === "win32";
  const pythonExe = isWindows ? "python.exe" : "python";
  const binDir = isWindows ? "Scripts" : "bin";
  const fullPath = path.join(__dirname, venvPath, binDir, pythonExe);
  return fs.existsSync(fullPath);
}

function checkRequirementsExists(reqPath) {
  const fullPath = path.join(__dirname, reqPath);
  return fs.existsSync(fullPath);
}

async function setupVenv(service) {
  const { name, venvPath, requirements } = service;
  const fullVenvPath = path.join(__dirname, venvPath);
  const fullReqPath = path.join(__dirname, requirements);

  log(`\n${"=".repeat(70)}`, "\x1b[36m");
  log(`Setting up: ${name}`, "\x1b[36m");
  log("=".repeat(70), "\x1b[36m");

  // Check if requirements file exists
  if (!checkRequirementsExists(requirements)) {
    log(`⚠️  Requirements file not found: ${requirements}`, "\x1b[33m");
    log(`Skipping ${name}`, "\x1b[33m");
    return;
  }

  // Check if venv already exists
  if (checkVenvExists(venvPath)) {
    log(`✓ Virtual environment already exists: ${venvPath}`, "\x1b[32m");
    log(`Updating dependencies...`, "\x1b[36m");
  } else {
    log(`Creating virtual environment: ${venvPath}`, "\x1b[36m");

    // Create venv directory if parent doesn't exist
    const venvDir = path.dirname(fullVenvPath);
    if (!fs.existsSync(venvDir)) {
      fs.mkdirSync(venvDir, { recursive: true });
    }

    // Create venv
    try {
      await runCommand("python", ["-m", "venv", fullVenvPath]);
      log(`✓ Virtual environment created`, "\x1b[32m");
    } catch (err) {
      log(`✗ Failed to create venv: ${err.message}`, "\x1b[31m");
      return;
    }
  }

  // Install dependencies
  log(`Installing dependencies from ${requirements}...`, "\x1b[36m");

  const isWindows = os.platform() === "win32";
  const pipPath = path.join(
    fullVenvPath,
    isWindows ? "Scripts" : "bin",
    isWindows ? "pip.exe" : "pip",
  );

  try {
    await runCommand(pipPath, ["install", "-r", fullReqPath]);
    log(`✓ Dependencies installed successfully`, "\x1b[32m");
  } catch (err) {
    log(`✗ Failed to install dependencies: ${err.message}`, "\x1b[31m");
  }
}

async function main() {
  console.log("\n" + "=".repeat(70));
  log("  🐍 PYTHON VIRTUAL ENVIRONMENT SETUP", "\x1b[36m");
  console.log("=".repeat(70) + "\n");

  log(`Platform: ${os.platform()}`, "\x1b[36m");
  log(`Working directory: ${__dirname}`, "\x1b[36m");
  log(`Services to setup: ${PYTHON_SERVICES.length}`, "\x1b[36m");

  for (const service of PYTHON_SERVICES) {
    try {
      await setupVenv(service);
    } catch (err) {
      log(`\n✗ Error setting up ${service.name}: ${err.message}`, "\x1b[31m");
    }
  }

  console.log("\n" + "=".repeat(70));
  log("  ✓ SETUP COMPLETE", "\x1b[32m");
  console.log("=".repeat(70) + "\n");

  log("Next steps:", "\x1b[36m");
  log("  1. Run 'npm run dev' to start all services", "\x1b[37m");
  log(
    "  2. Or run 'node orchestrator-advanced.js' for advanced features",
    "\x1b[37m",
  );
  console.log();
}

if (require.main === module) {
  main().catch((err) => {
    log(`\n✗ Setup failed: ${err.message}`, "\x1b[31m");
    console.error(err.stack);
    process.exit(1);
  });
}

module.exports = { setupVenv };
