# Docker Deployment Guide

## Agricultural Intelligence Platform - Dockerized Services

This guide explains how to deploy all agricultural AI services using Docker Compose.

## Prerequisites

- Docker Desktop installed (Windows/Mac) or Docker Engine (Linux)
- Docker Compose v3.8 or higher
- At least 8GB RAM available for Docker
- 10GB free disk space

## Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd HackTheFuture
```

### 2. Configure Environment Variables

Ensure your `.env` file exists in the root directory with required API keys:

```env
GROQ_API_KEY=your_groq_api_key_here
OPENWHEATHER_API_KEY=your_openweather_api_key_here
QDRANT_URL=your_qdrant_url_here
QDRANT_API_KEY=your_qdrant_api_key_here
HARDWARE_ENDPOINT=https://your-ngrok-url.ngrok-free.dev/api/sensor-data
```

### 3. Build and Start All Services

```bash
docker-compose up --build
```

Or run in detached mode (background):

```bash
docker-compose up -d --build
```

### 4. Verify Services are Running

```bash
docker-compose ps
```

You should see all 6 services running:

- agri-gateway (port 9000)
- agri-terra-vitals (port 8000)
- agri-climate-resilience (port 8001)
- agri-yield-explainer (port 8003)
- agri-plant-disease (port 8004)
- agri-demand-supply (port 8005)

## Service Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    UNIFIED API GATEWAY                       │
│                    http://localhost:9000                     │
│                  (Main Entry Point)                          │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ TerraVitals  │    │   Climate    │    │    Yield     │
│   Engine     │    │  Resilience  │    │  Explainer   │
│   :8000      │    │    :8001     │    │    :8003     │
└──────────────┘    └──────────────┘    └──────────────┘
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│    Plant     │    │   Demand     │    │   Hardware   │
│   Disease    │    │   Supply     │    │     IoT      │
│   :8004      │    │   :8005      │    │   (External) │
└──────────────┘    └──────────────┘    └──────────────┘
```

## Available Services

### 1. Unified API Gateway (Port 9000)

**Main entry point for all services**

- API Docs: http://localhost:9000/docs
- ReDoc: http://localhost:9000/redoc
- Health Check: http://localhost:9000/health

### 2. TerraVitals Engine (Port 8000)

**Farm health analysis and recommendations**

- Endpoint: http://localhost:8000
- Features: Soil analysis, NPK recommendations, irrigation advice

### 3. Climate Resilience (Port 8001)

**Climate resilience scoring and adaptation strategies**

- Endpoint: http://localhost:8001
- Features: Weather analysis, climate risk assessment

### 4. Yield Explainer (Port 8003)

**Farmer-friendly yield predictions with AI explanations**

- Endpoint: http://localhost:8003
- Features: Yield forecasting, Groq AI explanations, multi-language support

### 5. Plant Disease Detection (Port 8004)

**Image-based plant disease identification**

- Endpoint: http://localhost:8004
- Features: Disease detection, treatment recommendations

### 6. Demand-Supply Predictor (Port 8005)

**Market demand-supply forecasting**

- Endpoint: http://localhost:8005
- Features: Market analysis, price predictions

## Docker Commands

### Start Services

```bash
# Start all services
docker-compose up

# Start in background
docker-compose up -d

# Start specific service
docker-compose up gateway
```

### Stop Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Stop specific service
docker-compose stop gateway
```

### View Logs

```bash
# View all logs
docker-compose logs

# Follow logs in real-time
docker-compose logs -f

# View specific service logs
docker-compose logs gateway
docker-compose logs yield-explainer

# View last 100 lines
docker-compose logs --tail=100
```

### Rebuild Services

```bash
# Rebuild all services
docker-compose build

# Rebuild specific service
docker-compose build gateway

# Rebuild and restart
docker-compose up --build
```

### Check Service Status

```bash
# List running containers
docker-compose ps

# Check service health
docker-compose exec gateway python -c "import requests; print(requests.get('http://localhost:9000/health').json())"
```

### Access Container Shell

```bash
# Access gateway container
docker-compose exec gateway bash

# Access yield-explainer container
docker-compose exec yield-explainer bash
```

### Scale Services (if needed)

```bash
# Scale a service to multiple instances
docker-compose up --scale yield-explainer=3
```

## Testing the Deployment

### 1. Health Check

```bash
curl http://localhost:9000/health
```

### 2. Test Yield Prediction

```bash
curl -X POST http://localhost:9000/yield/predict-and-explain \
  -H "Content-Type: application/json" \
  -d '{
    "region": "punjab",
    "crop": "wheat",
    "language": "en",
    "use_hardware": false
  }'
```

### 3. Test Comprehensive Analysis

```bash
curl -X POST http://localhost:9000/comprehensive/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "crop_type": "wheat",
    "region": "punjab",
    "field_size_acres": 2.5,
    "use_hardware": false,
    "language": "en"
  }'
```

### 4. Access Interactive API Documentation

Open in browser:

- http://localhost:9000/docs (Swagger UI)
- http://localhost:9000/redoc (ReDoc)

## Troubleshooting

### Services Not Starting

```bash
# Check logs for errors
docker-compose logs

# Check specific service
docker-compose logs gateway

# Restart services
docker-compose restart
```

### Port Already in Use

```bash
# Check what's using the port
netstat -ano | findstr :9000  # Windows
lsof -i :9000                 # Linux/Mac

# Change port in docker-compose.yml
# Example: "9001:9000" instead of "9000:9000"
```

### Out of Memory

```bash
# Increase Docker memory limit in Docker Desktop settings
# Recommended: 8GB minimum

# Or reduce number of services running
docker-compose up gateway yield-explainer terra-vitals
```

### Build Failures

```bash
# Clean build cache
docker-compose build --no-cache

# Remove old images
docker system prune -a

# Rebuild from scratch
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

### Container Keeps Restarting

```bash
# Check container logs
docker-compose logs <service-name>

# Check if environment variables are set
docker-compose config

# Verify .env file exists and has correct values
cat .env
```

## Performance Optimization

### 1. Use Docker BuildKit

```bash
# Enable BuildKit for faster builds
export DOCKER_BUILDKIT=1
docker-compose build
```

### 2. Multi-stage Builds

The Dockerfiles use slim Python images to reduce size.

### 3. Layer Caching

Dependencies are installed before copying application code for better caching.

### 4. Resource Limits

Add resource limits in docker-compose.yml if needed:

```yaml
services:
  gateway:
    deploy:
      resources:
        limits:
          cpus: "2"
          memory: 2G
        reservations:
          cpus: "1"
          memory: 1G
```

## Production Deployment

### 1. Use Production-Ready Images

```bash
# Build production images
docker-compose -f docker-compose.yml -f docker-compose.prod.yml build
```

### 2. Enable HTTPS

Use a reverse proxy like Nginx or Traefik with SSL certificates.

### 3. Add Monitoring

Integrate with Prometheus, Grafana, or other monitoring tools.

### 4. Set Up Logging

Configure centralized logging with ELK stack or similar.

### 5. Use Secrets Management

Don't commit .env file. Use Docker secrets or environment-specific configs.

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Build and Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build images
        run: docker-compose build
      - name: Push to registry
        run: docker-compose push
      - name: Deploy
        run: docker-compose up -d
```

## Maintenance

### Update Services

```bash
# Pull latest code
git pull

# Rebuild and restart
docker-compose up --build -d
```

### Backup Data

```bash
# Backup volumes
docker run --rm -v agri-ai-models:/data -v $(pwd):/backup ubuntu tar czf /backup/models-backup.tar.gz /data
```

### Clean Up

```bash
# Remove stopped containers
docker-compose rm

# Remove unused images
docker image prune

# Remove everything (careful!)
docker system prune -a --volumes
```

## Support

For issues or questions:

1. Check logs: `docker-compose logs`
2. Verify environment variables: `docker-compose config`
3. Check service health: `curl http://localhost:9000/health`
4. Review documentation: http://localhost:9000/docs

## Summary

With Docker Compose, you can:

- ✅ Start all services with one command
- ✅ Ensure consistent environments
- ✅ Easy scaling and deployment
- ✅ Simplified development workflow
- ✅ Production-ready containerization

**Single Command Deployment:**

```bash
docker-compose up -d
```

That's it! All services will be running and accessible through the unified gateway at http://localhost:9000
