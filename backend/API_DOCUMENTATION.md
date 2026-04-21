# AgroSphere Backend API Documentation

## Base URL

```
http://localhost:5000
```

## Table of Contents

1. [Authentication](#authentication)
2. [Farm Management](#farm-management)
3. [Hardware/Sensors](#hardwaresensors)
4. [Intelligence & Market](#intelligence--market)
5. [IoT Integration](#iot-integration)
6. [Alerts](#alerts)
7. [AI Assistant](#ai-assistant)
8. [Digital Twin](#digital-twin)

---

## Authentication

### Register User

**POST** `/api/auth/register`

**Description**: Register a new farmer account

**Request Body**:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890",
  "location": {
    "state": "Maharashtra",
    "district": "Pune",
    "village": "Kharadi"
  }
}
```

**Response** (201):

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

### Login

**POST** `/api/auth/login`

**Request Body**:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response** (200):

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

### Get Current User

**GET** `/api/auth/me`

**Headers**: `Authorization: Bearer <token>`

**Response** (200):

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "location": {
      "state": "Maharashtra",
      "district": "Pune"
    }
  }
}
```

### Update Profile

**PUT** `/api/auth/me`

**Headers**: `Authorization: Bearer <token>`

**Request Body**:

```json
{
  "name": "John Updated",
  "phone": "+9876543210"
}
```

---

## Farm Management

### Create Farm

**POST** `/api/farm/create`

**Headers**: `Authorization: Bearer <token>`

**Request Body**:

```json
{
  "name": "Green Valley Farm",
  "location": {
    "state": "Maharashtra",
    "district": "Pune",
    "village": "Kharadi",
    "coordinates": {
      "latitude": 18.5204,
      "longitude": 73.8567
    }
  },
  "area": 5.5,
  "soilType": "Loamy",
  "crops": ["Wheat", "Rice", "Cotton"]
}
```

**Response** (201):

```json
{
  "success": true,
  "message": "Farm created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Green Valley Farm",
    "area": 5.5,
    "soilType": "Loamy"
  }
}
```

### Get My Farm

**GET** `/api/farm/my`

**Headers**: `Authorization: Bearer <token>`

**Response** (200):

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Green Valley Farm",
    "location": {
      "state": "Maharashtra",
      "district": "Pune"
    },
    "area": 5.5,
    "crops": ["Wheat", "Rice"]
  }
}
```

### Update Farm

**PUT** `/api/farm/update`

**Headers**: `Authorization: Bearer <token>`

**Request Body**:

```json
{
  "name": "Updated Farm Name",
  "area": 6.0,
  "crops": ["Wheat", "Rice", "Sugarcane"]
}
```

---

## Hardware/Sensors

### Store Sensor Data

**POST** `/api/hardware/sensor-data`

**Description**: Store sensor readings from IoT devices

**Request Body**:

```json
{
  "temperature": 28.5,
  "humidity": 65.2,
  "soilMoisture": 45.8,
  "ph": 6.5,
  "nitrogen": 120,
  "phosphorus": 45,
  "potassium": 180,
  "timestamp": "2024-02-28T10:30:00Z"
}
```

**Response** (201):

```json
{
  "success": true,
  "message": "Sensor data stored successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "temperature": 28.5,
    "humidity": 65.2,
    "timestamp": "2024-02-28T10:30:00Z"
  }
}
```

### Get Latest Reading

**GET** `/api/hardware/latest`

**Description**: Get the most recent sensor reading (Public - No auth required)

**Response** (200):

```json
{
  "success": true,
  "data": {
    "temperature": 28.5,
    "humidity": 65.2,
    "soilMoisture": 45.8,
    "ph": 6.5,
    "npk": {
      "nitrogen": 120,
      "phosphorus": 45,
      "potassium": 180
    },
    "timestamp": "2024-02-28T10:30:00Z"
  }
}
```

### Get Sensor History

**GET** `/api/hardware/history?limit=50&page=1`

**Description**: Get historical sensor readings (Public - No auth required)

**Query Parameters**:

- `limit` (optional): Number of records per page (default: 50)
- `page` (optional): Page number (default: 1)

**Response** (200):

```json
{
  "success": true,
  "data": {
    "readings": [
      {
        "temperature": 28.5,
        "humidity": 65.2,
        "timestamp": "2024-02-28T10:30:00Z"
      }
    ],
    "pagination": {
      "total": 150,
      "page": 1,
      "pages": 3
    }
  }
}
```

---

## Intelligence & Market

### Get Commodities List

**GET** `/api/intelligence/commodities`

**Description**: Get list of supported commodities (Public - No auth required)

**Response** (200):

```json
{
  "success": true,
  "data": [
    "Wheat",
    "Rice",
    "Cotton",
    "Sugarcane",
    "Bajra",
    "Gram",
    "Onion",
    "Potato",
    "Tomato",
    "Cabbage"
  ]
}
```

### Get Markets List

**GET** `/api/intelligence/markets`

**Description**: Get list of supported markets (Public - No auth required)

**Response** (200):

```json
{
  "success": true,
  "data": [
    "Pune",
    "Mumbai",
    "Nashik",
    "Nagpur",
    "Aurangabad",
    "Solapur",
    "Kolhapur",
    "Ahmednagar",
    "Satara",
    "Sangli"
  ]
}
```

### Get Price Forecast

**POST** `/api/intelligence/forecast`

**Description**: Get price forecast for a commodity (Public - No auth required)

**Request Body**:

```json
{
  "commodity": "Wheat",
  "market": "Pune",
  "days": 30
}
```

**Response** (200):

```json
{
  "success": true,
  "data": {
    "commodity": "Wheat",
    "market": "Pune",
    "currentPrice": 2500,
    "forecast": [
      {
        "date": "2024-03-01",
        "predictedPrice": 2520,
        "confidence": 0.85
      },
      {
        "date": "2024-03-02",
        "predictedPrice": 2535,
        "confidence": 0.83
      }
    ],
    "trend": "increasing",
    "recommendation": "Hold for better prices"
  }
}
```

### Get Selling Decision

**POST** `/api/intelligence/selling-decision`

**Description**: Get AI-powered selling recommendation (Public - No auth required)

**Request Body**:

```json
{
  "commodity": "Wheat",
  "market": "Pune",
  "currentPrice": 2500,
  "quantity": 1000
}
```

**Response** (200):

```json
{
  "success": true,
  "data": {
    "decision": "HOLD",
    "confidence": 0.78,
    "expectedPriceIn7Days": 2650,
    "potentialProfit": 150000,
    "reasoning": "Price trend is upward. Expected 6% increase in next week.",
    "recommendation": "Wait 5-7 days for better prices"
  }
}
```

### Get Nearby Mandis

**POST** `/api/intelligence/nearby-mandis`

**Description**: Find nearby mandis with prices (Public - No auth required)

**Request Body**:

```json
{
  "latitude": 18.5204,
  "longitude": 73.8567,
  "commodity": "Wheat",
  "radius": 50
}
```

**Response** (200):

```json
{
  "success": true,
  "data": {
    "mandis": [
      {
        "name": "Pune Mandi",
        "distance": 5.2,
        "price": 2500,
        "location": {
          "latitude": 18.5314,
          "longitude": 73.8446
        }
      },
      {
        "name": "Hadapsar Mandi",
        "distance": 8.7,
        "price": 2480,
        "location": {
          "latitude": 18.5089,
          "longitude": 73.926
        }
      }
    ],
    "bestPrice": {
      "mandi": "Pune Mandi",
      "price": 2500
    }
  }
}
```

---

## IoT Integration

### Get Hardware Status

**GET** `/api/iot-integration/hardware/status`

**Description**: Check IoT hardware connectivity status (Public - No auth required)

**Response** (200):

```json
{
  "success": true,
  "data": {
    "available": true,
    "endpoint": "https://mamie-prognosticable-chadwick.ngrok-free.dev",
    "node_id": "agrosphere_edge_001",
    "status": "ACTIVE",
    "last_update": "2024-02-28T10:30:00Z",
    "location": {
      "latitude": 18.5204,
      "longitude": 73.8567
    }
  }
}
```

### Get Latest Sensor Data

**GET** `/api/iot-integration/sensor-data/latest`

**Description**: Get latest sensor data from IoT hardware (Public - No auth required)

**Response** (200):

```json
{
  "success": true,
  "data": {
    "temperature_celsius": 26.04,
    "humidity_percent": 54.0,
    "soil_moisture_percent": 45.2,
    "ph": 6.64,
    "npk": {
      "nitrogen_mg_kg": 147.0,
      "phosphorus_mg_kg": 54.3,
      "potassium_mg_kg": 201.1
    },
    "location": {
      "latitude": 18.5211,
      "longitude": 73.8502
    },
    "timestamp": "2024-02-28T10:30:00Z"
  }
}
```

### Get Yield Prediction

**POST** `/api/iot-integration/analysis/yield-prediction`

**Description**: Get AI-powered yield prediction (Public - No auth required)

**Request Body**:

```json
{
  "crop": "wheat",
  "region": "Maharashtra",
  "language": "en"
}
```

**Response** (200):

```json
{
  "success": true,
  "data": {
    "prediction": {
      "expected_yield_tph": 4.2,
      "confidence_score": 0.85,
      "yield_category": "Good"
    },
    "explanation": {
      "summary": "Your wheat crop is expected to yield 4.2 tons per hectare.",
      "factors": [
        "Soil moisture is optimal at 45%",
        "Temperature is favorable for wheat growth",
        "NPK levels are well-balanced"
      ],
      "recommendations": [
        "Maintain current irrigation schedule",
        "Monitor for pest activity",
        "Consider top-dressing with nitrogen in 2 weeks"
      ]
    },
    "data_source": "hardware",
    "sensor_timestamp": "2024-02-28T10:30:00Z"
  }
}
```

### Get Climate Resilience Score

**POST** `/api/iot-integration/analysis/climate-resilience`

**Description**: Calculate climate resilience score (Public - No auth required)

**Request Body**:

```json
{
  "crop": "wheat",
  "region": "Maharashtra",
  "season": "rabi",
  "areaHectares": 2.5,
  "irrigationAvailable": true
}
```

**Response** (200):

```json
{
  "success": true,
  "data": {
    "total_score": 67.18,
    "risk_category": "Moderate",
    "confidence": 85.5,
    "components": {
      "soil_buffer": {
        "score": 72.5,
        "weight": 40,
        "status": "Good"
      },
      "climate_exposure": {
        "score": 65.0,
        "weight": 30,
        "status": "Moderate"
      },
      "adaptive_capacity": {
        "score": 64.2,
        "weight": 30,
        "status": "Moderate"
      }
    },
    "recommendations": [
      "Monitor weather forecasts daily",
      "Implement crop rotation to improve soil health",
      "Use weather-based advisory services"
    ],
    "risk_factors": [],
    "strengths": [
      "Strong adaptive capacity with good management practices",
      "Achieving near-optimal yields"
    ]
  }
}
```

### Get Comprehensive Analysis

**POST** `/api/iot-integration/analysis/comprehensive`

**Description**: Get complete farm analysis (Public - No auth required)

**Request Body**:

```json
{
  "crop": "wheat",
  "region": "Maharashtra",
  "season": "rabi",
  "area": 2.5,
  "language": "en"
}
```

**Response** (200):

```json
{
  "success": true,
  "data": {
    "data_source": "hardware",
    "sensor_data": {
      "temperature_celsius": 26.04,
      "humidity_percent": 54.0,
      "soil_moisture_percent": 45.2
    },
    "analyses": {
      "climate_resilience": {
        "total_score": 67.18,
        "risk_category": "Moderate"
      },
      "yield_prediction": {
        "expected_yield_tph": 4.2,
        "confidence_score": 0.85
      }
    },
    "summary": {
      "overall_status": "good",
      "critical_issues": [],
      "recommendations": [
        "Maintain current irrigation schedule",
        "Monitor weather forecasts daily"
      ],
      "data_quality": "high"
    }
  }
}
```

### Get Price Forecast (IoT)

**POST** `/api/iot-integration/intelligence/price-forecast`

**Description**: Get price forecast with sensor context (Public - No auth required)

**Request Body**:

```json
{
  "commodity": "Wheat",
  "market": "Pune",
  "days": 30
}
```

### Get Selling Decision (IoT)

**POST** `/api/iot-integration/intelligence/selling-decision`

**Description**: Get selling decision with sensor context (Public - No auth required)

**Request Body**:

```json
{
  "commodity": "Wheat",
  "market": "Pune",
  "current_price": 2500,
  "quantity_kg": 1000
}
```

### Get Nearby Mandis (IoT)

**POST** `/api/iot-integration/intelligence/nearby-mandis`

**Description**: Find nearby mandis using hardware location (Public - No auth required)

**Request Body**:

```json
{
  "commodity": "Wheat",
  "radiusKm": 50
}
```

---

## Alerts

### Get Alerts

**GET** `/api/alerts?page=1&limit=20`

**Headers**: `Authorization: Bearer <token>`

**Query Parameters**:

- `page` (optional): Page number (default: 1)
- `limit` (optional): Records per page (default: 20)

**Response** (200):

```json
{
  "success": true,
  "data": {
    "alerts": [
      {
        "_id": "507f1f77bcf86cd799439014",
        "type": "weather",
        "severity": "high",
        "title": "Heavy Rain Alert",
        "message": "Heavy rainfall expected in next 24 hours",
        "isRead": false,
        "createdAt": "2024-02-28T10:30:00Z"
      }
    ],
    "pagination": {
      "total": 15,
      "page": 1,
      "pages": 1
    }
  }
}
```

### Mark Alert as Read

**PUT** `/api/alerts/read/:id`

**Headers**: `Authorization: Bearer <token>`

**Response** (200):

```json
{
  "success": true,
  "message": "Alert marked as read"
}
```

### Mark All Alerts as Read

**PUT** `/api/alerts/read/all`

**Headers**: `Authorization: Bearer <token>`

**Response** (200):

```json
{
  "success": true,
  "message": "All alerts marked as read"
}
```

### Create Alert

**POST** `/api/alerts/create`

**Headers**: `Authorization: Bearer <token>`

**Request Body**:

```json
{
  "type": "weather",
  "severity": "high",
  "title": "Heavy Rain Alert",
  "message": "Heavy rainfall expected in next 24 hours"
}
```

---

## AI Assistant

### Query Assistant

**POST** `/api/assistant/query`

**Headers**: `Authorization: Bearer <token>`

**Description**: Ask questions to AI farming assistant

**Request Body**:

```json
{
  "query": "What is the best time to plant wheat in Maharashtra?",
  "language": "en"
}
```

**Response** (200):

```json
{
  "success": true,
  "data": {
    "query": "What is the best time to plant wheat in Maharashtra?",
    "response": "The best time to plant wheat in Maharashtra is during the Rabi season, typically from October to November. The ideal sowing window is mid-October to mid-November when temperatures range between 20-25°C.",
    "confidence": 0.92,
    "sources": ["Agricultural guidelines for Maharashtra", "Crop calendar data"]
  }
}
```

---

## Digital Twin

### Run Simulation

**POST** `/api/digital-twin/simulate`

**Headers**: `Authorization: Bearer <token>`

**Description**: Run farm simulation with different scenarios

**Request Body**:

```json
{
  "crop": "wheat",
  "area": 2.5,
  "soilType": "Loamy",
  "scenario": {
    "irrigation": "drip",
    "fertilizer": "organic",
    "pestControl": "integrated"
  },
  "duration": 120
}
```

**Response** (201):

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439015",
    "crop": "wheat",
    "results": {
      "expectedYield": 4.5,
      "waterUsage": 450,
      "costEstimate": 35000,
      "profitEstimate": 85000,
      "roi": 2.43
    },
    "recommendations": [
      "Drip irrigation will save 30% water",
      "Organic fertilizer improves soil health",
      "IPM reduces pesticide costs by 40%"
    ],
    "createdAt": "2024-02-28T10:30:00Z"
  }
}
```

### Get Simulation History

**GET** `/api/digital-twin/history?page=1&limit=10`

**Headers**: `Authorization: Bearer <token>`

**Response** (200):

```json
{
  "success": true,
  "data": {
    "simulations": [
      {
        "_id": "507f1f77bcf86cd799439015",
        "crop": "wheat",
        "results": {
          "expectedYield": 4.5,
          "roi": 2.43
        },
        "createdAt": "2024-02-28T10:30:00Z"
      }
    ],
    "pagination": {
      "total": 5,
      "page": 1,
      "pages": 1
    }
  }
}
```

### Get Simulation by ID

**GET** `/api/digital-twin/simulation/:id`

**Headers**: `Authorization: Bearer <token>`

**Response** (200):

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439015",
    "crop": "wheat",
    "area": 2.5,
    "scenario": {
      "irrigation": "drip",
      "fertilizer": "organic"
    },
    "results": {
      "expectedYield": 4.5,
      "waterUsage": 450,
      "costEstimate": 35000,
      "profitEstimate": 85000
    }
  }
}
```

### Compare Simulations

**POST** `/api/digital-twin/compare`

**Headers**: `Authorization: Bearer <token>`

**Request Body**:

```json
{
  "simulationIds": ["507f1f77bcf86cd799439015", "507f1f77bcf86cd799439016"]
}
```

**Response** (200):

```json
{
  "success": true,
  "data": {
    "comparison": [
      {
        "_id": "507f1f77bcf86cd799439015",
        "scenario": "Drip + Organic",
        "yield": 4.5,
        "cost": 35000,
        "profit": 85000,
        "roi": 2.43
      },
      {
        "_id": "507f1f77bcf86cd799439016",
        "scenario": "Flood + Chemical",
        "yield": 4.2,
        "cost": 40000,
        "profit": 75000,
        "roi": 1.88
      }
    ],
    "recommendation": "Scenario 1 (Drip + Organic) is better with 29% higher ROI"
  }
}
```

### Delete Simulation

**DELETE** `/api/digital-twin/simulation/:id`

**Headers**: `Authorization: Bearer <token>`

**Response** (200):

```json
{
  "success": true,
  "message": "Simulation deleted successfully"
}
```

---

## Error Responses

All endpoints may return error responses in the following format:

### 400 Bad Request

```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### 401 Unauthorized

```json
{
  "success": false,
  "message": "Not authorized, token missing or invalid"
}
```

### 404 Not Found

```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Internal Server Error

```json
{
  "success": false,
  "message": "Server error",
  "error": "Error details"
}
```

---

## Postman Collection

### Import Instructions

1. Open Postman
2. Click "Import" button
3. Select "Raw text"
4. Paste the collection JSON below
5. Click "Import"

### Environment Variables

Create a Postman environment with these variables:

```
base_url: http://localhost:5000
token: <your-jwt-token-after-login>
```

### Using the Collection

1. **Register/Login**: Start with Auth → Register or Auth → Login
2. **Copy Token**: After login, copy the token from response
3. **Set Environment**: Paste token in environment variable `token`
4. **Test Endpoints**: All authenticated endpoints will use `{{token}}`

---

## Rate Limiting

- **Public endpoints**: 100 requests per 15 minutes per IP
- **Authenticated endpoints**: 1000 requests per 15 minutes per user

---

## Pagination

Endpoints that return lists support pagination:

**Query Parameters**:

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

**Response Format**:

```json
{
  "data": [...],
  "pagination": {
    "total": 150,
    "page": 1,
    "pages": 8,
    "limit": 20
  }
}
```

---

## WebSocket Events (Future)

Coming soon: Real-time sensor data updates via WebSocket

---

## Support

For API support, contact: support@agrosphere.ai

**Last Updated**: February 28, 2024
