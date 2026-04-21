# 🔴 IoT Integration Service - Complete Guide

## Overview

The IoT Integration Service automatically uses real-time sensor data from Raspberry Pi hardware as input for all agricultural analysis services. It provides intelligent fallback to manual input when hardware is unavailable.

---

## 🎯 Key Features

✅ **Automatic Hardware Data Fetching** - Pulls latest sensor data from IoT backend  
✅ **Intelligent Fallback** - Uses manual input when hardware unavailable  
✅ **Unified API** - Single endpoint for all services  
✅ **Data Caching** - 10-second cache to reduce API calls  
✅ **Comprehensive Analysis** - Combines TerraVitals, Climate Resilience, and Yield Prediction  
✅ **Hardware Status Monitoring** - Check if IoT hardware is online

---

## 🌐 API Endpoints

### Base URL

```
http://localhost:5000/api/iot-integration
```

### 1. Get Latest Sensor Data

**Endpoint:** `GET /api/iot-integration/sensor-data/latest`

**Description:** Fetch latest sensor data from IoT hardware

**Response:**

```json
{
  "success": true,
  "source": "hardware",
  "data": {
    "timestamp": "2026-02-27T18:09:36.690352",
    "node_id": "agrosphere_edge_001",
    "temperature_celsius": 30.98,
    "humidity_percent": 27.2,
    "soil_moisture_percent": 0.0,
    "npk": {
      "nitrogen_mg_kg": 145.6,
      "phosphorus_mg_kg": 55.1,
      "potassium_mg_kg": 198.9
    },
    "ph": 6.6,
    "location": {
      "latitude": 18.5211,
      "longitude": 73.8502,
      "address": "Pune, Maharashtra, India"
    },
    "status": "CRITICAL"
  }
}
```

---

### 2. TerraVitals Analysis (Auto Hardware Data)

**Endpoint:** `POST /api/iot-integration/analysis/terra-vitals`

**Description:** Get AI-powered farm health analysis. Automatically uses hardware data if available.

**Request Body (Hardware Available):**

```json
{
  "cropType": "wheat",
  "fieldSizeAcres": 2.5
}
```

**Request Body (Manual Input):**

```json
{
  "manualInput": {
    "temperature_celsius": 31.8,
    "humidity_percent": 25.2,
    "soil_moisture_percent": 0.0,
    "npk": {
      "nitrogen_mg_kg": 143.8,
      "phosphorus_mg_kg": 55.3,
      "potassium_mg_kg": 196.6
    },
    "ph": 6.73
  },
  "cropType": "wheat",
  "fieldSizeAcres": 2.5
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "integrated_health_score": 76,
    "limiting_factor": "CRITICAL_MOISTURE_DEFICIT",
    "estimated_fix_cost_total": 3827.28,
    "prescription": {
      "urea_kg": 67.39,
      "dap_kg": 117.5,
      "mop_kg": 0
    },
    "farmer_friendly_remedy": "Irrigate immediately to restore nutrient transport",
    "priority_actions": [
      "Irrigate field immediately",
      "Apply 67.4 kg urea after irrigation",
      "Monitor soil moisture daily"
    ],
    "data_source": "hardware",
    "sensor_timestamp": "2026-02-27T18:09:36.690352"
  }
}
```

---

### 3. Climate Resilience Analysis (Auto Hardware Data)

**Endpoint:** `POST /api/iot-integration/analysis/climate-resilience`

**Description:** Calculate climate resilience score. Automatically uses hardware data if available.

**Request Body (Hardware Available):**

```json
{
  "crop": "wheat",
  "region": "maharashtra",
  "season": "rabi",
  "areaHectares": 1.0,
  "irrigationAvailable": true
}
```

**Request Body (Manual Input):**

```json
{
  "manualInput": {
    "temperature_celsius": 31.8,
    "humidity_percent": 25.2,
    "soil_moisture_percent": 0.0,
    "npk": {
      "nitrogen_mg_kg": 143.8,
      "phosphorus_mg_kg": 55.3,
      "potassium_mg_kg": 196.6
    },
    "ph": 6.73
  },
  "crop": "wheat",
  "region": "maharashtra",
  "season": "rabi",
  "areaHectares": 1.0,
  "irrigationAvailable": true
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "total_score": 68,
    "risk_category": "moderate",
    "components": {
      "soil_buffer": 45,
      "climate_exposure": 72,
      "adaptive_capacity": 80
    },
    "recommendations": [
      "Improve soil moisture management",
      "Consider drought-resistant varieties"
    ],
    "data_source": "hardware",
    "sensor_timestamp": "2026-02-27T18:09:36.690352"
  }
}
```

---

### 4. Yield Prediction (Auto Hardware Data)

**Endpoint:** `POST /api/iot-integration/analysis/yield-prediction`

**Description:** Predict crop yield. Automatically uses hardware data if available.

**Request Body (Hardware Available):**

```json
{
  "crop": "wheat",
  "district": "pune",
  "season": "rabi",
  "area": 1.0
}
```

**Request Body (Manual Input):**

```json
{
  "manualInput": {
    "temperature_celsius": 31.8,
    "humidity_percent": 25.2,
    "soil_moisture_percent": 0.0,
    "npk": {
      "nitrogen_mg_kg": 143.8,
      "phosphorus_mg_kg": 55.3,
      "potassium_mg_kg": 196.6
    },
    "ph": 6.73
  },
  "crop": "wheat",
  "district": "pune",
  "season": "rabi",
  "area": 1.0
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "predicted_yield": 3.42,
    "unit": "tons/hectare",
    "confidence": 0.85,
    "factors": {
      "soil_health_impact": -24,
      "moisture_impact": -30,
      "npk_impact": -4
    },
    "data_source": "hardware",
    "sensor_timestamp": "2026-02-27T18:09:36.690352"
  }
}
```

---

### 5. Comprehensive Analysis (All Services)

**Endpoint:** `POST /api/iot-integration/analysis/comprehensive`

**Description:** Get analysis from all services in one call. Automatically uses hardware data if available.

**Request Body (Hardware Available):**

```json
{
  "crop": "wheat",
  "region": "maharashtra",
  "season": "rabi",
  "area": 1.0
}
```

**Request Body (Manual Input):**

```json
{
  "manualInput": {
    "temperature_celsius": 31.8,
    "humidity_percent": 25.2,
    "soil_moisture_percent": 0.0,
    "npk": {
      "nitrogen_mg_kg": 143.8,
      "phosphorus_mg_kg": 55.3,
      "potassium_mg_kg": 196.6
    },
    "ph": 6.73
  },
  "crop": "wheat",
  "region": "maharashtra",
  "season": "rabi",
  "area": 1.0
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "data_source": "hardware",
    "sensor_data": {
      /* full sensor data */
    },
    "timestamp": "2026-02-27T18:09:36.690352",
    "analyses": {
      "terra_vitals": {
        "integrated_health_score": 76,
        "limiting_factor": "CRITICAL_MOISTURE_DEFICIT",
        "estimated_fix_cost_total": 3827.28,
        "farmer_friendly_remedy": "Irrigate immediately"
      },
      "climate_resilience": {
        "total_score": 68,
        "risk_category": "moderate"
      },
      "yield_prediction": {
        "predicted_yield": 3.42,
        "confidence": 0.85
      }
    },
    "summary": {
      "overall_status": "warning",
      "health_score": 76,
      "resilience_score": 68,
      "predicted_yield": 3.42,
      "critical_issues": [
        "Poor soil health detected",
        "Low climate resilience"
      ],
      "recommendations": [
        "Irrigate field immediately",
        "Apply 67.4 kg urea after irrigation",
        "Improve soil moisture management"
      ],
      "estimated_costs": 3827.28,
      "data_quality": "high"
    }
  }
}
```

---

### 6. Check Hardware Status

**Endpoint:** `GET /api/iot-integration/hardware/status`

**Description:** Check if IoT hardware is online and get status information

**Response:**

```json
{
  "success": true,
  "hardware": {
    "available": true,
    "health": {
      "status": "healthy",
      "service": "AgroSphere IoT Receiver",
      "data_received": 1523
    },
    "latest_data_age": 3500,
    "last_update": "2026-02-27T18:09:36.690352"
  }
}
```

---

## 🔧 Configuration

### Environment Variables

Add to `backend/.env`:

```bash
# IoT Backend URL (ngrok URL)
IOT_BACKEND_URL=https://your-ngrok-url.ngrok-free.dev

# TerraVitals Engine URL
TERRAVITALS_URL=http://localhost:8000

# Climate Resilience Service URL
CLIMATE_SERVICE_URL=http://localhost:8001

# Yield Prediction Service URL
YIELD_SERVICE_URL=http://localhost:8002
```

### Update Main App

Add to `backend/src/app.js` or `backend/server.js`:

```javascript
const iotIntegrationRoutes = require("./src/routes/iotIntegrationRoutes");

// Add route
app.use("/api/iot-integration", iotIntegrationRoutes);
```

---

## 📱 Frontend Integration Examples

### React Native (Mobile App)

```typescript
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api/iot-integration';

// 1. Check if hardware is available
const checkHardware = async () => {
  const response = await axios.get(`${API_BASE}/hardware/status`);
  return response.data.hardware.available;
};

// 2. Get TerraVitals analysis (auto-uses hardware data)
const getTerraVitalsAnalysis = async (cropType, fieldSize) => {
  const response = await axios.post(`${API_BASE}/analysis/terra-vitals`, {
    cropType,
    fieldSizeAcres: fieldSize
  });
  return response.data.data;
};

// 3. Get TerraVitals with manual input (if hardware unavailable)
const getTerraVitalsWithManualInput = async (manualData, cropType, fieldSize) => {
  const response = await axios.post(`${API_BASE}/analysis/terra-vitals`, {
    manualInput: manualData,
    cropType,
    fieldSizeAcres: fieldSize
  });
  return response.data.data;
};

// 4. Get comprehensive analysis
const getComprehensiveAnalysis = async (crop, region, season, area) => {
  const response = await axios.post(`${API_BASE}/analysis/comprehensive`, {
    crop,
    region,
    season,
    area
  });
  return response.data.data;
};

// Usage in component
const FarmAnalysisScreen = () => {
  const [hardwareAvailable, setHardwareAvailable] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);

  useEffect(() => {
    checkHardware().then(setHardwareAvailable);
  }, []);

  const handleAnalyze = async () => {
    if (hardwareAvailable) {
      // Use hardware data automatically
      const analysis = await getTerraVitalsAnalysis('wheat', 2.5);
      console.log('Analysis:', analysis);
    } else {
      // Show manual input form
      setShowManualInput(true);
    }
  };

  return (
    <View>
      <Text>Hardware: {hardwareAvailable ? '✅ Online' : '❌ Offline'}</Text>
      <Button onPress={handleAnalyze}>Analyze Farm</Button>
      {showManualInput && <ManualInputForm />}
    </View>
  );
};
```

---

## 🎯 Use Cases

### Use Case 1: Automatic Analysis (Hardware Available)

```javascript
// Frontend just sends crop info, backend handles sensor data
POST /api/iot-integration/analysis/terra-vitals
{
  "cropType": "wheat",
  "fieldSizeAcres": 2.5
}

// Backend automatically:
// 1. Fetches latest sensor data from IoT hardware
// 2. Sends to TerraVitals engine
// 3. Returns analysis with data_source: "hardware"
```

### Use Case 2: Manual Input (Hardware Unavailable)

```javascript
// Frontend provides sensor data manually
POST /api/iot-integration/analysis/terra-vitals
{
  "manualInput": {
    "temperature_celsius": 31.8,
    "humidity_percent": 25.2,
    "soil_moisture_percent": 0.0,
    "npk": {
      "nitrogen_mg_kg": 143.8,
      "phosphorus_mg_kg": 55.3,
      "potassium_mg_kg": 196.6
    },
    "ph": 6.73
  },
  "cropType": "wheat",
  "fieldSizeAcres": 2.5
}

// Backend uses manual input and returns analysis with data_source: "manual"
```

### Use Case 3: Comprehensive Dashboard

```javascript
// Get all analyses in one call
POST /api/iot-integration/analysis/comprehensive
{
  "crop": "wheat",
  "region": "maharashtra",
  "season": "rabi",
  "area": 1.0
}

// Returns:
// - TerraVitals analysis
// - Climate resilience score
// - Yield prediction
// - Combined summary with recommendations
```

---

## 🔄 Data Flow

```
┌─────────────────────────────────────────────────────────┐
│                    Mobile App / Frontend                │
│                                                         │
│  User clicks "Analyze Farm"                             │
│  Sends: { crop: "wheat", area: 1.0 }                   │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│              Backend Integration Service                │
│                                                         │
│  1. Check if hardware data available                    │
│  2. If yes: Fetch from IoT backend                     │
│  3. If no: Use manual input from request               │
│  4. Send to analysis services                          │
└────────────────────────┬────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
         ▼               ▼               ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ TerraVitals  │ │   Climate    │ │    Yield     │
│   Engine     │ │  Resilience  │ │  Prediction  │
└──────┬───────┘ └──────┬───────┘ └──────┬───────┘
       │                │                │
       └────────────────┼────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│              Combined Analysis Response                 │
│                                                         │
│  - Health Score: 76/100                                 │
│  - Resilience: 68/100                                   │
│  - Yield: 3.42 tons/ha                                  │
│  - Recommendations                                      │
│  - Cost Estimates                                       │
│  - Data Source: hardware/manual                         │
└─────────────────────────────────────────────────────────┘
```

---

## ✅ Benefits

1. **Seamless UX** - Frontend doesn't need to handle sensor data fetching
2. **Automatic Fallback** - Works even when hardware is offline
3. **Single API** - One endpoint for all services
4. **Data Quality Tracking** - Know if using hardware or manual data
5. **Reduced Complexity** - Backend handles all service orchestration
6. **Better Performance** - Data caching reduces redundant API calls

---

## 🚀 Getting Started

### 1. Install Dependencies

```bash
cd backend
npm install axios
```

### 2. Configure Environment

```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env and add your URLs
nano .env
```

### 3. Add Routes to Main App

```javascript
// backend/server.js or backend/src/app.js
const iotIntegrationRoutes = require("./src/routes/iotIntegrationRoutes");
app.use("/api/iot-integration", iotIntegrationRoutes);
```

### 4. Start Services

```bash
# Terminal 1: IoT Backend + ngrok
cd "Iot hardware/backend"
python iot_receiver.py

# Terminal 2: TerraVitals
cd terra-vitals-engine
python main.py

# Terminal 3: Climate Resilience
cd climate-resilience-service
python -m uvicorn app.main:app --port 8001

# Terminal 4: Yield Engine
cd yield-engine
python -m uvicorn services.api:app --port 8002

# Terminal 5: Main Backend
cd backend
npm start
```

### 5. Test Integration

```bash
# Check hardware status
curl http://localhost:5000/api/iot-integration/hardware/status

# Get comprehensive analysis (auto-uses hardware data)
curl -X POST http://localhost:5000/api/iot-integration/analysis/comprehensive \
  -H "Content-Type: application/json" \
  -d '{"crop":"wheat","region":"maharashtra","season":"rabi","area":1.0}'
```

---

**🔴 IoT Integration Service - Seamless Hardware-to-Service Pipeline!**
