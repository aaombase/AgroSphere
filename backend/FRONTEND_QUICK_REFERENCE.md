# 📱 Frontend Quick Reference - Hardware Integration

**Copy-paste ready code snippets for React Native**

---

## 🚀 Quick Start

### 1. Check Hardware Status

```javascript
const checkHardware = async () => {
  const response = await fetch(
    "http://localhost:5000/api/iot-integration/hardware/status",
  );
  const result = await response.json();

  if (result.hardware.available) {
    console.log("✅ Hardware online");
    console.log("Location:", result.hardware.location.address);
    console.log("Last update:", result.hardware.last_update);
  } else {
    console.log("⚠️ Hardware offline - use manual input");
  }
};
```

---

## 🎯 All Endpoints (Auto-fetch Hardware Data)

### Climate Resilience

```javascript
const getClimateResilience = async () => {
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
        // No manualInput - uses hardware automatically!
      }),
    },
  );

  const result = await response.json();
  console.log("Resilience Score:", result.data.total_score);
  console.log("Risk Category:", result.data.risk_category);
  console.log("Data Source:", result.data.data_source); // "hardware" or "manual"
};
```

### Yield Prediction

```javascript
const getYieldPrediction = async () => {
  const response = await fetch(
    "http://localhost:5000/api/iot-integration/analysis/yield-prediction",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        crop: "wheat",
        district: "pune",
        season: "rabi",
        area: 2.0,
      }),
    },
  );

  const result = await response.json();
  console.log("Predicted Yield:", result.data.predicted_yield);
  console.log("Confidence:", result.data.confidence);
};
```

### Price Forecast

```javascript
const getPriceForecast = async () => {
  const response = await fetch(
    "http://localhost:5000/api/iot-integration/intelligence/price-forecast",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mandi: "Pune",
        commodity: "Onion",
        modelType: "baseline",
      }),
    },
  );

  const result = await response.json();
  console.log("Current Price:", result.data.predictions[0].predicted_price);
  console.log("Trend:", result.data.summary.trend);
};
```

### Selling Decision

```javascript
const getSellingDecision = async () => {
  const response = await fetch(
    "http://localhost:5000/api/iot-integration/intelligence/selling-decision",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mandi: "Pune",
        commodity: "Onion",
        storageCost: 100,
        thresholdPercent: 5.0,
      }),
    },
  );

  const result = await response.json();
  console.log("Decision:", result.data.decision.action); // "SELL" or "HOLD"
  console.log("Confidence:", result.data.decision.confidence);
  console.log("Expected Gain:", result.data.decision.expected_gain);
};
```

### Nearby Mandis

```javascript
const getNearbyMandis = async () => {
  const response = await fetch(
    "http://localhost:5000/api/iot-integration/intelligence/nearby-mandis",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        commodity: "Onion",
        radiusKm: 150,
        limit: 5,
      }),
    },
  );

  const result = await response.json();
  console.log("Found", result.data.total_found, "mandis");
  result.data.mandis.forEach((mandi) => {
    console.log(
      `${mandi.mandi}: ₹${mandi.current_price} (${mandi.distance_km}km)`,
    );
  });
};
```

### Prescriptive Recommendation

```javascript
const getPrescriptiveRecommendation = async () => {
  const response = await fetch(
    "http://localhost:5000/api/iot-integration/intelligence/prescriptive",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        state: "Maharashtra",
        district: "Pune",
        areaHectares: 2.0,
        costPerHectare: 15000,
        plantingMonth: 11,
        cropOptions: ["Wheat", "Gram", "Maize"],
        language: "en",
      }),
    },
  );

  const result = await response.json();
  console.log("Recommended Crop:", result.data.recommendation.crop);
  console.log("Expected Profit:", result.data.recommendation.expected_profit);
  console.log("ROI:", result.data.recommendation.roi_percent + "%");
};
```

### Comprehensive Analysis

```javascript
const getComprehensiveAnalysis = async () => {
  const response = await fetch(
    "http://localhost:5000/api/iot-integration/analysis/comprehensive",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        crop: "wheat",
        region: "maharashtra",
        season: "rabi",
        area: 2.0,
      }),
    },
  );

  const result = await response.json();
  console.log("Overall Status:", result.data.summary.overall_status);
  console.log("Critical Issues:", result.data.summary.critical_issues);
  console.log("Recommendations:", result.data.summary.recommendations);
};
```

---

## 🔄 Manual Fallback (When Hardware Offline)

### Example: Climate Resilience with Manual Input

```javascript
const getClimateResilienceManual = async () => {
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
  console.log("Data Source:", result.data.data_source); // "manual"
};
```

---

## 🎨 React Native Component Example

```javascript
import React, { useState, useEffect } from "react";
import { View, Text, Button, ActivityIndicator } from "react-native";

const ClimateResilienceScreen = () => {
  const [loading, setLoading] = useState(false);
  const [hardwareAvailable, setHardwareAvailable] = useState(false);
  const [result, setResult] = useState(null);

  // Check hardware status on mount
  useEffect(() => {
    checkHardwareStatus();
  }, []);

  const checkHardwareStatus = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/iot-integration/hardware/status",
      );
      const data = await response.json();
      setHardwareAvailable(data.hardware.available);
    } catch (error) {
      console.error("Hardware check failed:", error);
      setHardwareAvailable(false);
    }
  };

  const analyzeClimateResilience = async () => {
    setLoading(true);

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
          }),
        },
      );

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
      } else {
        alert("Analysis failed: " + data.error);
      }
    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: "bold" }}>
        Climate Resilience Analysis
      </Text>

      <View style={{ marginTop: 20 }}>
        <Text>
          Hardware Status: {hardwareAvailable ? "✅ Online" : "⚠️ Offline"}
        </Text>
        {!hardwareAvailable && (
          <Text style={{ color: "orange" }}>Manual input will be required</Text>
        )}
      </View>

      <Button
        title="Analyze"
        onPress={analyzeClimateResilience}
        disabled={loading}
      />

      {loading && <ActivityIndicator size="large" />}

      {result && (
        <View style={{ marginTop: 20 }}>
          <Text style={{ fontSize: 18, fontWeight: "bold" }}>Results</Text>
          <Text>Score: {result.total_score}/100</Text>
          <Text>Risk: {result.risk_category}</Text>
          <Text>Confidence: {result.confidence}%</Text>
          <Text>Data Source: {result.data_source}</Text>

          <Text style={{ marginTop: 10, fontWeight: "bold" }}>
            Recommendations:
          </Text>
          {result.recommendations.map((rec, index) => (
            <Text key={index}>• {rec}</Text>
          ))}
        </View>
      )}
    </View>
  );
};

export default ClimateResilienceScreen;
```

---

## 🔔 Error Handling

```javascript
const analyzeWithErrorHandling = async () => {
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
        }),
      },
    );

    const result = await response.json();

    if (!result.success) {
      // Backend returned error
      if (result.requiresManualInput) {
        // Hardware offline - show manual input form
        showManualInputForm();
      } else {
        // Other error
        alert("Error: " + result.message);
      }
      return;
    }

    // Success - use result
    console.log("Analysis complete:", result.data);
  } catch (error) {
    // Network error
    alert("Network error: " + error.message);
  }
};
```

---

## 📊 Response Data Structures

### Climate Resilience Response

```javascript
{
  success: true,
  data: {
    total_score: 72.5,
    risk_category: "Resilient",
    confidence: 85.3,
    components: {
      soil_buffer: { score: 78.5, status: "Good" },
      climate_exposure: { score: 65.0, status: "Moderate" },
      adaptive_capacity: { score: 72.0, status: "Good" }
    },
    recommendations: ["✅ Farm shows good climate resilience"],
    risk_factors: [],
    strengths: ["Excellent soil health"],
    data_source: "hardware",
    sensor_timestamp: "2026-02-27T19:58:46.377885"
  }
}
```

### Yield Prediction Response

```javascript
{
  success: true,
  data: {
    predicted_yield: 4.2,
    confidence: 85.0,
    base_yield: 4.5,
    adjusted_yield: 4.2,
    data_source: "hardware",
    sensor_timestamp: "2026-02-27T19:58:46.377885"
  }
}
```

### Price Forecast Response

```javascript
{
  success: true,
  data: {
    predictions: [
      { date: "2026-02-28", predicted_price: 2850.50 },
      { date: "2026-03-01", predicted_price: 2875.20 }
    ],
    summary: {
      trend: "up",
      price_change_percent: 9.48,
      avg_price: 2985.30
    },
    data_source: "hardware",
    location: {
      latitude: 18.5211,
      longitude: 73.8502,
      address: "Pune, Maharashtra, India"
    }
  }
}
```

---

## 🎯 Best Practices

### 1. Always Check Hardware Status First

```javascript
useEffect(() => {
  checkHardwareStatus();
  // Refresh every 30 seconds
  const interval = setInterval(checkHardwareStatus, 30000);
  return () => clearInterval(interval);
}, []);
```

### 2. Show Data Source to User

```javascript
<Text>
  Data Source: {result.data_source === "hardware" ? "🔌 Hardware" : "📝 Manual"}
</Text>
```

### 3. Cache Results

```javascript
const [cachedResults, setCachedResults] = useState({});

const analyzeWithCache = async (key, analyzeFunction) => {
  if (cachedResults[key]) {
    return cachedResults[key];
  }

  const result = await analyzeFunction();
  setCachedResults({ ...cachedResults, [key]: result });
  return result;
};
```

### 4. Handle Loading States

```javascript
const [loading, setLoading] = useState(false);

const analyze = async () => {
  setLoading(true);
  try {
    // ... analysis code
  } finally {
    setLoading(false);
  }
};
```

---

## 🚨 Common Issues

### Issue 1: Hardware Offline

**Symptom**: `hardware.available: false`

**Solution**: Show manual input form

```javascript
if (!hardwareAvailable) {
  return <ManualInputForm onSubmit={handleManualInput} />;
}
```

### Issue 2: Network Timeout

**Symptom**: Request takes too long

**Solution**: Add timeout

```javascript
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 10000);

fetch(url, { signal: controller.signal })
  .then((response) => response.json())
  .finally(() => clearTimeout(timeoutId));
```

### Issue 3: Invalid Response

**Symptom**: `result.success === false`

**Solution**: Check error message

```javascript
if (!result.success) {
  console.error("Error:", result.message);
  if (result.requiresManualInput) {
    showManualInputForm();
  }
}
```

---

## 📝 Summary

### ✅ What You Get

- **Zero manual input** when hardware is online
- **Automatic data fetching** from hardware endpoint
- **Graceful fallback** to manual input
- **Real-time sensor data** (10-second cache)
- **Location-aware** services
- **Transparent data source** in responses

### 🎯 What You Need to Do

1. Check hardware status on app start
2. Call endpoints without manual input
3. Show manual input form if hardware offline
4. Display data source to user
5. Handle errors gracefully

### 🔗 Base URL

```javascript
const BASE_URL = "http://localhost:5000";
// or for production
const BASE_URL = "https://your-production-url.com";
```

---

**Version**: 1.0.0  
**Last Updated**: February 27, 2026  
**Status**: ✅ Ready for Frontend Integration
