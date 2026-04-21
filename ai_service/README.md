# Price Forecasting Model

90-day agricultural commodity price prediction using XGBoost.

## Features

- Loads and merges historical price data from multiple years
- Creates lag features (7-day, 30-day) and rolling averages
- Trains XGBoost regression model
- Predicts next 90 days of Modal_Price
- Saves trained model for reuse

## Quick Start

### Train Model

```bash
python ai_service/price_model.py
```

This will:

- Load data from `data/price_forecasting/*.csv`
- Train model for Wheat in Dahod market
- Save model to `models/price_model.pkl`

### Use Prediction Function

```python
from ai_service.price_model import predict_next_90_days

# Get 90-day predictions
predictions = predict_next_90_days(mandi='Dahod', commodity='Wheat')

# predictions is a list of dicts:
# [
#   {"date": "2026-02-23", "predicted_price": 3009.66},
#   ...
# ]
```

## Model Details

### Features Used

- `lag7`: Price 7 days ago
- `lag30`: Price 30 days ago
- `roll7`: 7-day rolling average
- `roll30`: 30-day rolling average
- `Arrivals`: Current arrivals quantity
- `arrival_lag7`: Arrivals 7 days ago
- `month`: Month of year
- `day_of_year`: Day of year

### Model Configuration

- Algorithm: XGBoost Regressor
- Estimators: 100
- Max Depth: 5
- Learning Rate: 0.1
- Train/Test Split: 80/20

## Files Generated

```
models/
├── price_model.pkl          # Trained XGBoost model
├── feature_columns.pkl      # Feature column names
└── last_data.pkl           # Last 30 days for prediction
```

## Customization

To train for different commodity/market:

```python
from ai_service.price_model import PriceForecastModel

model = PriceForecastModel()
model.train_model(commodity='Onion', mandi='Mumbai')
model.save_model()
```

## Requirements

- pandas
- numpy
- scikit-learn
- xgboost
- joblib
