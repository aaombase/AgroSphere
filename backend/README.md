# 🌾 AgroSphere Unified Backend

**Production-ready MERN + JWT + AI Orchestration Backend**

This backend orchestrates all FastAPI AI services into one unified intelligence platform for farmers.

---

## 🎯 Features

- ✅ JWT Authentication
- ✅ Farmer Profile Management
- ✅ Farm & Sensor Data Management
- ✅ AI Services Orchestration
- ✅ Unified Intelligence Endpoint
- ✅ Digital Twin Simulations
- ✅ Alert System
- ✅ RAG AI Assistant Proxy

---

## 🏗️ Architecture

```
Frontend (React Native)
        ↓
Node.js Backend (Port 5000)
        ↓
    ┌───┴───┐
    ↓       ↓
FastAPI    Demand-Supply
(8000)     (8001)
```

---

## 📦 Installation

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

Create `.env` file:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/agrosphere
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=30d
AI_SERVICE_URL=http://localhost:8000
DEMAND_SERVICE_URL=http://localhost:8001
API_TIMEOUT=30000
```

### 3. Start MongoDB

```bash
# Windows
mongod

# Linux/Mac
sudo systemctl start mongod
```

### 4. Start Backend

```bash
npm start
# or for development
npm run dev
```

---

## 📚 Documentation

### Quick Start

- **[API Quick Reference](API_QUICK_REFERENCE.md)** - One-page quick reference card
- **[Documentation Summary](API_DOCUMENTATION_SUMMARY.md)** - Overview and getting started guide

### Complete Documentation

- **[API Documentation](API_DOCUMENTATION.md)** - Complete API reference (40+ endpoints)
- **[Postman Collection](AgroSphere_Postman_Collection.json)** - Ready-to-import Postman collection
- **[Postman Setup Guide](POSTMAN_SETUP_GUIDE.md)** - Step-by-step Postman setup
- **[Frontend Integration Guide](FRONTEND_INTEGRATION_GUIDE.md)** - Code examples for frontend
- **[Documentation Checklist](API_DOCUMENTATION_CHECKLIST.md)** - Complete checklist for developers

---

## 🚀 API Endpoints

### Authentication

| Method | Endpoint             | Description         |
| ------ | -------------------- | ------------------- |
| POST   | `/api/auth/register` | Register new farmer |
| POST   | `/api/auth/login`    | Login farmer        |
| GET    | `/api/auth/me`       | Get current farmer  |

### Farm Management

| Method | Endpoint           | Description |
| ------ | ------------------ | ----------- |
| POST   | `/api/farm/create` | Create farm |
| GET    | `/api/farm/my`     | Get my farm |
| PUT    | `/api/farm/update` | Update farm |

### Hardware/Sensors

| Method | Endpoint                    | Description          |
| ------ | --------------------------- | -------------------- |
| POST   | `/api/hardware/sensor-data` | Store sensor reading |
| GET    | `/api/hardware/latest`      | Get latest reading   |
| GET    | `/api/hardware/history`     | Get sensor history   |

### Intelligence (AI Orchestration)

| Method | Endpoint                             | Description                 |
| ------ | ------------------------------------ | --------------------------- |
| POST   | `/api/intelligence/unified`          | **Unified Intelligence** ⭐ |
| POST   | `/api/intelligence/forecast`         | Price forecast              |
| POST   | `/api/intelligence/selling-decision` | SELL/HOLD decision          |
| POST   | `/api/intelligence/nearby-mandis`    | Nearby markets              |
| GET    | `/api/intelligence/commodities`      | List commodities            |
| GET    | `/api/intelligence/markets`          | List markets                |

### Digital Twin (What-If Simulator) ⭐ NEW!

| Method | Endpoint                           | Description                |
| ------ | ---------------------------------- | -------------------------- |
| POST   | `/api/digital-twin/simulate`       | **Run What-If Simulation** |
| GET    | `/api/digital-twin/history`        | Get simulation history     |
| GET    | `/api/digital-twin/simulation/:id` | Get simulation by ID       |
| POST   | `/api/digital-twin/compare`        | Compare simulations        |
| DELETE | `/api/digital-twin/simulation/:id` | Delete simulation          |

### AI Assistant

| Method | Endpoint               | Description        |
| ------ | ---------------------- | ------------------ |
| POST   | `/api/assistant/query` | Query AI assistant |

### Digital Twin

| Method | Endpoint                           | Description            |
| ------ | ---------------------------------- | ---------------------- |
| POST   | `/api/digital-twin/simulate`       | Run simulation         |
| GET    | `/api/digital-twin/history`        | Get simulation history |
| GET    | `/api/digital-twin/simulation/:id` | Get simulation by ID   |
| POST   | `/api/digital-twin/compare`        | Compare simulations    |
| DELETE | `/api/digital-twin/simulation/:id` | Delete simulation      |

### Alerts

| Method | Endpoint               | Description    |
| ------ | ---------------------- | -------------- |
| GET    | `/api/alerts`          | Get all alerts |
| PUT    | `/api/alerts/read/:id` | Mark as read   |
| POST   | `/api/alerts/create`   | Create alert   |

---

## 🧪 Testing Flow

### 1. Register Farmer

```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Ramesh Kumar",
  "phone": "9876543210",
  "password": "password123",
  "language": "en",
  "location": {
    "lat": 18.5204,
    "lon": 73.8567
  }
}
```

### 2. Login

```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "phone": "9876543210",
  "password": "password123"
}
```

**Response**: Save the `token`

### 3. Create Farm

```bash
POST http://localhost:5000/api/farm/create
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "area": 5,
  "soil": {
    "nitrogen": 45,
    "phosphorus": 30,
    "potassium": 25,
    "ph": 6.5,
    "moisture": 60
  },
  "irrigationType": "drip"
}
```

### 4. Send Sensor Data

```bash
POST http://localhost:5000/api/hardware/sensor-data
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "temperature": 28,
  "humidity": 65,
  "nitrogen": 45,
  "phosphorus": 30,
  "potassium": 25,
  "ph": 6.5,
  "moisture": 60
}
```

### 5. Get Unified Intelligence ⭐

```bash
POST http://localhost:5000/api/intelligence/unified
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "crop": "Onion",
  "mandi": "Pune",
  "storageCost": 100
}
```

**Response**: Complete unified intelligence with:

- Farm profile
- Hardware snapshot
- Price forecast
- Selling decision
- Nearby mandis
- Demand signal
- Climate risk

---

## 📊 Unified Intelligence Response

```json
{
  "success": true,
  "message": "Unified intelligence generated successfully",
  "data": {
    "farm_profile": {
      "area": 5,
      "soil": { "nitrogen": 45, "phosphorus": 30, "potassium": 25, "ph": 6.5, "moisture": 60 },
      "irrigation": "drip",
      "crop_history": []
    },
    "hardware_snapshot": {
      "temperature": 28,
      "humidity": 65,
      "soil_npk": { "nitrogen": 45, "phosphorus": 30, "potassium": 25 },
      "soil_ph": 6.5,
      "soil_moisture": 60,
      "last_updated": "2026-02-22T..."
    },
    "forecast_summary": {
      "success": true,
      "current_price": 2850.50,
      "predicted_peak": 3200.00,
      "trend": "up",
      "price_change_percent": 9.48,
      "avg_price_90d": 2985.30
    },
    "selling_decision": {
      "success": true,
      "recommendation": "HOLD",
      "confidence": 0.85,
      "expected_gain": 349.50,
      "reasoning": [...]
    },
    "nearby_best_mandi": {
      "success": true,
      "total_found": 5,
      "best_mandi": {...},
      "alternatives": [...]
    },
    "demand_signal": {
      "success": true,
      "prediction": {...},
      "trend": "increasing"
    },
    "climate_risk": {
      "temperature_risk": "low",
      "moisture_risk": "low",
      "overall_risk": "medium"
    },
    "metadata": {
      "mandi": "Pune",
      "commodity": "Onion",
      "timestamp": "2026-02-22T..."
    }
  }
}
```

---

## 🔐 Security

- Passwords hashed with bcrypt
- JWT token authentication
- Protected routes with middleware
- Input validation
- Error handling

---

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose)
- **Authentication**: JWT + bcrypt
- **HTTP Client**: Axios
- **Environment**: dotenv

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   └── aiConfig.js        # AI services config
│   ├── models/
│   │   ├── Farmer.js          # Farmer schema
│   │   ├── Farm.js            # Farm schema
│   │   ├── SensorReading.js   # Sensor data schema
│   │   ├── Simulation.js      # Digital twin schema
│   │   └── Alert.js           # Alert schema
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── farmController.js
│   │   ├── hardwareController.js
│   │   ├── intelligenceController.js
│   │   ├── assistantController.js
│   │   ├── digitalTwinController.js
│   │   └── alertController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── farmRoutes.js
│   │   ├── hardwareRoutes.js
│   │   ├── intelligenceRoutes.js
│   │   ├── assistantRoutes.js
│   │   ├── digitalTwinRoutes.js
│   │   └── alertRoutes.js
│   ├── middleware/
│   │   └── authMiddleware.js  # JWT protection
│   ├── services/
│   │   └── aiOrchestrator.js  # AI services orchestration
│   └── app.js                 # Express app
├── server.js                  # Server entry point
├── .env                       # Environment variables
├── .gitignore
├── package.json
└── README.md
```

---

## 🚦 Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error

---

## 🔄 Development

```bash
# Install dependencies
npm install

# Start development server (with nodemon)
npm run dev

# Start production server
npm start
```

---

## 🎯 Key Features

### 1. AI Orchestration

- Calls multiple AI services in parallel
- Combines responses into unified intelligence
- Handles service failures gracefully

### 2. Data Management

- Farmer profiles
- Farm details
- Sensor readings with history
- Simulation storage

### 3. Authentication

- JWT-based auth
- Password hashing
- Protected routes

### 4. Scalability

- Modular architecture
- Async/await throughout
- Error handling
- MongoDB indexing

---

## 📝 Notes

- Ensure MongoDB is running before starting
- Ensure FastAPI services are running (ports 8000, 8001)
- Use strong JWT_SECRET in production
- Configure CORS for production

---

## 🎉 Result

**This backend is the BRAIN of AgroSphere AI!**

It orchestrates all AI services and provides a single unified API for the frontend.

---

**Version**: 1.0.0  
**Status**: Production Ready  
**Last Updated**: February 22, 2026


### Farm Expense Tracking

Expense records are stored in MongoDB and scoped to the authenticated farmer. Send the JWT returned by login in the `Authorization: Bearer <token>` header.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/api/expenses` | Create an expense |
| GET | `/api/expenses?month=2026-12` | List expenses for a month |
| GET | `/api/expenses?month=2026-12&category=fertilizer&page=1&limit=25` | Filter and paginate expenses |
| GET | `/api/expenses/summary?month=2026-12` | Monthly totals by category |
| PUT | `/api/expenses/:id` | Update an expense owned by the farmer |
| DELETE | `/api/expenses/:id` | Delete an expense owned by the farmer |

Create request:

```json
{
  "amount": 1250.5,
  "category": "fertilizer",
  "description": "Organic fertilizer for north field",
  "date": "2026-12-08"
}
```

Supported categories: `seeds`, `fertilizer`, `labor`, `equipment`, `pesticide`, `irrigation`, `transport`, and `other`.

Month filters use `YYYY-MM`. List responses include pagination metadata; summary responses include a zero-filled category map and category counts. All list, update, delete, and summary queries are restricted to the authenticated farmer, so one farmer cannot access another farmer's expense records.
