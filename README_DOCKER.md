# 🐳 Docker Deployment - Agricultural Intelligence Platform

## One-Command Deployment

Deploy the entire Agricultural Intelligence Platform with all microservices using a single command:

```bash
docker-compose up -d --build
```

## What Gets Deployed

✅ **6 Microservices** running in isolated containers
✅ **Unified API Gateway** for centralized access
✅ **Automatic service discovery** via Docker networking
✅ **Health monitoring** for all services
✅ **Interactive API documentation** at http://localhost:9000/docs

## Quick Start

### Prerequisites

- Docker Desktop (Windows/Mac) or Docker Engine (Linux)
- 8GB RAM minimum
- 10GB free disk space

### Step 1: Configure Environment

Create `.env` file in root directory:

```env
GROQ_API_KEY=your_groq_api_key
OPENWHEATHER_API_KEY=your_openweather_key
```

### Step 2: Deploy

**Windows (PowerShell):**

```powershell
.\start-docker.ps1
```

**Linux/Mac:**

```bash
chmod +x start-docker.sh
./start-docker.sh
```

**Manual:**

```bash
docker-compose up -d --build
```

### Step 3: Access Services

- **API Gateway**: http://localhost:9000
- **API Docs**: http://localhost:9000/docs
- **Health Check**: http://localhost:9000/health

## Services Included

| Service            | Port | Description                              |
| ------------------ | ---- | ---------------------------------------- |
| **API Gateway**    | 9000 | Main entry point, routes to all services |
| TerraVitals Engine | 8000 | Farm health analysis & recommendations   |
| Climate Resilience | 8001 | Climate risk assessment & adaptation     |
| Yield Explainer    | 8003 | AI-powered yield predictions             |
| Plant Disease      | 8004 | Image-based disease detection            |
| Demand-Supply      | 8005 | Market analysis & forecasting            |

## Essential Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Check status
docker-compose ps

# Stop services
docker-compose down

# Restart services
docker-compose restart

# Rebuild and restart
docker-compose up -d --build
```

## Test the Deployment

### Health Check

```bash
curl http://localhost:9000/health
```

### Test Yield Prediction

```bash
curl -X POST http://localhost:9000/yield/predict-and-explain \
  -H "Content-Type: application/json" \
  -d '{"region":"punjab","crop":"wheat","language":"en","use_hardware":false}'
```

### Open API Documentation

Visit: http://localhost:9000/docs

## Architecture

```
Client → Gateway (9000) → TerraVitals (8000)
                       → Climate (8001)
                       → Yield (8003)
                       → Disease (8004)
                       → Market (8005)
```

All services communicate via Docker network with automatic service discovery.

## Documentation

- **Quick Start**: `DOCKER_QUICK_START.md`
- **Full Deployment Guide**: `DOCKER_DEPLOYMENT.md`
- **Architecture Details**: `DOCKER_ARCHITECTURE.md`
- **Setup Complete**: `DOCKER_SETUP_COMPLETE.md`

## Troubleshooting

### Services not starting?

```bash
docker-compose logs
docker-compose restart
```

### Port already in use?

```bash
# Windows
netstat -ano | findstr :9000

# Linux/Mac
lsof -i :9000
```

### Out of memory?

Increase Docker memory in Docker Desktop settings (minimum 8GB)

### Build errors?

```bash
docker-compose down -v
docker system prune -a
docker-compose up -d --build
```

## Features

✅ **One-command deployment** - Start everything with single command
✅ **Automatic service discovery** - Services find each other automatically
✅ **Health monitoring** - Built-in health checks for all services
✅ **Easy scaling** - Scale services independently
✅ **Isolated environments** - Each service in its own container
✅ **Production-ready** - Optimized for deployment
✅ **Interactive docs** - Swagger UI for all endpoints
✅ **Centralized logging** - View all logs in one place

## Support

1. Check logs: `docker-compose logs -f`
2. Verify config: `docker-compose config`
3. Test health: `curl http://localhost:9000/health`
4. Read docs: http://localhost:9000/docs

## Summary

This Docker setup provides:

- Complete containerization of all services
- Single-command deployment
- Automatic service orchestration
- Production-ready architecture
- Easy maintenance and updates

**Deploy the entire platform in under 5 minutes!**

```bash
docker-compose up -d --build
```

---

**Status**: ✅ Ready for Deployment
**Date**: February 27, 2026
