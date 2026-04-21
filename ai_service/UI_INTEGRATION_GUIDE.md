# 🎨 NDVI Integration - UI Guide

**Complete guide for integrating NDVI with your React Native/Web UI**

---

## 🎯 Overview

The NDVI system now accepts **dynamic coordinates from the UI**, allowing users to:

1. Select any location on a map
2. Fetch real-time crop health (NDVI)
3. Collect historical NDVI data
4. Get price predictions with NDVI

---

## 📡 API Endpoints

### **1. Fetch Current NDVI** (Real-time)

**Endpoint**: `POST /api/v1/ndvi/fetch-current`

**Use Case**: User selects a location on map, wants to see current crop health

**Request**:

```json
{
  "latitude": 18.5204,
  "longitude": 73.8567,
  "commodity": "Onion",
  "market": "Pune",
  "area_km": 10.0
}
```

**Response**:

```json
{
  "status": "success",
  "location": {
    "latitude": 18.5204,
    "longitude": 73.8567,
    "area_km": 10.0
  },
  "commodity": "Onion",
  "market": "Pune",
  "ndvi_data": {
    "mean_ndvi": 0.6543,
    "min_ndvi": 0.21,
    "max_ndvi": 0.89,
    "vegetation_coverage": 78.5,
    "healthy_percentage": 65.2,
    "stressed_percentage": 25.3,
    "non_vegetated_percentage": 9.5
  },
  "source": "sentinel_api",
  "timestamp": "2026-02-27T10:30:00Z",
  "interpretation": {
    "ndvi_value": 0.6543,
    "health_status": "Healthy",
    "color": "green",
    "description": "Good vegetation health",
    "yield_impact": "90-110% of normal",
    "price_impact": "Prices stable (±5%)"
  }
}
```

---

### **2. Collect Historical NDVI** (Background Task)

**Endpoint**: `POST /api/v1/ndvi/collect`

**Use Case**: User wants historical NDVI data for training/analysis

**Request**:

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

**Response**:

```json
{
  "status": "success",
  "message": "Collected 52 NDVI records",
  "records_count": 52,
  "mean_ndvi": 0.6234,
  "date_range": {
    "start": "2025-01-01",
    "end": "2025-12-31"
  },
  "data": [
    {
      "date": "2025-01-01",
      "mean_ndvi": 0.61,
      "vegetation_coverage": 75.0,
      "healthy_percentage": 60.0,
      "stressed_percentage": 30.0,
      "source": "sentinel_api"
    }
    // ... 51 more records
  ],
  "file_path": "data/ndvi_historical/2025_ndvi.csv"
}
```

---

### **3. Get Supported Locations**

**Endpoint**: `GET /api/v1/ndvi/supported-locations`

**Use Case**: Show pre-configured locations to user

**Response**:

```json
{
  "status": "success",
  "count": 12,
  "locations": [
    {
      "commodity": "Onion",
      "market": "Pune",
      "latitude": 18.5204,
      "longitude": 73.8567,
      "area_km": 10.0
    }
    // ... more locations
  ]
}
```

---

### **4. Interpret NDVI Value**

**Endpoint**: `GET /api/v1/ndvi/interpret/{ndvi_value}`

**Use Case**: Explain what an NDVI value means

**Example**: `GET /api/v1/ndvi/interpret/0.65`

**Response**:

```json
{
  "ndvi_value": 0.65,
  "health_status": "Healthy",
  "color": "green",
  "description": "Good vegetation health",
  "yield_impact": "90-110% of normal",
  "price_impact": "Prices stable (±5%)"
}
```

---

## 🗺️ UI Flow Examples

### **Flow 1: Real-time Crop Health Check**

```
1. User opens map
2. User taps/clicks on a location
3. UI captures lat/lon
4. UI shows commodity selector (Onion, Wheat, etc.)
5. User selects commodity
6. UI calls: POST /api/v1/ndvi/fetch-current
7. UI displays:
   - NDVI value with color indicator
   - Health status (Healthy/Stressed/etc.)
   - Vegetation coverage %
   - Price impact prediction
```

**React Native Example**:

```javascript
const fetchCurrentNDVI = async (lat, lon, commodity, market) => {
  try {
    const response = await fetch(
      "http://localhost:8000/api/v1/ndvi/fetch-current",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: lat,
          longitude: lon,
          commodity: commodity,
          market: market,
          area_km: 10.0,
        }),
      },
    );

    const data = await response.json();

    // Display NDVI data
    setNDVIValue(data.ndvi_data.mean_ndvi);
    setHealthStatus(data.interpretation.health_status);
    setHealthColor(data.interpretation.color);
    setPriceImpact(data.interpretation.price_impact);
  } catch (error) {
    console.error("Error fetching NDVI:", error);
  }
};
```

---

### **Flow 2: Historical Data Collection**

```
1. User opens "Data Collection" screen
2. User selects location on map (lat/lon)
3. User selects commodity and market
4. User picks date range (start/end)
5. User clicks "Collect NDVI Data"
6. UI calls: POST /api/v1/ndvi/collect
7. UI shows progress indicator
8. UI displays results:
   - Number of records collected
   - Average NDVI
   - Chart showing NDVI over time
```

**React Native Example**:

```javascript
const collectHistoricalNDVI = async (
  lat,
  lon,
  commodity,
  market,
  startDate,
  endDate,
) => {
  try {
    setLoading(true);

    const response = await fetch("http://localhost:8000/api/v1/ndvi/collect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        latitude: lat,
        longitude: lon,
        commodity: commodity,
        market: market,
        start_date: startDate,
        end_date: endDate,
        area_km: 10.0,
        interval_days: 7,
      }),
    });

    const data = await response.json();

    if (data.status === "success") {
      // Show success message
      Alert.alert("Success", `Collected ${data.records_count} NDVI records`);

      // Display chart
      setChartData(
        data.data.map((d) => ({
          date: d.date,
          ndvi: d.mean_ndvi,
        })),
      );
    }
  } catch (error) {
    Alert.alert("Error", error.message);
  } finally {
    setLoading(false);
  }
};
```

---

### **Flow 3: Price Prediction with NDVI**

```
1. User selects commodity and market
2. User selects location on map (optional)
3. UI calls: POST /api/v1/predict/ndvi/{market}/{commodity}
   - If location provided, uses those coordinates
   - Otherwise uses pre-configured location
4. UI displays:
   - 90-day price forecast
   - Current NDVI value
   - Crop health indicator
   - Confidence level
```

---

## 🎨 UI Components

### **1. NDVI Health Indicator**

```javascript
const NDVIHealthIndicator = ({ ndvi, interpretation }) => {
  const getColor = (color) => {
    const colors = {
      dark_green: "#006400",
      green: "#00FF00",
      yellow: "#FFFF00",
      orange: "#FFA500",
      red: "#FF0000",
    };
    return colors[color] || "#808080";
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.indicator,
          { backgroundColor: getColor(interpretation.color) },
        ]}
      >
        <Text style={styles.ndviValue}>{ndvi.toFixed(3)}</Text>
      </View>
      <Text style={styles.healthStatus}>{interpretation.health_status}</Text>
      <Text style={styles.description}>{interpretation.description}</Text>
      <Text style={styles.priceImpact}>{interpretation.price_impact}</Text>
    </View>
  );
};
```

---

### **2. Location Picker with Map**

```javascript
import MapView, { Marker } from "react-native-maps";

const LocationPicker = ({ onLocationSelect }) => {
  const [selectedLocation, setSelectedLocation] = useState(null);

  const handleMapPress = (event) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setSelectedLocation({ latitude, longitude });
    onLocationSelect(latitude, longitude);
  };

  return (
    <MapView
      style={styles.map}
      onPress={handleMapPress}
      initialRegion={{
        latitude: 18.5204,
        longitude: 73.8567,
        latitudeDelta: 0.5,
        longitudeDelta: 0.5,
      }}
    >
      {selectedLocation && <Marker coordinate={selectedLocation} />}
    </MapView>
  );
};
```

---

### **3. NDVI Chart (Historical)**

```javascript
import { LineChart } from "react-native-chart-kit";

const NDVIChart = ({ data }) => {
  const chartData = {
    labels: data.map((d) => d.date.substring(5, 10)), // MM-DD
    datasets: [
      {
        data: data.map((d) => d.mean_ndvi),
      },
    ],
  };

  return (
    <LineChart
      data={chartData}
      width={Dimensions.get("window").width - 40}
      height={220}
      chartConfig={{
        backgroundColor: "#ffffff",
        backgroundGradientFrom: "#ffffff",
        backgroundGradientTo: "#ffffff",
        decimalPlaces: 2,
        color: (opacity = 1) => `rgba(0, 128, 0, ${opacity})`,
        style: { borderRadius: 16 },
      }}
      bezier
      style={{ marginVertical: 8, borderRadius: 16 }}
    />
  );
};
```

---

## 🔧 Command Line Usage (For Testing)

### **Using Dynamic Coordinates**:

```bash
cd ai_service

# Collect NDVI with custom coordinates
python ndvi_data_collector_dynamic.py \
  --lat 18.5204 \
  --lon 73.8567 \
  --commodity Onion \
  --market Pune \
  --start 2025-01-01 \
  --end 2025-12-31
```

### **Using Pre-configured Locations**:

```bash
# Uses mapped coordinates for Onion in Pune
python ndvi_data_collector_dynamic.py \
  --commodity Onion \
  --market Pune \
  --start 2025-01-01 \
  --end 2025-12-31
```

---

## 📊 NDVI Color Scale

Use this color scale in your UI:

| NDVI Range | Color      | Health Status | Hex Code |
| ---------- | ---------- | ------------- | -------- |
| 0.8 - 1.0  | Dark Green | Excellent     | #006400  |
| 0.6 - 0.8  | Green      | Healthy       | #00FF00  |
| 0.4 - 0.6  | Yellow     | Moderate      | #FFFF00  |
| 0.2 - 0.4  | Orange     | Stressed      | #FFA500  |
| 0.0 - 0.2  | Red        | Poor/None     | #FF0000  |

---

## 🚀 Integration Steps

### **Step 1: Add API Endpoints to FastAPI**

Edit `api/main.py`:

```python
from ai_service.ndvi_api_endpoints import router as ndvi_router

app = FastAPI()
app.include_router(ndvi_router)
```

### **Step 2: Test Endpoints**

```bash
# Start FastAPI
cd api
uvicorn main:app --reload --port 8000

# Test fetch current NDVI
curl -X POST http://localhost:8000/api/v1/ndvi/fetch-current \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 18.5204,
    "longitude": 73.8567,
    "commodity": "Onion",
    "market": "Pune",
    "area_km": 10.0
  }'
```

### **Step 3: Integrate in UI**

1. Add map component for location selection
2. Add NDVI health indicator component
3. Add historical chart component
4. Connect to API endpoints

---

## 📱 UI Screens

### **Screen 1: Crop Health Monitor**

- Map with location picker
- Current NDVI display
- Health status indicator
- Price impact prediction

### **Screen 2: Historical Analysis**

- Date range picker
- NDVI chart over time
- Statistics (mean, min, max)
- Export data button

### **Screen 3: Price Prediction**

- Commodity/market selector
- Optional location picker
- 90-day forecast chart
- NDVI-enhanced predictions

---

## ✅ Summary

**What Changed**:

- ✅ NDVI collector now accepts dynamic coordinates
- ✅ FastAPI endpoints for UI integration
- ✅ Real-time NDVI fetching
- ✅ Historical data collection
- ✅ NDVI interpretation

**How to Use from UI**:

1. User selects location on map → Get lat/lon
2. Call API with coordinates
3. Display NDVI data with color indicators
4. Show price impact predictions

**No more hardcoded coordinates!** Everything is dynamic and UI-driven.

---

**Files Created**:

- `ndvi_data_collector_dynamic.py` - Dynamic coordinate support
- `ndvi_api_endpoints.py` - FastAPI endpoints
- `UI_INTEGRATION_GUIDE.md` - This guide

**Next**: Integrate these endpoints in your React Native app!
