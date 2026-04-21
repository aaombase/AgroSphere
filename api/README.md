# FastAPI Backend for Price Forecasting

REST API for agricultural commodity price forecasting.

## 🚀 Quick Start

```bash
# Start server
uvicorn api.main:app --reload --host 0.0.0.0 --port 8000
```

Access at: http://localhost:8000

## 📡 Endpoints

- `GET /api/v1/health` - Health check
- `GET /api/v1/commodities` - Get all commodities
- `GET /api/v1/markets` - Get all markets
- `POST /api/v1/forecast` - Forecast prices
- `GET /api/v1/forecast/{mandi}/{commodity}` - Forecast prices (GET)

## 📖 Documentation

- Interactive docs: http://localhost:8000/docs
- Full guide: `../API_DOCUMENTATION.md`
- React Native: `../REACT_NATIVE_INTEGRATION.md`

## 🧪 Testing

```bash
python test_api.py
```

## 📊 Features

- 16 commodities (vegetables + staples)
- 18 markets (Mumbai & Pune)
- 90-day forecasting
- 83.66% accuracy
- CORS enabled for React Native
- Automatic error handling
- Request/response validation

## 🔌 React Native Integration

```javascript
import axios from "axios";

const api = axios.create({
  baseURL: "http://10.0.2.2:8000/api/v1", // Android emulator
});

const forecast = await api.post("/forecast", {
  mandi: "Pune",
  commodity: "Onion",
});
```

See `REACT_NATIVE_INTEGRATION.md` for complete guide.
