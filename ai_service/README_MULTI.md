# Multi-Commodity Price Forecasting Model

90-day agricultural commodity price prediction for Mumbai & Pune region using XGBoost.

## Features

- Single unified model for multiple commodities and markets
- Supports 10 top commodities in Mumbai & Pune region
- Grouped feature engineering (lag/rolling features per commodity-market pair)
- Categorical encoding for commodities and markets
- 90-day recursive price predictions
- R² Score: 0.78 (MAE: 274.60)

## Supported Commodities

1. Cabbage
2. Coriander (Leaves)
3. Cauliflower
4. Onion
5. Brinjal
6. Cucumbar (Kheera)
7. Bottle gourd
8. Tomato
9. Bhindi (Ladies Finger)
10. Green Chilli

## Supported Markets

Mumbai, Pune, and 15 other markets in the region including:

- Baramati
- Indapur
- Junnar
- Khed
- Manchar
- Shirur
- Vashi New Mumbai
- And more...

## Quick Start

### Train Model

```bash
python ai_service/price_model_multi.py
```

This will:

- Load data from `data/price_forecasting/*.csv` (2015-2025)
- Filter for Maharashtra (Mumbai & Pune districts)
- Train single model for top 10 commodities
- Save model to `models/price_model.pkl`

### Use Prediction Function

```python
from ai_service.price_model_multi import predict_next_90_days

# Get 90-day predictions
predictions = predict_next_90_days(mandi='Pune', commodity='Onion')

# predictions is a list of dicts:
# [
#   {"date": "2026-02-23", "predicted_price": 1039.20},
#   ...
# ]
```

### Get Supported Options

```python
from ai_service.price_model_multi import get_supported_commodities, get_supported_markets

commodities = get_supported_commodities()
markets = get_supported_markets()
```

## Model Details

### Features Used

- `lag7`: Price 7 days ago (grouped by commodity-market)
- `lag30`: Price 30 days ago (grouped by commodity-market)
- `roll7`: 7-day rolling average (grouped)
- `roll30`: 30-day rolling average (grouped)
- `Arrivals`: Current arrivals quantity
- `arrival_lag7`: Arrivals 7 days ago (grouped)
- `month`: Month of year
- `day_of_year`: Day of year
- `commodity_encoded`: Encoded commodity ID
- `market_encoded`: Encoded market ID

### Model Configuration

- Algorithm: XGBoost Regressor
- Estimators: 150
- Max Depth: 6
- Learning Rate: 0.1
- Subsample: 0.8
- Colsample by tree: 0.8
- Train/Test Split: 80/20

### Performance Metrics

- MAE: 274.60 ₹
- RMSE: 588.63 ₹
- R² Score: 0.7788

## Files Generated

```
models/
├── price_model.pkl              # Trained XGBoost model
├── feature_columns.pkl          # Feature column names
├── commodity_encoder.pkl        # LabelEncoder for commodities
├── market_encoder.pkl           # LabelEncoder for markets
├── grouped_data.pkl            # Last 30 days per commodity-market
└── top_commodities.pkl         # List of supported commodities
```

## API Integration Example

```python
from ai_service.price_model_multi import predict_next_90_days

# Forecast API endpoint
@app.post("/price/forecast")
def forecast_price(mandi: str, commodity: str):
    try:
        predictions = predict_next_90_days(mandi, commodity)
        return {
            "success": True,
            "mandi": mandi,
            "commodity": commodity,
            "predictions": predictions
        }
    except ValueError as e:
        return {
            "success": False,
            "error": str(e)
        }
```

## Advantages Over Single-Commodity Model

✅ One model file instead of multiple  
✅ Scales easily to new commodities  
✅ No model registry needed  
✅ Cleaner backend architecture  
✅ Fast inference  
✅ Better generalization across commodities

## Data Requirements

- State: Maharashtra
- Districts: Mumbai, Pune
- Date range: 2015-2025 (11 years)
- Total records: ~691,000
- Training records: ~206,000 (after feature engineering)

## Requirements

```
pandas>=2.0.0
numpy>=1.24.0
scikit-learn>=1.3.0
xgboost>=2.0.0
joblib>=1.3.0
```

## Notes

- Lag features are computed within each commodity-market group
- Model uses temporal train-test split (no shuffling)
- Predictions are recursive (each prediction feeds into next)
- Negative prices are clamped to 0
- Model trained on 2015-2025 data for better quality
