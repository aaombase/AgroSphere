# Docker Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         EXTERNAL CLIENTS                             │
│                    (Mobile App, Web Frontend)                        │
└────────────────────────────────┬────────────────────────────────────┘
                                 │
                                 │ HTTP/HTTPS
                                 │
┌────────────────────────────────▼────────────────────────────────────┐
│                                                                      │
│                    DOCKER HOST MACHINE                               │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │         Docker Network: agricultural-intelligence-network   │   │
│  │                                                             │   │
│  │  ┌───────────────────────────────────────────────────┐    │   │
│  │  │                                                    │    │   │
│  │  │        UNIFIED API GATEWAY                        │    │   │
│  │  │        Container: agri-gateway                    │    │   │
│  │  │        Port: 9000                                 │    │   │
│  │  │        Image: python:3.12-slim                    │    │   │
│  │  │                                                    │    │   │
│  │  │  Features:                                        │    │   │
│  │  │  • Request routing                                │    │   │
│  │  │  • Service orchestration                          │    │   │
│  │  │  • Hardware data fetching                         │    │   │
│  │  │  • API documentation                              │    │   │
│  │  │                                                    │    │   │
│  │  └────────────────────┬──────────────────────────────┘    │   │
│  │                       │                                    │   │
│  │         ┌─────────────┼─────────────┬─────────────┐       │   │
│  │         │             │             │             │       │   │
│  │    ┌────▼────┐   ┌───▼────┐   ┌───▼────┐   ┌───▼────┐  │   │
│  │    │         │   │        │   │        │   │        │  │   │
│  │    │ Terra   │   │Climate │   │ Yield  │   │Disease │  │   │
│  │    │ Vitals  │   │Resili- │   │Explain-│   │Detect- │  │   │
│  │    │ Engine  │   │ ence   │   │  er    │   │  ion   │  │   │
│  │    │         │   │        │   │        │   │        │  │   │
│  │    │ :8000   │   │ :8001  │   │ :8003  │   │ :8004  │  │   │
│  │    │         │   │        │   │        │   │        │  │   │
│  │    └─────────┘   └────────┘   └────────┘   └────────┘  │   │
│  │                                                           │   │
│  │    ┌─────────┐                                           │   │
│  │    │ Demand  │                                           │   │
│  │    │ Supply  │                                           │   │
│  │    │Predictor│                                           │   │
│  │    │         │                                           │   │
│  │    │ :8005   │                                           │   │
│  │    │         │                                           │   │
│  │    └─────────┘                                           │   │
│  │                                                           │   │
│  └───────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    DOCKER VOLUMES                          │  │
│  │                                                            │  │
│  │  • agri-ai-models    (AI model storage)                   │  │
│  │  • agri-vector-store (RAG vector database)                │  │
│  │                                                            │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
                                 │
                                 │ External API Calls
                                 │
┌────────────────────────────────▼────────────────────────────────────┐
│                      EXTERNAL SERVICES                               │
│                                                                      │
│  • Groq AI API (LLM explanations)                                   │
│  • OpenWeather API (Weather data)                                   │
│  • Qdrant Cloud (Vector database)                                   │
│  • Hardware IoT Endpoint (Sensor data)                              │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

## Service Communication Flow

```
┌─────────┐
│ Client  │
└────┬────┘
     │
     │ 1. HTTP Request
     │
┌────▼──────────────────────────────────────────────────────┐
│  Gateway (Port 9000)                                       │
│  • Receives request                                        │
│  • Validates input                                         │
│  • Fetches hardware data (if needed)                       │
│  • Routes to appropriate service(s)                        │
└────┬──────────────────────────────────────────────────────┘
     │
     │ 2. Internal Service Call
     │    (via Docker network)
     │
┌────▼──────────────────────────────────────────────────────┐
│  Microservice (e.g., Yield Explainer on Port 8003)        │
│  • Processes request                                       │
│  • Calls external APIs (Groq, OpenWeather)                 │
│  • Performs calculations                                   │
│  • Returns response                                        │
└────┬──────────────────────────────────────────────────────┘
     │
     │ 3. Response
     │
┌────▼──────────────────────────────────────────────────────┐
│  Gateway                                                   │
│  • Aggregates responses (if multiple services)             │
│  • Formats output                                          │
│  • Returns to client                                       │
└────┬──────────────────────────────────────────────────────┘
     │
     │ 4. HTTP Response
     │
┌────▼────┐
│ Client  │
└─────────┘
```

## Container Details

### Gateway Container

```
┌─────────────────────────────────────┐
│  agri-gateway                       │
├─────────────────────────────────────┤
│  Base: python:3.12-slim             │
│  Port: 9000                         │
│  Memory: ~500MB                     │
│  CPU: 1 core                        │
├─────────────────────────────────────┤
│  Dependencies:                      │
│  • fastapi                          │
│  • uvicorn                          │
│  • httpx                            │
│  • pandas                           │
│  • scikit-learn                     │
│  • xgboost                          │
├─────────────────────────────────────┤
│  Health Check:                      │
│  GET /health every 30s              │
└─────────────────────────────────────┘
```

### Yield Explainer Container

```
┌─────────────────────────────────────┐
│  agri-yield-explainer               │
├─────────────────────────────────────┤
│  Base: python:3.12-slim             │
│  Port: 8003                         │
│  Memory: ~400MB                     │
│  CPU: 1 core                        │
├─────────────────────────────────────┤
│  Dependencies:                      │
│  • fastapi                          │
│  • groq                             │
│  • pydantic                         │
├─────────────────────────────────────┤
│  External APIs:                     │
│  • Groq AI (LLM)                    │
└─────────────────────────────────────┘
```

### TerraVitals Container

```
┌─────────────────────────────────────┐
│  agri-terra-vitals                  │
├─────────────────────────────────────┤
│  Base: python:3.12-slim             │
│  Port: 8000                         │
│  Memory: ~400MB                     │
│  CPU: 1 core                        │
├─────────────────────────────────────┤
│  Features:                          │
│  • Soil analysis                    │
│  • NPK recommendations              │
│  • Irrigation advice                │
└─────────────────────────────────────┘
```

### Climate Resilience Container

```
┌─────────────────────────────────────┐
│  agri-climate-resilience            │
├─────────────────────────────────────┤
│  Base: python:3.12-slim             │
│  Port: 8001                         │
│  Memory: ~350MB                     │
│  CPU: 1 core                        │
├─────────────────────────────────────┤
│  External APIs:                     │
│  • OpenWeather API                  │
└─────────────────────────────────────┘
```

### Plant Disease Container

```
┌─────────────────────────────────────┐
│  agri-plant-disease                 │
├─────────────────────────────────────┤
│  Base: python:3.12-slim             │
│  Port: 8004                         │
│  Memory: ~600MB (ML models)         │
│  CPU: 2 cores                       │
├─────────────────────────────────────┤
│  Features:                          │
│  • Image processing                 │
│  • Disease classification           │
│  • Treatment recommendations        │
└─────────────────────────────────────┘
```

### Demand-Supply Container

```
┌─────────────────────────────────────┐
│  agri-demand-supply                 │
├─────────────────────────────────────┤
│  Base: python:3.12-slim             │
│  Port: 8005                         │
│  Memory: ~400MB                     │
│  CPU: 1 core                        │
├─────────────────────────────────────┤
│  Features:                          │
│  • Market analysis                  │
│  • Price predictions                │
│  • Supply forecasting               │
└─────────────────────────────────────┘
```

## Network Configuration

```
┌──────────────────────────────────────────────────────────┐
│  Docker Network: agricultural-intelligence-network       │
│  Type: Bridge                                            │
│  Subnet: 172.18.0.0/16 (auto-assigned)                   │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  Container IPs (auto-assigned):                          │
│  • gateway:           172.18.0.2                         │
│  • terra-vitals:      172.18.0.3                         │
│  • climate:           172.18.0.4                         │
│  • yield-explainer:   172.18.0.5                         │
│  • plant-disease:     172.18.0.6                         │
│  • demand-supply:     172.18.0.7                         │
│                                                          │
│  DNS Resolution:                                         │
│  Containers can reach each other by name                 │
│  Example: http://yield-explainer:8003                    │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

## Port Mapping

```
Host Machine                Docker Container
─────────────              ─────────────────
localhost:9000    ───►     gateway:9000
localhost:8000    ───►     terra-vitals:8000
localhost:8001    ───►     climate:8001
localhost:8003    ───►     yield-explainer:8003
localhost:8004    ───►     plant-disease:8004
localhost:8005    ───►     demand-supply:8005
```

## Data Flow Example: Yield Prediction

```
1. Client Request
   ↓
   POST http://localhost:9000/yield/predict-and-explain
   {
     "region": "punjab",
     "crop": "wheat",
     "use_hardware": true
   }

2. Gateway Processing
   ↓
   • Fetches hardware sensor data (if use_hardware=true)
   • Transforms data format
   • Routes to yield-explainer service

3. Internal Service Call
   ↓
   POST http://yield-explainer:8003/predict-and-explain
   {
     "region": "punjab",
     "crop": "wheat",
     "soil_moisture": 38.0,
     "temperature": 24.0,
     ...
   }

4. Yield Explainer Processing
   ↓
   • Calculates yield prediction
   • Calls Groq AI for explanation
   • Formats response

5. Response Chain
   ↓
   yield-explainer → gateway → client

6. Client Receives
   ↓
   {
     "success": true,
     "prediction": {...},
     "explanation": "Your wheat crop is expected to..."
   }
```

## Resource Requirements

```
┌─────────────────────────────────────────────────────┐
│  Total System Requirements                          │
├─────────────────────────────────────────────────────┤
│  CPU:    4-8 cores recommended                      │
│  RAM:    8GB minimum, 16GB recommended              │
│  Disk:   10GB minimum, 20GB recommended             │
│  Network: Internet connection for external APIs     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  Per-Container Resource Usage                       │
├─────────────────────────────────────────────────────┤
│  Gateway:         ~500MB RAM, 1 CPU                 │
│  TerraVitals:     ~400MB RAM, 1 CPU                 │
│  Climate:         ~350MB RAM, 1 CPU                 │
│  Yield:           ~400MB RAM, 1 CPU                 │
│  Disease:         ~600MB RAM, 2 CPU                 │
│  Demand-Supply:   ~400MB RAM, 1 CPU                 │
├─────────────────────────────────────────────────────┤
│  Total:           ~2.6GB RAM, 7 CPU                 │
└─────────────────────────────────────────────────────┘
```

## Deployment Workflow

```
┌─────────────────┐
│  Developer      │
│  Workstation    │
└────────┬────────┘
         │
         │ 1. docker-compose up --build
         │
┌────────▼────────────────────────────────────────┐
│  Docker Engine                                  │
│                                                 │
│  2. Reads docker-compose.yml                    │
│  3. Builds images from Dockerfiles              │
│  4. Creates network                             │
│  5. Starts containers in dependency order       │
│  6. Performs health checks                      │
│                                                 │
└────────┬────────────────────────────────────────┘
         │
         │ 7. Services ready
         │
┌────────▼────────┐
│  Running System │
│  All services   │
│  accessible     │
└─────────────────┘
```

## Scaling Strategy

```
Current Setup (Single Instance):
┌─────────┐
│ Gateway │ ×1
└─────────┘
     │
┌────┴────┬────────┬────────┐
│         │        │        │
▼         ▼        ▼        ▼
Service1  Service2 Service3 ...

Scaled Setup (Multiple Instances):
┌─────────┐
│ Gateway │ ×3 (load balanced)
└─────────┘
     │
┌────┴────┬────────┬────────┐
│         │        │        │
▼         ▼        ▼        ▼
Service1  Service2 Service3 ...
  ×3        ×2       ×3

Command: docker-compose up --scale yield-explainer=3
```

---

This architecture provides:

- ✅ Microservices isolation
- ✅ Easy scaling
- ✅ Service discovery
- ✅ Health monitoring
- ✅ Centralized API access
- ✅ Production-ready deployment
