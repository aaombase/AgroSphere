# 🚀 Quick Start Guide - AgroSphere Orchestrator

## TL;DR - Get Started in 3 Commands

```bash
# 1. Setup Python virtual environments
npm run setup:venv

# 2. Start all services
npm run dev

# 3. Check health
npm run health
```

That's it! Your entire stack is running.

---

## 📦 What Gets Started?

When you run `npm run dev`, the orchestrator automatically starts:

1. **MongoDB** (Port 27017) - Database
2. **Backend** (Port 5000) - Express API
3. **Unified Gateway** (Port 9000) - FastAPI Gateway
4. **Yield Explainer** (Port 8003) - Yield Prediction
5. **Climate Resilience** (Port 8001) - Climate Scoring

Optional services (disabled by default):

- **Plant Disease** (Port 8002) - Disease Detection
- **Demand Supply** (Port 8006) - Forecasting

---

## 🎯 Common Commands

### Start Services

```bash
# Start everything (recommended)
npm run dev

# Start with simple orchestrator
npm run start:simple

# Start individual services
npm run start:backend
npm run start:gateway
npm run start:yield
npm run start:climate
```

### Check Status

```bash
# Health check all services
npm run health
```

### Setup

```bash
# Setup Python virtual environments
npm run setup:venv
```

---

## 🔧 Configuration

### Enable/Disable Services

Edit `services.config.js`:

```javascript
python: [
  {
    name: "Plant-Disease",
    enabled: false, // Change to true to enable
    // ...
  },
];
```

### Change Ports

Edit `services.config.js`:

```javascript
{
  name: "Backend",
  port: 5000,  // Change to desired port
  // ...
}
```

### Port Conflict Strategy

Edit `services.config.js`:

```javascript
orchestrator: {
  portConflictStrategy: "kill",  // Options: 'kill', 'find-next', 'fail'
}
```

---

## 🐛 Troubleshooting

### Port Already in Use

**Automatic**: Orchestrator will kill the process or find next available port.

**Manual**:

```bash
# Windows
netstat -ano | findstr :5000
taskkill /F /PID <PID>

# Unix/Mac
lsof -ti:5000 | xargs kill -9
```

### Virtual Environment Not Found

```bash
# Run setup
npm run setup:venv

# Or manually
cd <service-dir>
python -m venv venv_<name>
.\venv_<name>\Scripts\activate
pip install -r requirements.txt
```

### Service Crashes

1. Check logs (orchestrator shows all output)
2. Verify dependencies: `pip list`
3. Check `.env` files
4. Restart: `npm run dev`

### MongoDB Not Starting

MongoDB is optional. Start manually if needed:

```bash
mongod --dbpath C:\data\db
```

---

## 📊 Service URLs

Once started, access services at:

- **Backend API**: http://localhost:5000
- **Backend Health**: http://localhost:5000/api/health
- **Unified Gateway**: http://localhost:9000
- **Gateway Docs**: http://localhost:9000/docs
- **Yield Explainer**: http://localhost:8003
- **Climate Resilience**: http://localhost:8001
- **Climate Health**: http://localhost:8001/health

---

## 🎨 Log Colors

Each service has a unique color:

- 🟣 **MongoDB** - Magenta
- 🔵 **Backend** - Cyan
- 🟡 **Unified Gateway** - Yellow
- 🟢 **Yield Explainer** - Green
- 🔵 **Climate Resilience** - Blue

---

## 🛑 Stopping Services

Press **CTRL+C** in the terminal running the orchestrator.

All services will shut down gracefully.

---

## 📁 Project Structure

```
.
├── orchestrator.js              # Simple orchestrator
├── orchestrator-advanced.js     # Advanced orchestrator (recommended)
├── services.config.js           # Service configuration
├── setup-venvs.js              # Virtual environment setup
├── health-check.js             # Health check utility
├── package.json                # NPM scripts
├── backend/                    # Node.js backend
├── yield-engine/               # Yield prediction service
├── climate-resilience-service/ # Climate scoring service
├── plant-disease-service/      # Disease detection service
└── demand_supply_service/      # Forecasting service
```

---

## 🔥 Pro Tips

### 1. Use Advanced Orchestrator

```bash
npm run dev  # Uses orchestrator-advanced.js
```

Features:

- Configuration-driven
- Better error handling
- More logging options
- Health monitoring

### 2. Check Health Regularly

```bash
npm run health
```

Shows which services are up/down.

### 3. Enable Optional Services

Edit `services.config.js` and set `enabled: true` for optional services.

### 4. Customize Startup Delay

```javascript
orchestrator: {
  startupDelay: 2000,  // Increase if services need more time
}
```

### 5. Auto-Restart on Crash

```javascript
orchestrator: {
  autoRestart: true,
  maxRestarts: 3,
}
```

---

## 📚 Full Documentation

See [ORCHESTRATOR_README.md](ORCHESTRATOR_README.md) for complete documentation.

---

## 🆘 Need Help?

1. Check logs in terminal
2. Run `npm run health`
3. Check service-specific README files
4. Verify `.env` files exist

---

## ✅ Checklist

Before starting:

- [ ] Node.js installed (v14+)
- [ ] Python installed (3.8+)
- [ ] Virtual environments created (`npm run setup:venv`)
- [ ] `.env` files configured
- [ ] MongoDB installed (optional)

---

**Happy Hacking! 🚀**
