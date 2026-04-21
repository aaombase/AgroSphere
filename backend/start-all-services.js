require("dotenv").config();
const { spawn } = require("child_process");
const path = require("path");

const services = [];

console.log("\n" + "=".repeat(70));
console.log("  🚀 STARTING ALL BACKEND SERVICES");
console.log("=".repeat(70) + "\n");

console.log("📦 Starting Node.js Backend (MERN + JWT + AI Orchestration)...");
const nodeBackend = spawn("node", ["server.js"], {
  cwd: __dirname,
  stdio: "inherit",
  shell: true,
});
services.push({ name: "Node.js Backend", process: nodeBackend });

console.log("📦 Starting Plant Disease Detection API (FastAPI)...");
const plantDisease = spawn("python", ["app.py"], {
  cwd: __dirname,
  stdio: "inherit",
  shell: true,
});
services.push({ name: "Plant Disease API", process: plantDisease });

process.on("SIGINT", () => {
  console.log("\n\n👋 Shutting down all services...");
  services.forEach((service) => {
    console.log(`  Stopping ${service.name}...`);
    service.process.kill();
  });
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("\n\n👋 SIGTERM received. Shutting down all services...");
  services.forEach((service) => {
    service.process.kill();
  });
  process.exit(0);
});

services.forEach((service) => {
  service.process.on("exit", (code) => {
    console.log(`\n❌ ${service.name} exited with code ${code}`);
  });
});
