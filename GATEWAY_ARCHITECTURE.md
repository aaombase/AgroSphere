# Unified API Gateway - Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     CLIENT APPLICATIONS                          │
│  (Web Frontend, Mobile App, Third-party Integrations)           │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP/HTTPS
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                                                                   │
│              UNIFIED API GATEWAY (Port 9000)                     │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  • Request Routing                                       │   │
│  │  • Hardware Auto-fetch                                   │   │
│  │  • Response Aggregation                                  │   │
│  │  • Error Handling                                        │   │
│  │  • Health Monitoring                                     │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
└───────┬───────┬───────┬───────┬───────┬───────┬───────┬─────────┘
        │       │       │       │       │       │       │
        │       │       │       │       │       │       │
┌───────▼───┐ ┌─▼─────┐ ┌─▼───┐ ┌─▼───┐ ┌─▼───┐ ┌─▼───┐ ┌─▼─────┐
│TerraVitals│ │Climate│ │Yield│ │Plant│ │Price│ │Mandi│ │  RAG  │
│  (8000)   │ │(8001) │ │(8003│ │Dis. │ │Fore-│ │Intel│ │Service│
│           │ │       │ │)    │ │(8004│ │cast │ │     │ │       │
└─────┬─────┘ └───┬───┘ └──┬──┘ └──┬──┘ └──┬──┘ └──┬──┘ └───┬───┘
      │           │        │       │       │       │         │
      └───────────┴────────┴───────┴───────┴───────┴─────────┘
                             │
                             │
                    ┌────────▼────────┐
                    │  IoT Hardware   │
                    │  (ngrok tunnel) │
                    └─────────────────┘
```

## Request Flow

### 1. Simple Request (No Hardware)

```
Client
  │
  │ POST /market/price-forecast
  │ { "commodity": "Onion", "market": "Pune" }
  │
  ▼
Gateway
  │
  │ Process request
  │ Call price forecasting module
  │
  ▼
Response
  │ { "predictions": [...], "success": true }
  