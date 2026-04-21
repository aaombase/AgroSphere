# 🔌 Hardware Data Mapping

**Which Services Use Which Hardware Sensor Data**

This document shows exactly which hardware sensor fields are used by each AI service.

---

## 📡 Hardware Data Structure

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

## 🎯 Service-wise Hardware Data Usage

### 1. Climate Resilience Service

**Endpoint**: `/api/iot-integration/analysis/climate-resilience`

**Hardware Fields Used**:

```javascript
{
  sensor_data: {
    soil_moisture: hardware.soil_moisture_percent,      // ✅ CRITICAL
    temperature: hardware.temperature_celsius,          // ✅ CRITICAL
    humidity: hardware.humidity_percent,                // ✅ CRITICAL
    N: hardware.npk.nitrogen_mg_kg,                    // ✅ CRITICAL
    P: hardware.npk.phosphorus_mg_kg,                  // ✅ CRITICAL
    K: hardware.npk.potassium_mg_kg,                   // ✅ CRITICAL
    ph: hardware.ph,                                    // ✅ CRITICAL
    EC: 0.5,                                           // ⚠️  DEFAULT (not in hardware)
    OC: 0.5                                            // ⚠️  DEFAULT (not in hardware)
  },
  location: {
    latitude: hardware.location.latitude,               // ✅ USED
    longitude: hardware.location.longitude              // ✅ USED
  }
}
```

**Impact**:

- Soil Buffer Score (40%) - Uses NPK, pH, moisture
- Climate Exposure Score (30%) - Uses temperature, humidity
- Adaptive Capacity Score (30%) - Uses moisture stability

**Missing Hardware Fields**:

- `EC` (Electrical Conductivity) - Using default 0.5
- `OC` (Organic Carbon) - Using default 0.5

---

### 2. Yield Prediction Service

**Endpoint**: `/api/iot-integration/analysis/yield-prediction`

**Hardware Fields Used**:

```javascript
{
  N: hardware.npk.nitrogen_mg_kg,                      // ✅ CRITICAL
  P: hardware.npk.phosphorus_mg_kg,                    // ✅ CRITICAL
  K: hardware.npk.potassium_mg_kg,                     // ✅ CRITICAL
  temperature: hardware.temperature_celsius,            // ✅ CRITICAL
  humidity: hardware.humidity_percent,                  // ✅ CRITICAL
  ph: hardware.ph,                                      // ✅ CRITICAL
  soil_moisture: hardware.soil_moisture_percent,        // ✅ CRITICAL
  rainfall: 100                                         // ⚠️  DEFAULT (not in hardware)
}
```

**Impact**:

- ML model uses all NPK values
- Temperature affects crop growth rate
- Humidity affects disease risk
- Soil moisture affects water stress

**Missing Hardware Fields**:

- `rainfall` - Using default 100mm (can be enhanced with weather API)

---

### 3. TerraVitals Analysis Service

**Endpoint**: `/api/iot-integration/analysis/terra-vitals`

**Hardware Fields Used**:

```javascript
{
  sensor_data: {
    temperature_celsius: hardware.temperature_celsius,   // ✅ USED
    humidity_percent: hardware.humidity_percent,         // ✅ USED
    soil_moisture_percent: hardware.soil_moisture_percent, // ✅ USED
    npk: {
      nitrogen_mg_kg: hardware.npk.nitrogen_mg_kg,      // ✅ CRITICAL
      phosphorus_mg_kg: hardware.npk.phosphorus_mg_kg,  // ✅ CRITICAL
      potassium_mg_kg: hardware.npk.potassium_mg_kg     // ✅ CRITICAL
    },
    ph: hardware.ph,                                     // ✅ CRITICAL
    location: hardware.location,                         // ✅ USED
    timestamp: hardware.timestamp                        // ✅ USED
  }
}
```

**Impact**:

- Soil health scoring
- Nutrient deficiency detection
- Fertilizer recommendations
- Cost estimation

---

### 4. Price Forecast Service

**Endpoint**: `/api/iot-integration/intelligence/price-forecast`

**Hardware Fields Used**:

```javascript
{
  // Price forecast doesn't directly use sensor data
  // But uses location for context
  location: hardware.location; // ✅ CONTEXT ONLY
}
```

**Impact**:

- Location used for regional price context
- Sensor data not directly used in price model
- Future enhancement: NDVI integration

---

### 5. Selling Decision Service

**Endpoint**: `/api/iot-integration/intelligence/selling-decision`

**Hardware Fields Used**:

```javascript
{
  // Selling decision doesn't directly use sensor data
  // But uses location for context
  location: hardware.location; // ✅ CONTEXT ONLY
}
```

**Impact**:

- Location used for market context
- Sensor data not directly used in decision logic
- Future enhancement: Quality-based pricing

---

### 6. Nearby Mandis Service

**Endpoint**: `/api/iot-integration/intelligence/nearby-mandis`

**Hardware Fields Used**:

```javascript
{
  lat: hardware.location.latitude,                      // ✅ CRITICAL
  lon: hardware.location.longitude                      // ✅ CRITICAL
}
```

**Impact**:

- Haversine distance calculation
- Geo-based market search
- Location is REQUIRED for this service

---

### 7. Prescriptive Recommendation Service

**Endpoint**: `/api/iot-integration/intelligence/prescriptive`

**Hardware Fields Used**:

```javascript
{
  soil_data: {
    N: hardware.npk.nitrogen_mg_kg,                    // ✅ CRITICAL
    P: hardware.npk.phosphorus_mg_kg,                  // ✅ CRITICAL
    K: hardware.npk.potassium_mg_kg,                   // ✅ CRITICAL
    ph: hardware.ph,                                    // ✅ CRITICAL
    EC: null,                                          // ⚠️  NOT PROVIDED
    OC: null                                           // ⚠️  NOT PROVIDED
  },
  temperature: hardware.temperature_celsius,            // ✅ CRITICAL
  rainfall: 500.0,                                      // ⚠️  DEFAULT
  location: hardware.location                           // ✅ CONTEXT
}
```

**Impact**:

- Crop suitability scoring
- Variety selection
- Planting date optimization
- Profit maximization

**Missing Hardware Fields**:

- `EC` (Electrical Conductivity)
- `OC` (Organic Carbon)
- `rainfall` - Using default 500mm

---

### 8. Comprehensive Analysis

**Endpoint**: `/api/iot-integration/analysis/comprehensive`

**Hardware Fields Used**: ALL OF THE ABOVE

Combines all services, so uses all hardware fields mentioned above.

---

## 📊 Hardware Field Usage Summary

| Hardware Field          | Services Using It                         | Criticality  |
| ----------------------- | ----------------------------------------- | ------------ |
| `temperature_celsius`   | Climate, Yield, TerraVitals, Prescriptive | 🔴 CRITICAL  |
| `humidity_percent`      | Climate, Yield, TerraVitals               | 🔴 CRITICAL  |
| `soil_moisture_percent` | Climate, Yield, TerraVitals               | 🔴 CRITICAL  |
| `ph`                    | Climate, Yield, TerraVitals, Prescriptive | 🔴 CRITICAL  |
| `npk.nitrogen_mg_kg`    | Climate, Yield, TerraVitals, Prescriptive | 🔴 CRITICAL  |
| `npk.phosphorus_mg_kg`  | Climate, Yield, TerraVitals, Prescriptive | 🔴 CRITICAL  |
| `npk.potassium_mg_kg`   | Climate, Yield, TerraVitals, Prescriptive | 🔴 CRITICAL  |
| `location.latitude`     | Climate, Nearby Mandis, All (context)     | 🔴 CRITICAL  |
| `location.longitude`    | Climate, Nearby Mandis, All (context)     | 🔴 CRITICAL  |
| `timestamp`             | All services (metadata)                   | 🟡 IMPORTANT |
| `node_id`               | All services (tracking)                   | 🟡 IMPORTANT |
| `status`                | All services (alert)                      | 🟡 IMPORTANT |
| `market_warning`        | All services (alert)                      | 🟢 OPTIONAL  |

---

## ⚠️ Missing Hardware Fields

These fields are NOT provided by hardware but are needed by services:

### 1. Electrical Conductivity (EC)

**Needed by**: Climate Resilience, Prescriptive

**Current Solution**: Using default value 0.5 dS/m

**Impact**:

- Affects soil health scoring
- Affects salinity assessment

**Recommendation**: Add EC sensor to hardware

---

### 2. Organic Carbon (OC)

**Needed by**: Climate Resilience, Prescriptive

**Current Solution**: Using default value 0.5%

**Impact**:

- Affects soil health scoring
- Affects organic matter assessment

**Recommendation**: Add OC sensor or use lab testing

---

### 3. Rainfall

**Needed by**: Yield Prediction, Prescriptive

**Current Solution**: Using default values (100mm or 500mm)

**Impact**:

- Affects yield prediction accuracy
- Affects crop suitability

**Recommendation**:

- Add rain gauge to hardware, OR
- Integrate weather API for historical rainfall

---

## 🔄 Data Flow Example

### Example: Climate Resilience Analysis

```
1. Frontend Request
   POST /api/iot-integration/analysis/climate-resilience
   {
     "crop": "Wheat",
     "region": "maharashtra",
     "season": "rabi"
   }

2. Backend Fetches Hardware Data
   GET https://mamie-prognosticable-chadwick.ngrok-free.dev/api/sensor-data

   Response:
   {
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
       "longitude": 73.8502
     }
   }

3. Backend Transforms Data
   {
     "sensor_data": {
       "soil_moisture": 0.0,        // ⚠️  CRITICAL - Very low!
       "temperature": 28.32,
       "humidity": 31.4,
       "N": 146.3,
       "P": 54.8,
       "K": 201.5,
       "ph": 6.72,
       "EC": 0.5,                   // DEFAULT
       "OC": 0.5                    // DEFAULT
     },
     "location": {
       "latitude": 18.5211,
       "longitude": 73.8502
     }
   }

4. Climate Service Processes
   - Soil Buffer: 45/100 (low moisture)
   - Climate Exposure: 65/100 (moderate)
   - Adaptive Capacity: 60/100 (moderate)

   Total Score: 56.5/100 (Moderate Risk)

5. Response to Frontend
   {
     "success": true,
     "data": {
       "total_score": 56.5,
       "risk_category": "Moderate",
       "data_source": "hardware",
       "sensor_timestamp": "2026-02-27T19:58:46.377885",
       "recommendations": [
         "⚠️ Critical soil moisture detected (0.0%)",
         "Immediate irrigation required",
         "Monitor soil moisture daily"
       ]
     }
   }
```

---

## 🎯 Hardware Enhancement Recommendations

### Priority 1: CRITICAL (Immediate)

1. **Fix Soil Moisture Sensor**
   - Current reading: 0.0% (likely sensor error)
   - Impact: Affects all services
   - Action: Calibrate or replace sensor

### Priority 2: HIGH (Short-term)

2. **Add EC Sensor**
   - Measures soil salinity
   - Improves soil health scoring
   - Cost: ~$50-100

3. **Add Rain Gauge**
   - Measures rainfall
   - Improves yield prediction
   - Cost: ~$30-50

### Priority 3: MEDIUM (Long-term)

4. **Add OC Sensor or Lab Testing**
   - Measures organic matter
   - Improves soil health assessment
   - Cost: Lab testing ~$20/sample

5. **Add Weather Station**
   - Wind speed, solar radiation
   - Improves climate analysis
   - Cost: ~$200-500

---

## 📝 Summary

### ✅ Hardware Provides (Working)

- Temperature ✅
- Humidity ✅
- pH ✅
- NPK (Nitrogen, Phosphorus, Potassium) ✅
- GPS Location ✅
- Timestamp ✅

### ⚠️ Hardware Issues

- Soil Moisture: 0.0% (sensor error?)

### ❌ Hardware Missing

- Electrical Conductivity (EC)
- Organic Carbon (OC)
- Rainfall

### 🔄 Using Defaults For

- EC: 0.5 dS/m
- OC: 0.5%
- Rainfall: 100-500mm (depending on service)

---

**Conclusion**: Hardware provides 7 out of 10 critical fields. The 3 missing fields (EC, OC, Rainfall) are using default values, which reduces accuracy but doesn't break functionality. Priority should be fixing the soil moisture sensor (currently reading 0.0%).

---

**Version**: 1.0.0  
**Last Updated**: February 27, 2026  
**Status**: ✅ Documented
