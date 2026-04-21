# 🚀 AgroSphere Hackathon Orchestrator

**One command to rule them all** - Start your entire full-stack hackathon architecture with a single command.

## 📋 Table of Contents

- [Features](#features)
- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Configuration](#configuration)
- [Usage](#usage)
- [Troubleshooting](#troubleshooting)
- [Advanced Features](#advanced-features)

## ✨ Features

### Core Features

- ✅ **Single Command Startup** - Start all services with `npm run dev`
- ✅ **Automatic Port Management** - Detects and resolves port conflicts
- ✅ **Python venv Activation** - Automatically activates virtual environments
- ✅ **Graceful Shutdown** - CTRL+C stops all services cleanly
- ✅ **Service Health Monitoring** - Checks if services are running
- ✅ **Auto-Restart on Crash** - Automatically restarts failed services
- ✅ **Colored Logs** - Service-prefixed colored output
- ✅ **Windows Compatible** - Works on Windows PowerShell/CMD

### Advanced Features

- 🔧 **Configuration-Driven** - Easy service management via `services.config.js`
- 🔧 **Port Conflict Strategies** - Kill, find-next, or fail
- 🔧 **Optional Services** - Mark services as optional
- 🔧 **Environment Variables** - Per-service and global env vars
- 🔧 **Startup Delays** - Configurable delays between service starts
- 🔧 **Health Checks** - Verify services are responding
- 🔧 **Statistics** - Track starts, failures, and restarts

## 🚀 Quick Start

### Prerequisites

1. **Node.js** (v14+)
2. **Python** (3.8+)
3. **MongoDB** (optional, can be started by orchestrator)

### Installation

```bash
# 1. Clone the repository
git clone <your-repo>
cd <your-repo>

# 2. Install Node dependencies (if needed)
npm install

# 3. Setup Python virtual environments
npm run setup:venv

# 4. Start all services
npm run dev
```

That's it! All services will start automatically.

## 🏗️ Architecture

### Service Stack

```
┌─────────────────────────────────────────────────────────────┐
│                    ORCHESTRATOR                              │
│                  (orchestrator.js)                           │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
   ┌────▼────┐         ┌────▼────┐        ┌────▼────┐
   │ MongoDB │         │  Node   │        │ Python  │
   │ (27017) │         │Services │        │Services │
   └─────────┘         └────┬────┘        └────┬────┘
                            │                   │
                    ┌───────┴────────┐    ┌─────┴──────────┐
                    │                │    │                │
              ┌─────▼─────┐    ┌────▼────▼─────┐    ┌─────▼─────┐
              │  Backend  │    │    Unified     │    │   Yield   │
              │  (5000)   │    │    Gateway     │    │ Explainer │
              └───────────┘    │    (9000)      │    │  (8003)   │
                               └────────────────┘    └───────────┘
                                        │
                               ┌────────┴────────┐
                               │                 │
                         ┌─────▼─────┐    ┌─────▼─────┐
                         │  Climate  │    │   Plant   │
                         │Resilience │    │  Disease  │
                         │  (8001)   │    │  (8002)   │
                         └───────────┘    └───────────┘
```

### Services

| Service            | Type    | Port  | Description                  |
| ------------------ | ------- | ----- | ---------------------------- |
| MongoDB            | System  | 27017 | Database                     |
| Backend            | Node.js | 5000  | Express API                  |
| Unified Gateway    | Python  | 9000  | FastAPI Gateway              |
| Yield Explainer    | Python  | 8003  | Yield Prediction             |
| Climate Resilience | Python  | 8001  | Climate Scoring              |
| Plant Disease      | Python  | 8002  | Disease Detection (Optional) |
| Demand Supply      | Python  | 8006  | Forecasting (Optional)       |

## ⚙️ Configuration

### Basic Configuration

Edit `services.config.js` to customize services:

```javascript
module.exports = {
  python: [
    {
      name: "Yield-Explainer",
      enabled: true, // Enable/disable service
      command: "python",
      args: ["yield_explainer_service.py"],
      cwd: "yield-engine",
      venv: "yield-engine/venv_yield_explainer",
      port: 8003,
      optional: false, // If true, won't fail startup
      description: "Yield Prediction Service",
    },
  ],

  orchestrator: {
    startupDelay: 2000, // Delay between starts (ms)
    autoRestart: true, // Auto-restart on crash
    maxRestarts: 3, // Max restart attempts
    portConflictStrategy: "kill", // 'kill', 'find-next', 'fail'
  },
};
```

### Port Conflict Strategies

1. **kill** (default) - Kill existing process on port
2. **find-next** - Find next available port
3. **fail** - Fail startup if port is busy

### Environment Variables

Global environment variables (applied to all services):

```javascript
globalEnv: {
  NODE_ENV: "development",
  PYTHONUNBUFFERED: "1",
}
```

Per-service environment variables:

```javascript
{
  name: "Backend",
  env: {
    PORT: "5000",
    NODE_ENV: "development",
  },
}
```

## 📖 Usage

### Start All Services

```bash
# Simple orchestrator
npm run dev

# Advanced orchestrator (with more features)
node orchestrator-advanced.js
```

### Start Individual Services

```bash
# Backend only
npm run start:backend

# Unified Gateway only
npm run start:gateway

# Yield Explainer only
npm run start:yield

# Climate Resilience only
npm run start:climate
```

### Setup Virtual Environments

```bash
npm run setup:venv
```

This will:

1. Create Python virtual environments for all services
2. Install dependencies from requirements.txt files
3. Skip services where requirements.txt is missing

### Check Service Health

```bash
# Use the health check instead
npm run health
```

## 🔧 Troubleshooting

### Port Already in Use

**Problem**: Service fails to start because port is busy.

**Solution**:

1. Orchestrator will automatically try to kill the process
2. If that fails, it will find the next available port
3. Or manually kill the process:

```bash
# Windows
netstat -ano | findstr :5000
taskkill /F /PID <PID>

# Unix/Mac
lsof -ti:5000 | xargs kill -9
```

### Python Virtual Environment Not Found

**Problem**: `Virtual environment not found: venv_gateway`

**Solution**:

```bash
# Run setup script
npm run setup:venv

# Or manually create venv
cd <service-directory>
python -m venv venv_<service>
.\venv_<service>\Scripts\activate  # Windows
source venv_<service>/bin/activate # Unix
pip install -r requirements.txt
```

### MongoDB Not Starting

**Problem**: MongoDB fails to start.

**Solution**:

1. MongoDB is marked as optional, so orchestrator will continue
2. Make sure MongoDB is installed and `mongod` is in PATH
3. Or start MongoDB manually:

```bash
# Windows
mongod --dbpath C:\data\db

# Unix/Mac
mongod --dbpath /data/db
```

### Service Crashes Immediately

**Problem**: Service starts but crashes immediately.

**Solution**:

1. Check service logs (orchestrator shows all output)
2. Verify dependencies are installed
3. Check if required files exist
4. Verify environment variables in `.env` files

### CTRL+C Not Working

**Problem**: Services don't stop when pressing CTRL+C.

**Solution**:

1. Press CTRL+C again (may take a few seconds)
2. If still stuck, close terminal window
3. Manually kill processes:

```bash
# Windows
taskkill /F /IM node.exe
taskkill /F /IM python.exe

# Unix/Mac
pkill -9 node
pkill -9 python
```

## 🎯 Advanced Features

### Custom Service Configuration

Add a new service to `services.config.js`:

```javascript
python: [
  {
    name: "My-Service",
    enabled: true,
    command: "python",
    args: ["main.py"],
    cwd: "my-service",
    venv: "my-service/venv",
    port: 8010,
    optional: false,
    description: "My Custom Service",
    env: {
      MY_VAR: "value",
    },
  },
];
```

### Health Checks

Services are automatically health-checked by verifying their ports are listening.

### Auto-Restart

Services automatically restart on crash (up to `maxRestarts` times):

```javascript
orchestrator: {
  autoRestart: true,
  restartDelay: 3000,  // Wait 3s before restart
  maxRestarts: 3,      // Max 3 restart attempts
}
```

### Logging Levels

Control logging verbosity:

```javascript
orchestrator: {
  logLevel: "info",      // 'debug', 'info', 'warn', 'error'
  logTimestamp: true,    // Show timestamps
  logColors: true,       // Colored output
}
```

### Startup Order

Services start in the order defined in `services.config.js`:

1. System services (MongoDB)
2. Node.js services (Backend)
3. Python services (Gateway, Yield, Climate, etc.)

### Shutdown Order

By default, services stop in reverse order. Configure:

```javascript
orchestrator: {
  shutdownOrder: "reverse",  // 'reverse' or 'forward'
  shutdownTimeout: 5000,     // Force kill after 5s
}
```

## 📊 Service Status

While running, the orchestrator shows:

```
📊 Service Status:

  ✅ MongoDB | Port: 27017 | Uptime: 45s
  ✅ Backend | Port: 5000 | Uptime: 43s
  ✅ Unified-Gateway | Port: 9000 | Uptime: 41s
  ✅ Yield-Explainer | Port: 8003 | Uptime: 39s
  ✅ Climate-Resilience | Port: 8001 | Uptime: 37s

💡 Press CTRL+C to stop all services
```

## 🎨 Color Scheme

Each service has a unique color for easy identification:

- 🟣 MongoDB - Magenta
- 🔵 Backend - Cyan
- 🟡 Unified Gateway - Yellow
- 🟢 Yield Explainer - Green
- 🔵 Climate Resilience - Blue
- 🔴 Plant Disease - Red
- 🟣 Demand Supply - Magenta

## 📝 Scripts Reference

| Script                  | Command                | Description                 |
| ----------------------- | ---------------------- | --------------------------- |
| `npm run dev`           | `node orchestrator.js` | Start all services (simple) |
| `npm start`             | `node orchestrator.js` | Same as dev                 |
| `npm run setup:venv`    | `node setup-venvs.js`  | Setup Python venvs          |
| `npm run start:backend` | Start backend only     | Backend only                |
| `npm run start:gateway` | Start gateway only     | Gateway only                |
| `npm run start:yield`   | Start yield only       | Yield service only          |
| `npm run start:climate` | Start climate only     | Climate service only        |

## 🤝 Contributing

To add a new service:

1. Add service configuration to `services.config.js`
2. Add venv setup to `setup-venvs.js` (if Python)
3. Test with `npm run dev`
4. Update this README

## 📄 License

MIT

## 🙏 Acknowledgments

Built for hackathon-level full-stack architectures with multiple microservices.

---

**Happy Hacking! 🚀**
