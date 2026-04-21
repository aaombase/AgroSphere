# API Quick Reference Card

One-page reference for AgroSphere Backend API.

---

## 🔗 Base URL

```
http://localhost:5000
```

---

## 🔑 Authentication

```javascript
// Login
POST /api/auth/login
Body: { "email": "user@example.com", "password": "password123" }
Response: { "success": true, "data": { "token": "..." } }

// Use token in headers
Authorization: Bearer <token>
```

---

## 📊 Most Used Endpoints

### 1. Get Latest Sensor Data (Public)

```
GET /api/hardware/latest
```

### 2. Get Yield Prediction (Public)

```
POST /api/iot-integration/analysis/yield-prediction
Body: { "crop": "wheat", "region": "Maharashtra", "language": "en" }
```

### 3. Get Price Forecast (Public)

```
POST /api/intelligence/forecast
Body: { "commodity": "Wheat", "market": "Pune", "days": 30 }
```

### 4. Get Selling Decision (Public)

```
POST /api/intelligence/selling-decision
Body: { "commodity": "Wheat", "market": "Pune", "currentPrice": 2500, "quantity": 1000 }
```

### 5. Get Comprehensive Analysis (Public)

```
POST /api/iot-integration/analysis/comprehensive
Body: { "crop": "wheat", "region": "Maharashtra", "season": "rabi", "area": 2.5, "language": "en" }
```

---

## 📱 Quick Integration

```javascript
const API_URL = "http://localhost:5000";

// Get sensor data
const getSensorData = async () => {
  const res = await fetch(`${API_URL}/api/hardware/latest`);
  return await res.json();
};

// Get yield prediction
const getYield = async (crop, region) => {
  const res = await fetch(
    `${API_URL}/api/iot-integration/analysis/yield-prediction`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ crop, region, language: "en" }),
    },
  );
  return await res.json();
};

// Get price forecast
const getPrice = async (commodity, market) => {
  const res = await fetch(`${API_URL}/api/intelligence/forecast`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ commodity, market, days: 30 }),
  });
  return await res.json();
};
```

---

## 🎯 Response Format

```javascript
// Success
{
  "success": true,
  "message": "...",
  "data": { ... }
}

// Error
{
  "success": false,
  "message": "Error description"
}
```

---

## 📚 Full Documentation

- **Complete API Docs**: [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- **Postman Collection**: [AgroSphere_Postman_Collection.json](AgroSphere_Postman_Collection.json)
- **Setup Guide**: [POSTMAN_SETUP_GUIDE.md](POSTMAN_SETUP_GUIDE.md)
- **Frontend Examples**: [FRONTEND_INTEGRATION_GUIDE.md](FRONTEND_INTEGRATION_GUIDE.md)
- **Summary**: [API_DOCUMENTATION_SUMMARY.md](API_DOCUMENTATION_SUMMARY.md)

---

## 🚀 Start Backend

```bash
npm run dev
```

Services:

- Backend: http://localhost:5000
- Gateway: http://localhost:9000
- Yield: http://localhost:8003
- Climate: http://localhost:8001

---

## 🔍 Test Endpoint

```bash
curl http://localhost:5000/api/hardware/latest
```

---

**Quick Start**: Import [AgroSphere_Postman_Collection.json](AgroSphere_Postman_Collection.json) into Postman and start testing!
