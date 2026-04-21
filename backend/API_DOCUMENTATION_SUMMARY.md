# API Documentation Summary

Complete guide to AgroSphere Backend API documentation and resources.

---

## 📚 Documentation Files

### 1. [API_DOCUMENTATION.md](API_DOCUMENTATION.md)

**Complete API Reference**

- All 8 endpoint groups documented
- Request/response examples for every endpoint
- Error response formats
- Pagination details
- Rate limiting information

**Use this for**: Understanding API structure, request/response formats, and endpoint details.

---

### 2. [AgroSphere_Postman_Collection.json](AgroSphere_Postman_Collection.json)

**Ready-to-Import Postman Collection**

- 40+ pre-configured API requests
- Auto-save token after login
- Environment variables setup
- Test scripts included

**Use this for**: Testing API endpoints, debugging, and API exploration.

---

### 3. [POSTMAN_SETUP_GUIDE.md](POSTMAN_SETUP_GUIDE.md)

**Step-by-Step Postman Setup**

- Import instructions
- Environment configuration
- Testing workflow
- Troubleshooting guide

**Use this for**: Setting up and using the Postman collection.

---

### 4. [FRONTEND_INTEGRATION_GUIDE.md](FRONTEND_INTEGRATION_GUIDE.md)

**Frontend Integration Examples**

- JavaScript/React Native code examples
- Common integration patterns
- Complete dashboard example
- Authentication flow
- Error handling

**Use this for**: Integrating API with frontend applications.

---

## 🎯 Quick Start Guide

### For Backend Developers

1. Read [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for complete API reference
2. Start backend: `npm run dev`
3. Test endpoints using Postman collection

### For Frontend Developers

1. Import [AgroSphere_Postman_Collection.json](AgroSphere_Postman_Collection.json) into Postman
2. Follow [POSTMAN_SETUP_GUIDE.md](POSTMAN_SETUP_GUIDE.md) to configure
3. Test all endpoints you need
4. Use [FRONTEND_INTEGRATION_GUIDE.md](FRONTEND_INTEGRATION_GUIDE.md) for code examples
5. Integrate into your app

### For QA/Testing

1. Import Postman collection
2. Follow testing workflow in [POSTMAN_SETUP_GUIDE.md](POSTMAN_SETUP_GUIDE.md)
3. Test all endpoints systematically
4. Report issues with request/response details

---

## 📊 API Overview

### Total Endpoints: 40+

| Category                  | Endpoints | Auth Required | Description                       |
| ------------------------- | --------- | ------------- | --------------------------------- |
| **Authentication**        | 4         | Mixed         | Register, login, profile          |
| **Farm Management**       | 3         | Yes           | Create, view, update farm         |
| **Hardware/Sensors**      | 3         | No            | Sensor data storage and retrieval |
| **Intelligence & Market** | 5         | No            | Price forecast, selling decisions |
| **IoT Integration**       | 8         | No            | Comprehensive farm analysis       |
| **Alerts**                | 4         | Yes           | Alert management                  |
| **AI Assistant**          | 1         | Yes           | AI-powered Q&A                    |
| **Digital Twin**          | 5         | Yes           | Farm simulations                  |

---

## 🔑 Key Features

### Public Endpoints (No Authentication)

- Sensor data (latest, history)
- Price forecasts
- Selling decisions
- Yield predictions
- Climate resilience scores
- Comprehensive analysis
- Commodities and markets lists

### Protected Endpoints (Authentication Required)

- User profile management
- Farm management
- Alerts
- AI Assistant
- Digital Twin simulations

---

## 🚀 Common Use Cases

### 1. Dashboard Display

**Endpoints needed**:

- `GET /api/hardware/latest` - Current sensor data
- `POST /api/iot-integration/analysis/yield-prediction` - Yield forecast
- `POST /api/intelligence/forecast` - Price forecast

**See**: [FRONTEND_INTEGRATION_GUIDE.md](FRONTEND_INTEGRATION_GUIDE.md) - Dashboard Example

---

### 2. User Registration & Login

**Endpoints needed**:

- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Get token
- `GET /api/auth/me` - Get profile

**See**: [POSTMAN_SETUP_GUIDE.md](POSTMAN_SETUP_GUIDE.md) - Testing Workflow

---

### 3. Farm Analysis

**Endpoints needed**:

- `POST /api/iot-integration/analysis/comprehensive` - Complete analysis
- `POST /api/iot-integration/analysis/climate-resilience` - Risk assessment
- `POST /api/intelligence/selling-decision` - Market recommendation

**See**: [API_DOCUMENTATION.md](API_DOCUMENTATION.md) - IoT Integration Section

---

### 4. Market Intelligence

**Endpoints needed**:

- `GET /api/intelligence/commodities` - Available crops
- `GET /api/intelligence/markets` - Available markets
- `POST /api/intelligence/forecast` - Price prediction
- `POST /api/intelligence/nearby-mandis` - Find markets

**See**: [API_DOCUMENTATION.md](API_DOCUMENTATION.md) - Intelligence Section

---

## 🔐 Authentication

### How It Works

1. **Register/Login** → Get JWT token
2. **Store token** → Save in AsyncStorage/localStorage
3. **Use token** → Add to Authorization header: `Bearer <token>`
4. **Token expires** → Re-login after 30 days

### Example

```javascript
// Login
const response = await fetch("http://localhost:5000/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});
const { data } = await response.json();
const token = data.token; // Save this

// Use token
const farmResponse = await fetch("http://localhost:5000/api/farm/my", {
  headers: { Authorization: `Bearer ${token}` },
});
```

---

## 📱 Response Format

### Success

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error

```json
{
  "success": false,
  "message": "Error description",
  "errors": [ ... ]
}
```

---

## 🛠️ Testing Workflow

### Step 1: Start Services

```bash
npm run dev
```

This starts:

- Backend (Port 5000)
- Unified Gateway (Port 9000)
- Yield Explainer (Port 8003)
- Climate Resilience (Port 8001)

### Step 2: Import Postman Collection

1. Open Postman
2. Import `AgroSphere_Postman_Collection.json`
3. Create environment with `base_url` = `http://localhost:5000`

### Step 3: Test Endpoints

1. **Authentication** → Register/Login (token auto-saved)
2. **Public APIs** → Test sensor, intelligence, IoT endpoints
3. **Protected APIs** → Test farm, alerts, digital twin

### Step 4: Integrate with Frontend

Use code examples from [FRONTEND_INTEGRATION_GUIDE.md](FRONTEND_INTEGRATION_GUIDE.md)

---

## 🐛 Troubleshooting

### Issue: "Connection refused"

**Solution**: Make sure backend is running (`npm run dev`)

### Issue: "Not authorized"

**Solution**:

1. Login first to get token
2. Check token is in Authorization header
3. Verify token hasn't expired

### Issue: "Service unavailable"

**Solution**: Check that all Python services are running:

- Unified Gateway (Port 9000)
- Yield Explainer (Port 8003)
- Climate Resilience (Port 8001)

### Issue: "Invalid request"

**Solution**:

1. Check request body format in [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
2. Verify all required fields are included
3. Check data types match documentation

---

## 📞 Support Resources

| Resource                                                       | Purpose                                         |
| -------------------------------------------------------------- | ----------------------------------------------- |
| [API_DOCUMENTATION.md](API_DOCUMENTATION.md)                   | Complete API reference                          |
| [POSTMAN_SETUP_GUIDE.md](POSTMAN_SETUP_GUIDE.md)               | Postman setup and testing                       |
| [FRONTEND_INTEGRATION_GUIDE.md](FRONTEND_INTEGRATION_GUIDE.md) | Frontend code examples                          |
| Backend logs                                                   | Check console output when running `npm run dev` |

---

## 🎯 Next Steps

### For Hackathon Demo

1. ✅ Import Postman collection
2. ✅ Test all critical endpoints
3. ✅ Integrate with frontend
4. ✅ Test end-to-end flow
5. ✅ Prepare demo data

### For Production

1. Update `base_url` to production URL
2. Use HTTPS
3. Implement proper error handling
4. Add loading states
5. Cache data for offline support
6. Implement refresh mechanisms

---

## 📊 Endpoint Priority for Frontend

### High Priority (Must Have)

1. `POST /api/auth/login` - User authentication
2. `GET /api/hardware/latest` - Current sensor data
3. `POST /api/iot-integration/analysis/yield-prediction` - Yield forecast
4. `POST /api/intelligence/forecast` - Price forecast
5. `POST /api/intelligence/selling-decision` - Market recommendation

### Medium Priority (Should Have)

6. `POST /api/auth/register` - User registration
7. `POST /api/farm/create` - Farm setup
8. `POST /api/iot-integration/analysis/comprehensive` - Complete analysis
9. `GET /api/alerts` - User alerts
10. `POST /api/intelligence/nearby-mandis` - Find markets

### Low Priority (Nice to Have)

11. `POST /api/digital-twin/simulate` - What-if scenarios
12. `POST /api/assistant/query` - AI assistant
13. `GET /api/hardware/history` - Historical data
14. `POST /api/digital-twin/compare` - Compare scenarios

---

## 🎉 Summary

You now have:

- ✅ Complete API documentation
- ✅ Ready-to-use Postman collection
- ✅ Step-by-step setup guides
- ✅ Frontend integration examples
- ✅ Testing workflows
- ✅ Troubleshooting guides

**Everything you need to integrate AgroSphere Backend API!**

---

**Last Updated**: February 28, 2024
**Version**: 2.0.0
**Status**: Production Ready
