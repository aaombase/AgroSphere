# Postman Collection Setup Guide

## Quick Start

### 1. Import Collection

1. Open Postman
2. Click **Import** button (top left)
3. Select **File** tab
4. Choose `AgroSphere_Postman_Collection.json`
5. Click **Import**

### 2. Create Environment

1. Click **Environments** (left sidebar)
2. Click **+** to create new environment
3. Name it: `AgroSphere Local`
4. Add these variables:

| Variable | Initial Value | Current Value |
|----------|--------------|---------------|
| `base_url` | `http://localhost:5000` | `http://localhost:5000` |
| `token` | (leave empty) | (leave empty) |
| `farmer_id` | (leave empty) | (leave empty) |
| `farm_id` | (leave empty) | (leave empty) |

5. Click **Save**
6. Select `AgroSphere Local` from environment dropdown (top right)

### 3. Test the API

#### Step 1: Register or Login

1. Open **1. Authentication** folder
2. Run **Register User** (or **Login** if already registered)
3. The `token` will be automatically saved to your environment
4. You're now authenticated for protected endpoints!

#### Step 2: Test Public Endpoints (No Auth Required)

Try these endpoints without authentication:

- **3. Hardware & Sensors** → Get Latest Reading
- **4. Intelligence & Market** → Get Commodities List
- **4. Intelligence & Market** → Get Markets List
- **5. IoT Integration** → Get Hardware Status

#### Step 3: Test Protected Endpoints (Auth Required)

These require the token from login:

- **2. Farm Management** → Create Farm
- **6. Alerts** → Get Alerts
- **7. AI Assistant** → Query Assistant
- **8. Digital Twin** → Run Simulation

---

## Collection Structure

### 1. Authentication
- Register User (auto-saves token)
- Login (auto-saves token)
- Get Current User
- Update Profile

### 2. Farm Management
- Create Farm (auto-saves farm_id)
- Get My Farm
- Update Farm

### 3. Hardware & Sensors (Public)
- Store Sensor Data
- Get Latest Reading
- Get Sensor History

### 4. Intelligence & Market (Public)
- Get Commodities List
- Get Markets List
- Get Price Forecast
- Get Selling Decision
- Get Nearby Mandis

### 5. IoT Integration (Public)
- Get Hardware Status
- Get Latest Sensor Data
- Get Yield Prediction
- Get Climate Resilience Score
- Get Comprehensive Analysis
- Get Price Forecast (IoT)
- Get Selling Decision (IoT)
- Get Nearby Mandis (IoT)

### 6. Alerts (Auth Required)
- Get Alerts
- Mark Alert as Read
- Mark All Alerts as Read
- Create Alert

### 7. AI Assistant (Auth Required)
- Query Assistant

### 8. Digital Twin (Auth Required)
- Run Simulation
- Get Simulation History
- Get Simulation by ID
- Compare Simulations
- Delete Simulation

---

## Auto-Save Features

The collection includes test scripts that automatically save important values:

- **After Register/Login**: Saves `token` and `farmer_id`
- **After Create Farm**: Saves `farm_id`

These values are used in subsequent requests automatically via `{{token}}`, `{{farmer_id}}`, etc.

---

## Testing Workflow

### For Frontend Developers

1. **Start Backend**: Run `npm run dev` in project root
2. **Test Authentication**:
   - Register → Login → Get Current User
3. **Test Public APIs** (no auth needed):
   - Hardware endpoints
   - Intelligence endpoints
   - IoT Integration endpoints
4. **Test Protected APIs** (with token):
   - Farm Management
   - Alerts
   - AI Assistant
   - Digital Twin

### Example Test Flow

```
1. Register User
   ↓
2. Login (token saved automatically)
   ↓
3. Create Farm (farm_id saved automatically)
   ↓
4. Get Latest Sensor Data (public)
   ↓
5. Get Yield Prediction (public)
   ↓
6. Get Price Forecast (public)
   ↓
7. Run Digital Twin Simulation (protected)
   ↓
8. Get Alerts (protected)
```

---

## Common Issues

### Issue: "Not authorized, token missing"

**Solution**: 
1. Run **Login** request first
2. Check that `{{token}}` variable is set in environment
3. Verify environment is selected (top right dropdown)

### Issue: "Cannot read property '_id' of undefined"

**Solution**: 
1. Create a farm first using **Create Farm**
2. The `farm_id` will be saved automatically

### Issue: "Connection refused"

**Solution**: 
1. Make sure backend is running: `npm run dev`
2. Check that services are on correct ports:
   - Backend: http://localhost:5000
   - Unified Gateway: http://localhost:9000
   - Yield Explainer: http://localhost:8003
   - Climate Resilience: http://localhost:8001

---

## Environment Variables Reference

| Variable | Description | Set By |
|----------|-------------|--------|
| `base_url` | Backend API URL | Manual |
| `token` | JWT authentication token | Auto (after login) |
| `farmer_id` | Current user ID | Auto (after login) |
| `farm_id` | Current farm ID | Auto (after create farm) |

---

## API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": [ ... ]
}
```

---

## Rate Limiting

- **Public endpoints**: 100 requests per 15 minutes per IP
- **Authenticated endpoints**: 1000 requests per 15 minutes per user

---

## Support

For issues or questions:
- Check `API_DOCUMENTATION.md` for detailed endpoint documentation
- Review backend logs when running `npm run dev`
- Verify all services are running (Backend, Gateway, Yield, Climate)

---

## Production Deployment

When deploying to production:

1. Create new environment: `AgroSphere Production`
2. Update `base_url` to production URL
3. Use HTTPS: `https://your-domain.com`
4. Keep token secure and never commit to git

---

**Last Updated**: February 28, 2024
