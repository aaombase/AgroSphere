# main.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from ml_model import predict_demand_supply

app = FastAPI(title="Demand–Supply Predictor Microservice")

class Req(BaseModel):
    crop: str
    mandi: str
    horizon_months: int = 3

@app.post("/predict")
def predict(req: Req):
    try:
        out = predict_demand_supply(req.crop, req.mandi, req.horizon_months)
        recommendation = (
            "Sell early / avoid holding inventory"
            if "oversupply" in out["market_trend"]
            else "Hold or stagger selling for better prices"
        )
        return {
            "crop": req.crop,
            "mandi": req.mandi,
            "horizon_months": req.horizon_months,
            **out,
            "recommendation": recommendation
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))