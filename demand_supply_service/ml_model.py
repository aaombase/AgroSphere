# ml_model.py
import tensorflow as tf
import numpy as np
import joblib
import pandas as pd

MODELS = {
    "onion": ("models/onion_model.h5", "models/onion_scaler.pkl"),
    "tomato": ("models/tomato_model.h5", "models/tomato_scaler.pkl"),
    "potato": ("models/potato_model.h5", "models/potato_scaler.pkl"),
    "wheat": ("models/wheat_model.h5", "models/wheat_scaler.pkl"),
    "rice": ("models/rice_model.h5", "models/rice_scaler.pkl"),
}

_loaded = {}

def load_for_crop(crop: str):
    crop = crop.lower()
    if crop not in MODELS:
        raise ValueError(f"Unsupported crop: {crop}")
    if crop not in _loaded:
        model_path, scaler_path = MODELS[crop]
        model = tf.keras.models.load_model(model_path, compile=False)  # FIX
        scaler = joblib.load(scaler_path)
        _loaded[crop] = (model, scaler)
    return _loaded[crop]

def get_recent_window(crop: str, mandi: str, csv_path="Agriculture_price_dataset.csv", window=30):
    df = pd.read_csv(csv_path)

    # Map your dataset columns
    df = df.rename(columns={
        "Price Date": "date",
        "Commodity": "crop",
        "Market Name": "mandi",
        "Modal_Price": "price"
    })

    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df = df.dropna(subset=["date", "price"])
    df = df.sort_values("date")

    # Recreate supply proxy used in training
    df["supply_proxy"] = (
        df.groupby(["crop", "mandi"])["price"]
          .transform(lambda x: x.rolling(7, min_periods=1).mean())
    )

    sub = df[(df["crop"].str.lower() == crop.lower()) & (df["mandi"] == mandi)].tail(window)
    if len(sub) < window:
        raise ValueError("Not enough recent data for this crop/mandi.")
    return sub[["supply_proxy", "price"]].values

def predict_demand_supply(crop: str, mandi: str, horizon_months: int = 3):
    model, scaler = load_for_crop(crop)

    window = get_recent_window(crop, mandi)
    scaled = scaler.transform(window)
    cur = np.expand_dims(scaled, axis=0)

    preds = []
    for _ in range(horizon_months):
        nxt = model.predict(cur, verbose=0)[0]
        preds.append(nxt)
        cur = np.append(cur[:, 1:, :], [[nxt]], axis=1)

    preds = scaler.inverse_transform(np.array(preds))
    supply_proxy = preds[:, 0].tolist()
    price = preds[:, 1].tolist()

    # Simple demand proxy
    demand_proxy = [max(0.0, s * 0.9) for s in supply_proxy]

    trend = ["oversupply" if s > d else "high_demand" for s, d in zip(supply_proxy, demand_proxy)]
    price_dir = ["down" if t == "oversupply" else "up" for t in trend]

    return {
        "predicted_supply_proxy": supply_proxy,
        "predicted_demand_proxy": demand_proxy,
        "predicted_price": price,
        "market_trend": trend,
        "price_direction": price_dir
    }