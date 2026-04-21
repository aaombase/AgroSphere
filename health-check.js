#!/usr/bin/env node

/**
 * ============================================================================
 * SERVICE HEALTH CHECK UTILITY
 * ============================================================================
 * Check if all services are running and responding
 * ============================================================================
 */

const http = require("http");
const https = require("https");
const net = require("net");

const SERVICES = [
  // { name: "MongoDB", port: 27017, type: "tcp" }, // Disabled - Using MongoDB Atlas
  { name: "Backend", port: 5000, type: "http", path: "/api/health" },
  { name: "Unified Gateway", port: 9000, type: "http", path: "/" },
  { name: "Yield Explainer", port: 8003, type: "http", path: "/" },
  { name: "Climate Resilience", port: 8001, type: "http", path: "/health" },
  {
    name: "Plant Disease",
    port: 8002,
    type: "http",
    path: "/health",
    optional: true,
  },
  {
    name: "Demand Supply",
    port: 8006,
    type: "http",
    path: "/",
    optional: true,
  },
];

function checkTcpPort(port) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(2000);

    socket.on("connect", () => {
      socket.destroy();
      resolve({ status: "ok", message: "Port is open" });
    });

    socket.on("timeout", () => {
      socket.destroy();
      resolve({ status: "error", message: "Connection timeout" });
    });

    socket.on("error", () => {
      resolve({ status: "error", message: "Port is closed" });
    });

    socket.connect(port, "localhost");
  });
}

function checkHttpEndpoint(port, path) {
  return new Promise((resolve) => {
    const options = {
      hostname: "localhost",
      port,
      path,
      method: "GET",
      timeout: 3000,
    };

    const req = http.request(options, (res) => {
      if (res.statusCode >= 200 && res.statusCode < 400) {
        resolve({ status: "ok", message: `HTTP ${res.statusCode}` });
      } else {
        resolve({ status: "warn", message: `HTTP ${res.statusCode}` });
      }
    });

    req.on("timeout", () => {
      req.destroy();
      resolve({ status: "error", message: "Request timeout" });
    });

    req.on("error", () => {
      resolve({ status: "error", message: "Connection refused" });
    });

    req.end();
  });
}

async function checkService(service) {
  const { name, port, type, path, optional } = service;

  let result;
  if (type === "tcp") {
    result = await checkTcpPort(port);
  } else if (type === "http") {
    result = await checkHttpEndpoint(port, path);
  }

  return {
    name,
    port,
    optional,
    ...result,
  };
}

async function main() {
  console.log("\n" + "=".repeat(70));
  console.log("  🏥 SERVICE HEALTH CHECK");
  console.log("=".repeat(70) + "\n");

  const results = [];
  for (const service of SERVICES) {
    const result = await checkService(service);
    results.push(result);

    const icon = result.status === "ok" ? "✅" : result.optional ? "⚠️" : "❌";
    const color =
      result.status === "ok"
        ? "\x1b[32m"
        : result.optional
          ? "\x1b[33m"
          : "\x1b[31m";

    console.log(
      `${icon} ${color}${result.name.padEnd(20)}\x1b[0m Port: ${result.port.toString().padEnd(5)} ${result.message}`,
    );
  }

  console.log("\n" + "=".repeat(70));

  const okCount = results.filter((r) => r.status === "ok").length;
  const errorCount = results.filter(
    (r) => r.status === "error" && !r.optional,
  ).length;
  const totalRequired = results.filter((r) => !r.optional).length;

  console.log(
    `\n  Status: ${okCount}/${totalRequired} required services running`,
  );

  if (errorCount > 0) {
    console.log(`  \x1b[31m${errorCount} critical service(s) down\x1b[0m`);
  } else {
    console.log(`  \x1b[32mAll critical services are healthy ✓\x1b[0m`);
  }

  console.log("\n" + "=".repeat(70) + "\n");

  process.exit(errorCount > 0 ? 1 : 0);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`\n✗ Health check failed: ${err.message}`);
    process.exit(1);
  });
}

module.exports = { checkService };
