# Docker Quick Start Guide

## One-Command Deployment

### Windows (PowerShell)

```powershell
.\start-docker.ps1
```

### Linux/Mac (Bash)

```bash
chmod +x start-docker.sh
./start-docker.sh
```

### Manual (All Platforms)

```bash
docker-compose up -d --build
```

## Access Services

| Service          | URL                          | Description               |
| ---------------- | ---------------------------- | ------------------------- |
| **API Gateway**  | http://localhost:9000        | Main entry point          |
| **API Docs**     | http://localhost:9000/docs   | Interactive documentation |
| **Health Check** | http://localhost:9000/health | Service status            |
| TerraVitals      | http://localhost:8000        | Farm health analysis      |
| Climate          | http://localhost:8001        | Climate resilience        |
| Yield            | http://localhost:8003        | Yield predictions         |
| Disease          | http://localhost:8004        | Plant disease detection   |
| Market           | http://localhost:8005        | Demand-supply analysis    |

## Essential Commands

### Start Services

```bash
docker-compose up -d
```

### Stop Services

```bash
docker-compose down
```

### View Logs

```bash
docker-compose logs -f
```

### Check Status

```bash
docker-compose ps
```

### Restart Services

```bash
docker-compose restart
```

### Rebuild Services

```bash
docker-compose up -d --build
```

## Test the Deployment

### Quick Health Check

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

Open browser: http://localhost:9000/docs

## Troubleshooting

### Services Not Starting?

```bash
# Check logs
docker-compose logs

# Restart Docker Desktop
# Then try again
docker-compose up -d --build
```

### Port Already in Use?

```bash
# Windows
netstat -ano | findstr :9000

# Linux/Mac
lsof -i :9000

# Kill the process or change port in docker-compose.yml
```

### Out of Memory?

- Increase Docker memory in Docker Desktop settings
- Minimum recommended: 8GB

### Build Errors?

```bash
# Clean rebuild
docker-compose down -v
docker system prune -a
docker-compose up -d --build
```

## Environment Setup

Create `.env` file in root directory:

```env
GROQ_API_KEY=your_groq_api_key
OPENWHEATHER_API_KEY=your_openweather_key
QDRANT_URL=your_qdrant_url
QDRANT_API_KEY=your_qdrant_key
HARDWARE_ENDPOINT=your_hardware_endpoint
```

## Architecture

```
Gateway (9000) → TerraVitals (8000)
               → Climate (8001)
               → Yield (8003)
               → Disease (8004)
               → Market (8005)
```

## Requirements

- Docker Desktop (Windows/Mac) or Docker Engine (Linux)
- 8GB RAM minimum
- 10GB free disk space
- Internet connection (for building images)

## Support

1. Check logs: `docker-compose logs`
2. Verify config: `docker-compose config`
3. Check health: `curl http://localhost:9000/health`
4. Read docs: http://localhost:9000/docs

---

**That's it! Your entire agricultural intelligence platform is now running in Docker containers.**
