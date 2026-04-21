# 🔌 Hardware Integration Guide

**Automatic IoT Sensor Data Integration with UI Fallback**

This guide explains how the AgroSphere backend automatically fetches real-time sensor data from your IoT hardware endpoint and provides UI fallback when hardware is unavailable.

---

## 📡 Hardware Endpoint

**Ngrok URL**: `https://mamie-prognosticable-chadwick.ngrok-free.dev/api/sensor-data`

**Node ID**: `agrosphere_edge_001`

**Location**: Pune, Maharashtra, India (18.5211°N, 73.8502°E)

### Hardware Data Structure

```json
{
  "node_id": "agrosphere_edge_001",
  "timestamp": "2026-02-27T19:58:46.377885",
  "status": "CRITICAL",
  "temperature_celsius": 28.32,
  "humidity_percent": 31.4,
  "soil_moisture_percent": 0.0,
  "ph": 6.72,
  "npk": {
    "nitrogen_mg_kg": 146.3,
    "phosphorus_mg_kg": 54.8,
    "potassium_mg_kg": 201.5
  },
  "location": {
    "latitude": 18.5211,
    "longitude": 73.8502,
    "address": "Pune, Maharashtra, India"
  },
  "market_warning": true
}
```

---

## 🎯 Integration Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React Native)                   │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Option 1: Auto-fetch from Hardware (Recommended)   │   │
│  │  - No manual input needed                           │   │
│  │  - Real-time sensor data                            │   │
│  └──────────────────────────────────────────────────────┘   │
│                            OR                                 │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Option 2: Manual Input (Fallback)                  │   │
│  │  - User enters sensor values via UI                 │   │
│  │  - Used when hardware unavailable                   │   │
│  └──────────────────────────────────────────────────────┘   │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│              Node.js Backend (Port 5000)                     │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         IoT Integration Service                      │   │
│  │  - Auto-fetches from hardware endpoint              │   │
│  │  - 10-second cache for performance                  │   │
│  │  - Graceful fallback to manual input                │   │
│  └──────────────────────────────────────────────────────┘   │
│                            │                                  │
│                            ▼                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Tries Hardware First                               │   │
│  │  GET https://mamie-prognosticable-chadwick...       │   │
│  └──────────────────────────────────────────────────────┘   │
│                            │                                  │
│              ┌─────────────┴─────────────┐                   │
│              ▼                           ▼                    │
│     ┌────────────────┐         ┌────────────────┐           │
│     │  Hardware OK   │         │ Hardware Down  │           │
│     │  Use real data │         │ Use manual     │           │
│     └────────────────┘         └────────────────┘           │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│              AI Microservices (Python FastAPI)               │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Price        │  │ Climate      │  │ Prescriptive │      │
│  │ Forecasting  │  │ Resilience   │  │ Engine       │      │
│  │ (Port 8000)  │  │ (Port 8001)  │  │ (Port 8002)  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 API Endpoints

All endpoints automatically use hardware data when available, with UI fallback.

### 1. Hardware Status Check

**Endpoint**: `GET /api/iot-integration/hardware/status`

**Description**: Check if hardware is online and get latest data info

**Response**:

```json
{
  "success": true,
  "hardware": {
    "available": true,
    "endpoint": "https://mamie-prognosticable-chadwick.ngrok-free.dev",
    "node_id": "agrosphere_edge_001",
    "status": "CRITICAL",
    "latest_data_age": 5234,
    "last_update": "2026-02-27T19:58:46.377885",
    "location": {
      "latitude": 18.5211,
      "longitude": 73.8502,
      "address": "Pune, Maharashtra, India"
    },
    "market_warning": true
  }
}
```

---

### 2. Get Latest Sensor Data

**Endpoint**: `GET /api/iot-integration/sensor-data/latest`

**Description**: Get latest sensor data from hardware

**Response**:

```json
{
  "success": true,
  "source": "hardware",
  "data": {
    "node_id": "agrosphere_edge_001",
    "temperature_celsius": 28.32,
    "humidity_percent": 31.4,
    "soil_moisture_percent": 0.0,
    "ph": 6.72,
    "npk": {
      "nitrogen_mg_kg": 146.3,
      "phosphorus_mg_kg": 54.8,
      "potassium_mg_kg": 201.5
    },
    "location": {
      "latitude": 18.5211,
      "longitude": 73.8502,
      "address": "Pune, Maharashtra, India"
    },
    "timestamp": "2026-02-27T19:58:46.377885"
  }
}
```

---

### 3. Climate Resilience Analysis

**Endpoint**: `POST /api/iot-integration/analysis/climate-resilience`

**Auto-uses**: Hardware sensor data (NPK, temperature, humidity, pH, moisture, location)

**Request** (all fields optional - uses hardware data):

```json
{
  "crop": "Wheat",
  "region": "maharashtra",
  "season": "rabi",
  "areaHectares": 2.0,
  "irrigationAvailable": true,
  "manualInput": null
}
```

**Manual Fallback** (when hardware unavailable):

```json
{
  "crop": "Wheat",
  "region": "maharashtra",
  "season": "rabi",
  "areaHectares": 2.0,
  "irrigationAvailable": true,
  "manualInput": {
    "temperature_celsius": 28.0,
    "humidity_percent": 65.0,
    "soil_moisture_percent": 35.0,
    "ph": 6.5,
    "npk": {
      "nitrogen_mg_kg": 75.0,
      "phosphorus_mg_kg": 38.0,
      "potassium_mg_kg": 55.0
    },
    "location": {
      "latitude": 18.5211,
      "longitude": 73.8502
    }
  }
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "total_score": 72.5,
    "risk_category": "Resilient",
    "confidence": 85.3,
    "components": {
      "soil_buffer": {
        "score": 78.5,
        "status": "Good"
      },
      "climate_exposure": {
        "score": 65.0,
        "status": "Moderate"
      },
      "adaptive_capacity": {
        "score": 72.0,
        "status": "Good"
      }
    },
    "recommendations": [
      "✅ Farm shows good climate resilience",
      "Monitor weather forecasts daily"
    ],
    "data_source": "hardware",
    "sensor_timestamp": "2026-02-27T19:58:46.377885"
  }
}
```

---

### 4. Yield Prediction

**Endpoint**: `POST /api/iot-integration/analysis/yield-prediction`

**Auto-uses**: Hardware sensor data (NPK, temperature, humidity, pH, moisture)

**Request**:

```json
{
  "crop": "wheat",
  "district": "pune",
  "season": "rabi",
  "area": 2.0,
  "manualInput": null
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "predicted_yield": 4.2,
    "confidence": 85.0,
    "base_yield": 4.5,
    "adjusted_yield": 4.2,
    "data_source": "hardware",
    "sensor_timestamp": "2026-02-27T19:58:46.377885"
  }
}
```

---

### 5. Price Forecast

**Endpoint**: `POST /api/iot-integration/intelligence/price-forecast`

**Auto-uses**: Hardware location for context

**Request**:

```json
{
  "mandi": "Pune",
  "commodity": "Onion",
  "modelType": "baseline",
  "manualInput": null
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "predictions": [
      {
        "date": "2026-02-28",
        "predicted_price": 2850.5
      }
    ],
    "summary": {
      "trend": "up",
      "price_change_percent": 9.48
    },
    "data_source": "hardware",
    "location": {
      "latitude": 18.5211,
      "longitude": 73.8502,
      "address": "Pune, Maharashtra, India"
    }
  }
}
```

---

### 6. Selling Decision

**Endpoint**: `POST /api/iot-integration/intelligence/selling-decision`

**Auto-uses**: Hardware location for context

**Request**:

```json
{
  "mandi": "Pune",
  "commodity": "Onion",
  "storageCost": 100,
  "thresholdPercent": 5.0,
  "manualInput": null
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "decision": {
      "action": "HOLD",
      "recommendation": "HOLD",
      "confidence": 85.0,
      "expected_gain": 349.5,
      "reasoning": ["Forecasted peak price exceeds current price by 9.48%"]
    },
    "data_source": "hardware",
    "location": {
      "latitude": 18.5211,
      "longitude": 73.8502
    }
  }
}
```

---

### 7. Nearby Mandis

**Endpoint**: `POST /api/iot-integration/intelligence/nearby-mandis`

**Auto-uses**: Hardware location (latitude, longitude)

**Request**:

```json
{
  "commodity": "Onion",
  "radiusKm": 150,
  "limit": 5,
  "manualInput": null
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "total_found": 5,
    "mandis": [
      {
        "mandi": "Pune",
        "distance_km": 0.5,
        "current_price": 2850.5,
        "forecast_trend": "UP",
        "forecast_change_percent": 9.48
      }
    ],
    "data_source": "hardware",
    "search_location": {
      "latitude": 18.5211,
      "longitude": 73.8502,
      "address": "Pune, Maharashtra, India"
    }
  }
}
```

---

### 8. Prescriptive Recommendation

**Endpoint**: `POST /api/iot-integration/intelligence/prescriptive`

**Auto-uses**: Hardware sensor data (NPK, pH, temperature)

**Request**:

```json
{
  "state": "Maharashtra",
  "district": "Pune",
  "areaHectares": 2.0,
  "costPerHectare": 15000,
  "plantingMonth": 11,
  "cropOptions": ["Wheat", "Gram", "Maize"],
  "language": "en",
  "manualInput": null
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "recommendation": {
      "crop": "Wheat",
      "variety": "HD-2967",
      "planting_date": "2026-11-15",
      "expected_yield": 4.2,
      "expected_price": 2500.0,
      "expected_profit": 105000.0,
      "roi_percent": 350.0
    },
    "explanation": {
      "summary": "Wheat is recommended for maximum profit",
      "reasoning": [
        "Optimal soil NPK levels for wheat",
        "Good temperature conditions",
        "High market price forecast"
      ]
    },
    "alternatives": [
      {
        "crop": "Gram",
        "expected_profit": 85000.0
      }
    ],
    "data_source": "hardware",
    "sensor_timestamp": "2026-02-27T19:58:46.377885"
  }
}
```

---

### 9. Comprehensive Analysis

**Endpoint**: `POST /api/iot-integration/analysis/comprehensive`

**Auto-uses**: Hardware sensor data for all services

**Request**:

```json
{
  "crop": "wheat",
  "region": "maharashtra",
  "season": "rabi",
  "area": 2.0,
  "manualInput": null
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "data_source": "hardware",
    "sensor_data": {
      "temperature_celsius": 28.32,
      "humidity_percent": 31.4,
      "soil_moisture_percent": 0.0,
      "ph": 6.72,
      "npk": {
        "nitrogen_mg_kg": 146.3,
        "phosphorus_mg_kg": 54.8,
        "potassium_mg_kg": 201.5
      }
    },
    "timestamp": "2026-02-27T19:58:46.377885",
    "analyses": {
      "terra_vitals": { ... },
      "climate_resilience": { ... },
      "yield_prediction": { ... }
    },
    "summary": {
      "overall_status": "good",
      "critical_issues": [],
      "recommendations": [
        "Maintain current practices",
        "Monitor soil moisture"
      ],
      "estimated_costs": 5000,
      "data_quality": "high"
    }
  }
}
```

---

## 🔄 How It Works

### Automatic Hardware Integration

1. **Frontend makes API call** (no manual input needed)
2. **Backend checks hardware endpoint** (10-second cache)
3. **If hardware available**: Uses real-time sensor data
4. **If hardware unavailable**: Requests manual input from UI
5. **Data flows to AI services** with proper formatting
6. **Response includes data source** (`hardware` or `manual`)

### Caching Strategy

- Hardware data cached for **10 seconds**
- Reduces API calls to ngrok endpoint
- Improves response time
- Fresh data every 10 seconds

### Error Handling

```javascript
// Hardware unavailable - graceful fallback
{
  "success": false,
  "message": "No sensor data available. Please provide manual input or check IoT hardware connection.",
  "requiresManualInput": true
}
```

---

## 🎨 Frontend Integration Examples

### React Native - Auto-fetch (Recommended)

```javascript
// No manual input needed - automatically uses hardware
const getClimateResilience = async () => {
  try {
    const response = await fetch(
      "http://localhost:5000/api/iot-integration/analysis/climate-resilience",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop: "Wheat",
          region: "maharashtra",
          season: "rabi",
          areaHectares: 2.0,
          irrigationAvailable: true,
          // No manualInput - uses hardware automatically
        }),
      },
    );

    const result = await response.json();

    if (result.success) {
      console.log("Data source:", result.data.data_source); // "hardware"
      console.log("Resilience score:", result.data.total_score);
    }
  } catch (error) {
    console.error("Error:", error);
  }
};
```

### React Native - Manual Fallback

```javascript
// When hardware is down, provide manual input
const getClimateResilienceManual = async (manualSensorData) => {
  try {
    const response = await fetch(
      "http://localhost:5000/api/iot-integration/analysis/climate-resilience",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop: "Wheat",
          region: "maharashtra",
          season: "rabi",
          areaHectares: 2.0,
          irrigationAvailable: true,
          manualInput: {
            temperature_celsius: 28.0,
            humidity_percent: 65.0,
            soil_moisture_percent: 35.0,
            ph: 6.5,
            npk: {
              nitrogen_mg_kg: 75.0,
              phosphorus_mg_kg: 38.0,
              potassium_mg_kg: 55.0,
            },
            location: {
              latitude: 18.5211,
              longitude: 73.8502,
            },
          },
        }),
      },
    );

    const result = await response.json();

    if (result.success) {
      console.log("Data source:", result.data.data_source); // "manual"
      console.log("Resilience score:", result.data.total_score);
    }
  } catch (error) {
    console.error("Error:", error);
  }
};
```

### React Native - Check Hardware Status First

```javascript
const checkHardwareAndAnalyze = async () => {
  // 1. Check if hardware is available
  const statusResponse = await fetch(
    "http://localhost:5000/api/iot-integration/hardware/status",
  );
  const status = await statusResponse.json();

  if (status.hardware.available) {
    // Hardware is online - use auto-fetch
    console.log("✅ Hardware online - using real-time data");
    await getClimateResilience();
  } else {
    // Hardware is offline - show manual input form
    console.log("⚠️ Hardware offline - requesting manual input");
    showManualInputForm();
  }
};
```

---

## 🛠️ Configuration

### Environment Variables

Update `backend/.env`:

```env
# IoT Hardware Integration (Ngrok Endpoint)
IOT_BACKEND_URL=https://mamie-prognosticable-chadwick.ngrok-free.dev

# Microservices URLs
AI_SERVICE_URL=http://localhost:8000
CLIMATE_SERVICE_URL=http://localhost:8001
YIELD_SERVICE_URL=http://localhost:8002
PRESCRIPTIVE_SERVICE_URL=http://localhost:8002
```

### Update Ngrok URL

When ngrok URL changes:

1. Update `IOT_BACKEND_URL` in `backend/.env`
2. Restart backend server
3. No code changes needed

---

## 📊 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    User Opens App                            │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  Frontend: Check Hardware Status                            │
│  GET /api/iot-integration/hardware/status                   │
└───────────────────────┬─────────────────────────────────────┘
                        │
          ┌─────────────┴─────────────┐
          ▼                           ▼
┌──────────────────┐         ┌──────────────────┐
│ Hardware Online  │         │ Hardware Offline │
│ Show: "Auto"     │         │ Show: "Manual"   │
└────────┬─────────┘         └────────┬─────────┘
         │                            │
         ▼                            ▼
┌──────────────────┐         ┌──────────────────┐
│ User clicks      │         │ User fills form  │
│ "Analyze"        │         │ with sensor data │
└────────┬─────────┘         └────────┬─────────┘
         │                            │
         │                            │
         └────────────┬───────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  Backend: IoT Integration Service                           │
│  - Tries hardware endpoint first                            │
│  - Falls back to manual input if needed                     │
│  - Formats data for AI services                             │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  AI Services Process Data                                    │
│  - Climate Resilience                                        │
│  - Yield Prediction                                          │
│  - Price Forecast                                            │
│  - Prescriptive Recommendation                               │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│  Response to Frontend                                        │
│  - Analysis results                                          │
│  - Data source indicator (hardware/manual)                  │
│  - Recommendations                                           │
└─────────────────────────────────────────────────────────────┘
```

---

## ✅ Benefits

1. **Zero Manual Input** - When hardware is online, no user input needed
2. **Real-time Data** - Fresh sensor readings every 10 seconds
3. **Automatic Location** - GPS coordinates from hardware
4. **Graceful Fallback** - Manual input when hardware unavailable
5. **Transparent Source** - Response indicates data source
6. **Performance** - 10-second cache reduces API calls
7. **Reliability** - Works even when hardware is offline

---

## 🧪 Testing

### Test Hardware Endpoint

```bash
# Check if hardware is responding
curl -H "ngrok-skip-browser-warning: true" \
  https://mamie-prognosticable-chadwick.ngrok-free.dev/api/sensor-data
```

### Test Backend Integration

```bash
# Check hardware status
curl http://localhost:5000/api/iot-integration/hardware/status

# Get latest sensor data
curl http://localhost:5000/api/iot-integration/sensor-data/latest

# Test climate resilience (auto-fetch)
curl -X POST http://localhost:5000/api/iot-integration/analysis/climate-resilience \
  -H "Content-Type: application/json" \
  -d '{
    "crop": "Wheat",
    "region": "maharashtra",
    "season": "rabi",
    "areaHectares": 2.0
  }'
```

---

## 🚨 Troubleshooting

### Hardware Not Responding

**Symptom**: `hardware.available: false`

**Solutions**:

1. Check ngrok URL is correct in `.env`
2. Verify hardware device is powered on
3. Check internet connectivity
4. Use manual input as fallback

### Stale Data

**Symptom**: Old timestamp in response

**Solutions**:

1. Cache is 10 seconds - wait for refresh
2. Hardware may not be updating
3. Check hardware logs

### Location Missing

**Symptom**: `location: null` in response

**Solutions**:

1. Hardware GPS may not be initialized
2. Provide manual location in fallback
3. Use default Pune coordinates

---

## 📝 Summary

The hardware integration is **fully automatic** with **graceful fallback**:

✅ **Auto-fetch from hardware** when available  
✅ **10-second cache** for performance  
✅ **Manual input fallback** when hardware offline  
✅ **All AI services integrated** (8 endpoints)  
✅ **Location-aware** for market intelligence  
✅ **Transparent data source** in responses  
✅ **Production-ready** with error handling

**No code changes needed** - just update ngrok URL in `.env` when it changes!

---

**Version**: 1.0.0  
**Last Updated**: February 27, 2026  
**Status**: ✅ Production Ready
