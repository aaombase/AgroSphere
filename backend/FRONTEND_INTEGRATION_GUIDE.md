# Frontend Integration Guide

Quick reference for integrating AgroSphere Backend API with your frontend (React Native, React, etc.)

---

## 🚀 Quick Start

### Base URL

```javascript
const API_BASE_URL = "http://localhost:5000";
```

### Authentication Header

```javascript
const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
};
```

---

## 📱 Common Integration Patterns

### 1. User Registration & Login

```javascript
// Register
const register = async (userData) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: userData.name,
      email: userData.email,
      password: userData.password,
      phone: userData.phone,
      location: {
        state: userData.state,
        district: userData.district,
        village: userData.village,
      },
    }),
  });
  const data = await response.json();
  // Save token: AsyncStorage.setItem('token', data.data.token)
  return data;
};

// Login
const login = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json();
  // Save token: AsyncStorage.setItem('token', data.data.token)
  return data;
};
```

### 2. Get Latest Sensor Data (Public - No Auth)

```javascript
const getLatestSensorData = async () => {
  const response = await fetch(`${API_BASE_URL}/api/hardware/latest`);
  const data = await response.json();
  return data.data; // { temperature, humidity, soilMoisture, ph, npk, timestamp }
};
```

### 3. Get Yield Prediction (Public - No Auth)

```javascript
const getYieldPrediction = async (crop, region, language = "en") => {
  const response = await fetch(
    `${API_BASE_URL}/api/iot-integration/analysis/yield-prediction`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ crop, region, language }),
    },
  );
  const data = await response.json();
  return data.data;
};
```

### 4. Get Price Forecast (Public - No Auth)

```javascript
const getPriceForecast = async (commodity, market, days = 30) => {
  const response = await fetch(`${API_BASE_URL}/api/intelligence/forecast`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ commodity, market, days }),
  });
  const data = await response.json();
  return data.data;
};
```

### 5. Get Selling Decision (Public - No Auth)

```javascript
const getSellingDecision = async (
  commodity,
  market,
  currentPrice,
  quantity,
) => {
  const response = await fetch(
    `${API_BASE_URL}/api/intelligence/selling-decision`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        commodity,
        market,
        currentPrice,
        quantity,
      }),
    },
  );
  const data = await response.json();
  return data.data;
};
```

### 6. Get Comprehensive Analysis (Public - No Auth)

```javascript
const getComprehensiveAnalysis = async (
  crop,
  region,
  season,
  area,
  language = "en",
) => {
  const response = await fetch(
    `${API_BASE_URL}/api/iot-integration/analysis/comprehensive`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        crop,
        region,
        season,
        area,
        language,
      }),
    },
  );
  const data = await response.json();
  return data.data;
};
```

### 7. Create Farm (Auth Required)

```javascript
const createFarm = async (token, farmData) => {
  const response = await fetch(`${API_BASE_URL}/api/farm/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      name: farmData.name,
      location: {
        state: farmData.state,
        district: farmData.district,
        village: farmData.village,
        coordinates: {
          latitude: farmData.latitude,
          longitude: farmData.longitude,
        },
      },
      area: farmData.area,
      soilType: farmData.soilType,
      crops: farmData.crops,
    }),
  });
  const data = await response.json();
  return data.data;
};
```

### 8. Get Alerts (Auth Required)

```javascript
const getAlerts = async (token, page = 1, limit = 20) => {
  const response = await fetch(
    `${API_BASE_URL}/api/alerts?page=${page}&limit=${limit}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  const data = await response.json();
  return data.data;
};
```

### 9. Run Digital Twin Simulation (Auth Required)

```javascript
const runSimulation = async (token, simulationData) => {
  const response = await fetch(`${API_BASE_URL}/api/digital-twin/simulate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      crop: simulationData.crop,
      area: simulationData.area,
      soilType: simulationData.soilType,
      scenario: {
        irrigation: simulationData.irrigation,
        fertilizer: simulationData.fertilizer,
        pestControl: simulationData.pestControl,
      },
      duration: simulationData.duration,
    }),
  });
  const data = await response.json();
  return data.data;
};
```

---

## 🎯 React Native Example (Complete)

```javascript
import React, { useState, useEffect } from "react";
import { View, Text, Button, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE_URL = "http://localhost:5000";

const DashboardScreen = () => {
  const [loading, setLoading] = useState(true);
  const [sensorData, setSensorData] = useState(null);
  const [yieldPrediction, setYieldPrediction] = useState(null);
  const [priceForecast, setPriceForecast] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch sensor data (public)
      const sensorResponse = await fetch(`${API_BASE_URL}/api/hardware/latest`);
      const sensorJson = await sensorResponse.json();
      setSensorData(sensorJson.data);

      // Fetch yield prediction (public)
      const yieldResponse = await fetch(
        `${API_BASE_URL}/api/iot-integration/analysis/yield-prediction`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            crop: "wheat",
            region: "Maharashtra",
            language: "en",
          }),
        },
      );
      const yieldJson = await yieldResponse.json();
      setYieldPrediction(yieldJson.data);

      // Fetch price forecast (public)
      const priceResponse = await fetch(
        `${API_BASE_URL}/api/intelligence/forecast`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            commodity: "Wheat",
            market: "Pune",
            days: 30,
          }),
        },
      );
      const priceJson = await priceResponse.json();
      setPriceForecast(priceJson.data);
    } catch (error) {
      console.error("Error loading dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" />;
  }

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: "bold" }}>Dashboard</Text>

      {/* Sensor Data */}
      <View style={{ marginTop: 20 }}>
        <Text style={{ fontSize: 18, fontWeight: "bold" }}>Sensor Data</Text>
        <Text>Temperature: {sensorData?.temperature}°C</Text>
        <Text>Humidity: {sensorData?.humidity}%</Text>
        <Text>Soil Moisture: {sensorData?.soilMoisture}%</Text>
        <Text>pH: {sensorData?.ph}</Text>
      </View>

      {/* Yield Prediction */}
      <View style={{ marginTop: 20 }}>
        <Text style={{ fontSize: 18, fontWeight: "bold" }}>
          Yield Prediction
        </Text>
        <Text>
          Expected Yield: {yieldPrediction?.prediction?.expected_yield_tph} t/ha
        </Text>
        <Text>
          Confidence:{" "}
          {(yieldPrediction?.prediction?.confidence_score * 100).toFixed(0)}%
        </Text>
      </View>

      {/* Price Forecast */}
      <View style={{ marginTop: 20 }}>
        <Text style={{ fontSize: 18, fontWeight: "bold" }}>Price Forecast</Text>
        <Text>Current Price: ₹{priceForecast?.currentPrice}</Text>
        <Text>Trend: {priceForecast?.trend}</Text>
        <Text>Recommendation: {priceForecast?.recommendation}</Text>
      </View>

      <Button title="Refresh" onPress={loadDashboardData} />
    </View>
  );
};

export default DashboardScreen;
```

---

## 🔐 Authentication Flow

```javascript
// 1. Login and save token
const handleLogin = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json();

  if (data.success) {
    // Save token
    await AsyncStorage.setItem("token", data.data.token);
    await AsyncStorage.setItem("user", JSON.stringify(data.data.user));
    return true;
  }
  return false;
};

// 2. Get token for authenticated requests
const getToken = async () => {
  return await AsyncStorage.getItem("token");
};

// 3. Make authenticated request
const getMyFarm = async () => {
  const token = await getToken();
  const response = await fetch(`${API_BASE_URL}/api/farm/my`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json();
  return data.data;
};

// 4. Logout
const handleLogout = async () => {
  await AsyncStorage.removeItem("token");
  await AsyncStorage.removeItem("user");
};
```

---

## 📊 Response Format

All API responses follow this format:

### Success Response

```javascript
{
  success: true,
  message: "Operation successful",
  data: { ... }
}
```

### Error Response

```javascript
{
  success: false,
  message: "Error description",
  errors: [ ... ]
}
```

### Handling Responses

```javascript
const response = await fetch(url, options);
const json = await response.json();

if (json.success) {
  // Handle success
  const data = json.data;
} else {
  // Handle error
  console.error(json.message);
}
```

---

## 🎨 UI Components Examples

### Sensor Data Card

```javascript
const SensorCard = ({ data }) => (
  <View style={styles.card}>
    <Text style={styles.title}>Current Conditions</Text>
    <View style={styles.row}>
      <Text>🌡️ {data.temperature}°C</Text>
      <Text>💧 {data.humidity}%</Text>
    </View>
    <View style={styles.row}>
      <Text>🌱 Moisture: {data.soilMoisture}%</Text>
      <Text>⚗️ pH: {data.ph}</Text>
    </View>
  </View>
);
```

### Price Forecast Card

```javascript
const PriceForecastCard = ({ data }) => (
  <View style={styles.card}>
    <Text style={styles.title}>Price Forecast</Text>
    <Text style={styles.price}>₹{data.currentPrice}</Text>
    <Text style={styles.trend}>
      Trend: {data.trend === "increasing" ? "📈" : "📉"} {data.trend}
    </Text>
    <Text style={styles.recommendation}>{data.recommendation}</Text>
  </View>
);
```

### Yield Prediction Card

```javascript
const YieldCard = ({ data }) => (
  <View style={styles.card}>
    <Text style={styles.title}>Yield Prediction</Text>
    <Text style={styles.yield}>
      {data.prediction.expected_yield_tph} tons/hectare
    </Text>
    <Text style={styles.confidence}>
      Confidence: {(data.prediction.confidence_score * 100).toFixed(0)}%
    </Text>
    <Text style={styles.category}>
      Category: {data.prediction.yield_category}
    </Text>
  </View>
);
```

---

## 🚨 Error Handling

```javascript
const apiCall = async (url, options) => {
  try {
    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "API request failed");
    }

    return data;
  } catch (error) {
    if (error.message === "Network request failed") {
      // Handle network error
      Alert.alert("Network Error", "Please check your internet connection");
    } else if (error.message.includes("401")) {
      // Handle unauthorized
      Alert.alert("Session Expired", "Please login again");
      // Navigate to login
    } else {
      // Handle other errors
      Alert.alert("Error", error.message);
    }
    throw error;
  }
};
```

---

## 📝 Best Practices

1. **Store token securely**: Use AsyncStorage or SecureStore
2. **Handle loading states**: Show loading indicators during API calls
3. **Handle errors gracefully**: Show user-friendly error messages
4. **Cache data**: Use local storage for offline support
5. **Refresh data**: Implement pull-to-refresh
6. **Validate inputs**: Validate before sending to API
7. **Use environment variables**: Store API URL in .env file

---

## 🔗 Useful Links

- [API Documentation](API_DOCUMENTATION.md) - Complete API reference
- [Postman Collection](AgroSphere_Postman_Collection.json) - Test endpoints
- [Postman Setup Guide](POSTMAN_SETUP_GUIDE.md) - Setup instructions

---

## 💡 Tips

- Most sensor and intelligence endpoints are **public** (no auth required)
- Use **public endpoints** for dashboard and analytics
- Use **authenticated endpoints** for user-specific data (farm, alerts, simulations)
- Test all endpoints in Postman before integrating
- Check backend logs if you encounter issues

---

**Last Updated**: February 28, 2024
