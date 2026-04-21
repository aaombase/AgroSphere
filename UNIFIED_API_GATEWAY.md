# 🌾 Unified Agricultural Intelligence API Gateway

## Overview

A centralized FastAPI gateway providing unified access to all agricultural AI microservices. This single API eliminates the need to manage multiple service endpoints and provides a consistent interface for all agricultural intelligence features.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  Unified API Gateway                         │
│                   (Port 9000)                                │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ TerraVitals  │    │   Climate    │    │    Yield     │
│   (8000)     │    │ Resilience   │    │  Explainer   │
│              │    │   (8001)     │    │   (8003)     │
└──────────────┘    └──────────────┘    └──────────────┘
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│    Plant     │    │   Demand/    │    │     NDVI     │
│   Disease    │    │   Supply     │    │  Collection  │
│   (8004)     │    │   (8005)     │    │              │
└──────────────┘    └──────────────┘    └──────────────┘
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│     RAG      │    │    Mandi     │    │    Price     │
│   Service    │    │ Intelligence │    │  Forecast    │
│              │    │              │    │              │
└──────────────┘    └──────────────┘    └──────────────┘
                            │
                            ▼
                    ┌──────────────┐
                    │   Hardware   │
                    │   Endpoint   │
                    │   (ngrok)    │
                    └──────────────┘
```

## Features

✅ **Single Entry Point** - One API for all services
✅ **Auto Hardware Integration** - Automatically fetches IoT sensor data
✅ **Unified Response Format** - Consistent API responses
✅ **Comprehensive Health Checks** - Monitor all services
✅ **Smart Fallback** - Manual input when hardware unavailable
✅ **Multi-language Support** - English, Hindi, Marathi
✅ **Interactive Documentation** - Auto-generated API docs
✅ **CORS Enabled** - Ready for web/mobile integration

## Installation

### 1. Install Dependencies

```bash
pip install -r unified_gateway_requirements.txt
```

### 2. Configure Environment

Create or update `.env` file:

```env
# Service URLs (optional, defaults to localhost)
TERRA_VITALS_URL=http://localhost:8000
CLIMATE_RESILIENCE_URL=http://localhost:8001
YIELD_EXPLAINER_URL=http://localhost:8003
PLANT_DISEASE_URL=http://localhost:8004
DEMAND_SUPPLY_URL=http://localhost:8005

# Hardware endpoint
HARDWARE_ENDPOINT=https://mamie-prognosticable-chadwick.ngrok-free.dev/api/sensor-data

# API Keys (for services)
GROQ_API_KEY=your_groq_api_key
OPENWHEATHER_API_KEY=your_weather_api_key
QDRANT_URL=your_qdrant_url
QDRANT_API_KEY=your_qdrant_key
```

### 3. Start the Gateway

```bash
python unified_api_gateway.py
```

The gateway will start on **http://localhost:9000**

## API Endpoints

### Root & Health

#### `GET /`

Get API information and available endpoints

#### `GET /health`

Comprehensive health check for all services

**Response:**

```json
{
  "status": "healthy",
  "version": "1.0.0",
  "timestamp": "2026-02-27T20:00:00",
  "services": {
    "terra_vitals": "healthy",
    "climate_resilience": "healthy",
    "yield_explainer": "healthy"
  },
  "hardware_status": "available"
}
```

### Hardware Endpoints

#### `GET /hardware/latest`

Get latest sensor data from IoT hardware

#### `GET /hardware/status`

Check hardware availability

### TerraVitals Endpoints

#### `POST /terra-vitals/analyze`

Comprehensive farm health analysis

**Request:**

```json
{
  "crop_type": "wheat",
  "field_size_acres": 2.5,
  "use_hardware": true,
  "sensor_data": {
    "temperature_celsius": 24.0,
    "humidity_percent": 60.0,
    "soil_moisture_percent": 38.0,
    "ph": 6.5,
    "nitrogen_mg_kg": 75.0,
    "phosphorus_mg_kg": 38.0,
    "potassium_mg_kg": 55.0
  }
}
```

**Features:**

- Auto-fetches hardware data if `use_hardware: true`
- Falls back to manual `sensor_data` if hardware unavailable
- Provides NPK analysis, pH optimization, fertilizer recommendations
- Calculates cost estimates and ROI

### Climate Resilience Endpoints

#### `POST /climate/resilience`

Calculate climate resilience score

**Request:**

```json
{
  "crop_type": "rice",
  "region": "maharashtra",
  "field_size_acres": 1.5,
  "use_hardware": true
}
```

**Response includes:**

- Overall resilience score (0-100)
- Component scores (exposure, sensitivity, adaptive capacity)
- Risk assessment
- Recommendations

### Yield Prediction Endpoints

#### `POST /yield/predict-and-explain`

Get yield prediction with farmer-friendly explanation

**Request:**

```json
{
  "region": "punjab",
  "crop": "wheat",
  "language": "en",
  "use_hardware": true
}
```

**Supported languages:** `en` (English), `hi` (Hindi), `mr` (Marathi)

**Response:**

```json
{
  "success": true,
  "prediction": {
    "expected_yield_tph": 4.8,
    "baseline_yield": 4.5,
    "health_index": 0.8,
    "confidence_score": 1.0
  },
  "explanation": "Farmer-friendly explanation...",
  "language": "en"
}
```

### Plant Disease Detection

#### `POST /disease/detect`

Detect plant disease from uploaded image

**Request:** Multipart form data with image file

**Response:**

```json
{
  "disease": "Tomato Late Blight",
  "confidence": 0.95,
  "recommendations": ["..."]
}
```

### Market Intelligence Endpoints

#### `POST /market/price-forecast`

Get price forecast for commodity

**Request:**

```json
{
  "commodity": "Onion",
  "market": "Pune",
  "days": 90
}
```

#### `POST /market/selling-decision`

Get optimal selling decision

**Request:**

```json
{
  "commodity": "Wheat",
  "market": "Mumbai",
  "current_price": 2500.0,
  "quantity_kg": 1000.0
}
```

**Response includes:**

- Recommendation (sell now / hold / stagger)
- Expected profit/loss
- Optimal timing
- Risk assessment

#### `POST /market/nearby-mandis`

Find nearby mandis with price comparison

**Request:**

```json
{
  "latitude": 18.5204,
  "longitude": 73.8567,
  "commodity": "Onion",
  "radius_km": 50
}
```

**Auto-uses hardware location if available**

#### `POST /market/demand-supply`

Predict demand-supply dynamics

**Request:**

```json
{
  "crop": "wheat",
  "mandi": "Pune",
  "horizon_months": 3
}
```

### Intelligence Endpoints

#### `POST /intelligence/ndvi-collect`

Collect NDVI satellite data

**Request:**

```json
{
  "latitude": 18.5204,
  "longitude": 73.8567,
  "commodity": "Onion",
  "market": "Pune",
  "start_date": "2025-01-01",
  "end_date": "2025-12-31",
  "area_km": 10.0,
  "interval_days": 7
}
```

#### `POST /intelligence/rag-query`

Query agricultural knowledge base

**Request:**

```json
{
  "query": "How to control aphids in wheat?",
  "top_k": 5,
  "language": "en"
}
```

### Comprehensive Analysis

#### `POST /comprehensive/analyze`

Run comprehensive analysis across all services

**Request:**

```json
{
  "crop_type": "wheat",
  "region": "punjab",
  "field_size_acres": 2.0,
  "use_hardware": true,
  "language": "en"
}
```

**Response includes:**

- Hardware data (if available)
- TerraVitals analysis
- Climate resilience score
- Yield prediction with explanation
- All in one unified response

## Testing

### Manual Testing

Visit the interactive API documentation:

- **Swagger UI:** http://localhost:9000/docs
- **ReDoc:** http://localhost:9000/redoc

## Service Dependencies

The gateway requires the following services to be running:

1. **TerraVitals Engine** (Port 8000)

   ```bash
   cd terra-vitals-engine
   python main.py
   ```

2. **Climate Resilience** (Port 8001)

   ```bash
   cd climate-resilience-service
   python -m app.main
   ```

3. **Yield Explainer** (Port 8003)

   ```bash
   cd yield-engine
   .\venv_yield_explainer\Scripts\python.exe yield_explainer_service.py
   ```

4. **Plant Disease** (Port 8004) - Optional
5. **Demand-Supply** (Port 8005) - Optional

**Note:** Services that are unavailable will be marked as such in health checks, but the gateway will continue to function for available services.

## Hardware Integration

The gateway automatically integrates with IoT hardware:

- **Endpoint:** Configured via `HARDWARE_ENDPOINT` in `.env`
- **Auto-fetch:** When `use_hardware: true` in requests
- **Fallback:** Manual sensor data when hardware unavailable
- **Cache:** 10-second cache to reduce hardware calls

## Error Handling

The gateway provides consistent error responses:

```json
{
  "detail": "Error message",
  "status_code": 503
}
```

**Common status codes:**

- `200` - Success
- `400` - Bad request (missing/invalid data)
- `503` - Service unavailable
- `500` - Internal server error

## Benefits

### For Developers

- Single API to integrate instead of 10+ services
- Consistent request/response format
- Auto-generated documentation
- Easy testing and debugging

### For Frontend/Mobile

- One base URL for all features
- Simplified authentication (future)
- Reduced network calls
- Better error handling

### For DevOps

- Single service to monitor
- Centralized logging
- Easy scaling
- Health check aggregation

## Future Enhancements

- [ ] Authentication & Authorization
- [ ] Rate limiting
- [ ] Request caching
- [ ] WebSocket support for real-time updates
- [ ] Service discovery
- [ ] Load balancing
- [ ] API versioning
- [ ] Metrics & monitoring
- [ ] Request/response logging

## Troubleshooting

### Gateway won't start

- Check if port 9000 is available
- Verify Python dependencies installed
- Check `.env` file configuration

### Service unavailable errors

- Ensure individual services are running
- Check service URLs in `.env`
- Verify network connectivity

### Hardware data not fetching

- Check `HARDWARE_ENDPOINT` in `.env`
- Verify ngrok tunnel is active
- Test hardware endpoint directly

## Support

For issues or questions:

- Check API documentation: http://localhost:9000/docs
- Review service logs
- Test individual services first

---

**Version:** 1.0.0  
**Date:** February 27, 2026  
**Author:** Karan Salvi
