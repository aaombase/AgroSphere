# 🌾 Demand-Supply Predictor Microservice Documentation

## Overview

The Demand-Supply Predictor is a FastAPI-based microservice that predicts future supply pressure and price direction for major agricultural crops using LSTM time-series models. It helps farmers make informed decisions about optimal selling times and market selection.

## Features

- Predicts supply pressure and price trends for 5 major crops:
  - 🧅 Onion
  - 🍅 Tomato
  - 🥔 Potato
  - 🌾 Wheat
  - 🍚 Rice
- Forecast horizon: 1-3 months
- Real LSTM models trained on historical mandi price data
- FastAPI-based REST API
- Production-ready with model caching

## Architecture

```
Frontend / Master Agent
         ↓
Demand-Supply Predictor (FastAPI)
         ↓
Crop-specific LSTM Models
         ↓
Predictions: supply pressure, price trend, recommendation
```

## Installation & Setup

### Prerequisites

- Python 3.10 or 3.11
- Windows/Linux/macOS
- Git

### Step 1: Create Virtual Environment

```bash
cd demand_supply_service
python -m venv venv_demand
```

### Step 2: Activate Virtual Environment

```bash
# Windows PowerShell
.\venv_demand\Scripts\activate

# Linux/Mac
source venv_demand/bin/activate
```

### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

Note: TensorFlow installation may take a few minutes.

### Step 4: Verify Data File

Ensure `Agriculture_price_dataset.csv` exists in the `demand_supply_service` folder.

## Running the Service

### Start the Server

```bash
python -m uvicorn main:app --reload --port 8001
```

The service will be available at:

- API: http://localhost:8001
- Swagger UI: http://localhost:8001/docs
- ReDoc: http://localhost:8001/redoc

## API Reference

### Endpoint: POST /predict

Predicts supply-demand dynamics and price trends for a specific crop and mandi.

#### Request Body

```json
{
  "crop": "Tomato",
  "mandi": "Akbarpur",
  "horizon_months": 2
}
```

#### Parameters

- `crop` (string, required): Crop name. Options: "Onion", "Tomato", "Potato", "Wheat", "Rice"
- `mandi` (string, required): Market name (must exist in dataset with sufficient historical data)
- `horizon_months` (integer, optional): Forecast horizon in months (1-3). Default: 3

#### Response

```json
{
  "crop": "Tomato",
  "mandi": "Akbarpur",
  "horizon_months": 2,
  "predicted_supply_proxy": [2311.32, 2368.37],
  "predicted_demand_proxy": [2080.18, 2131.54],
  "predicted_price": [2410.67, 2490.7],
  "market_trend": ["oversupply", "oversupply"],
  "price_direction": ["down", "down"],
  "recommendation": "Sell early / avoid holding inventory"
}
```

#### Response Fields

- `predicted_supply_proxy`: Array of supply pressure values (proxy based on price trends)
- `predicted_demand_proxy`: Array of demand estimates (90% of supply proxy)
- `predicted_price`: Array of predicted modal prices
- `market_trend`: Array indicating "oversupply" or "high_demand" for each month
- `price_direction`: Array indicating "up" or "down" price movement
- `recommendation`: Actionable advice based on market conditions

## Model Details

### Architecture

- Model Type: LSTM (Long Short-Term Memory)
- Framework: TensorFlow/Keras
- Training Data: Historical mandi price data (2023-2025)

### Features Used

- Modal Price (historical)
- Supply Proxy (7-day rolling mean of price)

### Model Files

Each crop has dedicated model files:

- `models/{crop}_model.h5`: Trained LSTM model
- `models/{crop}_scaler.pkl`: Feature scaler for normalization

### Training Approach

- Window size: 30 days of historical data
- Prediction: Next month's supply proxy and price
- Iterative forecasting for multi-month horizons

## Testing the Service

### Using cURL

```bash
curl -X POST "http://localhost:8001/predict" \
  -H "Content-Type: application/json" \
  -d '{"crop":"Tomato","mandi":"Akbarpur","horizon_months":2}'
```

### Using PowerShell

```powershell
$body = @{crop="Tomato"; mandi="Akbarpur"; horizon_months=2} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:8001/predict" -Method Post -Body $body -ContentType "application/json"
```

### Using Python

```python
import requests

response = requests.post(
    "http://localhost:8001/predict",
    json={
        "crop": "Tomato",
        "mandi": "Akbarpur",
        "horizon_months": 2
    }
)
print(response.json())
```

## Finding Valid Mandis

To find mandis with sufficient data for a specific crop:

```python
import pandas as pd

df = pd.read_csv('Agriculture_price_dataset.csv')
crop_data = df[df['Commodity'].str.lower() == 'tomato']
mandi_counts = crop_data.groupby('Market Name').size().sort_values(ascending=False)
print(mandi_counts.head(20))
```

### Top Mandis by Crop

#### Tomato

- Akbarpur (144 records)
- Ajuha (134 records)
- Aligarh (127 records)
- Ahirora (127 records)
- Alwar (F&V) (125 records)

## Common Issues & Solutions

### Issue: "Not enough recent data for this crop/mandi"

**Cause**: The mandi doesn't have sufficient historical data (minimum 30 days required).

**Solution**: Use a mandi with more data. Check available mandis using the script above.

### Issue: TensorFlow deserialization errors

**Cause**: Version mismatch or model loading issues.

**Solution**: Ensure `load_model(..., compile=False)` is used in `ml_model.py`.

### Issue: Slow first request

**Cause**: TensorFlow models load into memory on first call.

**Solution**: This is normal. Subsequent requests will be fast due to caching.

### Issue: Date parsing errors

**Cause**: Inconsistent date formats in the dataset.

**Solution**: The code uses `errors='coerce'` to handle this gracefully.

## Integration with AgroSphere AI

This service is designed to be called by the main AgroSphere AI system:

```python
import requests

def get_demand_supply_forecast(crop, mandi, months=2):
    response = requests.post(
        "http://localhost:8001/predict",
        json={
            "crop": crop,
            "mandi": mandi,
            "horizon_months": months
        }
    )
    return response.json()

# Use in decision engine
forecast = get_demand_supply_forecast("Tomato", "Akbarpur", 2)
if forecast["recommendation"] == "Sell early / avoid holding inventory":
    # Trigger selling workflow
    pass
```

## Performance Considerations

- First request: 2-5 seconds (model loading)
- Subsequent requests: <500ms
- Memory usage: ~500MB per loaded model
- Models are cached after first use

## Future Enhancements

1. **Real Arrivals Data**: Replace supply proxy with actual arrival quantities
2. **Weather Integration**: Add weather features (temperature, rainfall)
3. **NDVI Data**: Include vegetation health indices
4. **Multi-variate Models**: Incorporate more features for better accuracy
5. **Real-time Updates**: Periodic model retraining with latest data
6. **Confidence Intervals**: Add prediction uncertainty estimates

## Technical Stack

- **Framework**: FastAPI 0.129.2
- **ML Library**: TensorFlow 2.16.1
- **Data Processing**: Pandas, NumPy
- **Model Persistence**: Joblib, HDF5
- **Server**: Uvicorn

## File Structure

```
demand_supply_service/
├── main.py                          # FastAPI application
├── ml_model.py                      # Model loading and prediction logic
├── requirements.txt                 # Python dependencies
├── Agriculture_price_dataset.csv    # Historical price data
├── models/                          # Trained models
│   ├── onion_model.h5
│   ├── onion_scaler.pkl
│   ├── tomato_model.h5
│   ├── tomato_scaler.pkl
│   ├── potato_model.h5
│   ├── potato_scaler.pkl
│   ├── wheat_model.h5
│   ├── wheat_scaler.pkl
│   ├── rice_model.h5
│   └── rice_scaler.pkl
└── venv_demand/                     # Virtual environment
```

## API Health Check

The service automatically provides:

- OpenAPI documentation at `/docs`
- Alternative documentation at `/redoc`
- OpenAPI JSON schema at `/openapi.json`

## Deployment Notes

### Production Deployment

```bash
# Use production ASGI server
uvicorn main:app --host 0.0.0.0 --port 8001 --workers 4
```

### Docker Deployment

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]
```

## Support & Troubleshooting

For issues or questions:

1. Check the logs in the terminal where uvicorn is running
2. Verify the dataset is properly loaded
3. Ensure all model files exist in the `models/` directory
4. Check that the virtual environment is activated
5. Verify TensorFlow installation: `python -c "import tensorflow; print(tensorflow.__version__)"`

## License & Credits

This service uses:

- Historical mandi price data from Kaggle
- TensorFlow for deep learning
- FastAPI for REST API framework

---

**Status**: ✅ Production Ready
**Version**: 1.0.0
**Last Updated**: February 2026
