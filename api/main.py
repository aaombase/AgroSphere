from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict
import sys
import os
import time
from pathlib import Path

# Add project root and ai_service to path
sys.path.insert(0, str(Path(__file__).parent.parent))
sys.path.insert(0, str(Path(__file__).parent.parent / "ai_service"))

# Initialize placeholders
predict_next_90_days = None
get_supported_commodities = None
get_supported_markets = None
SellingEngine = None
MandiIntelligence = None
RAGService = None
ndvi_router = None

# Import AI modules individually
try:
    from ai_service.price_model_multi import (
        predict_next_90_days as predict_f,
        get_supported_commodities as get_comm_f,
        get_supported_markets as get_market_f
    )
    predict_next_90_days = predict_f
    get_supported_commodities = get_comm_f
    get_supported_markets = get_market_f
except Exception as e:
    print(f"⚠️ Warning: price_model_multi could not be imported: {e}")

try:
    from ai_service.selling_engine import SellingEngine as SE
    SellingEngine = SE
except Exception as e:
    print(f"⚠️ Warning: selling_engine could not be imported: {e}")

try:
    from ai_service.mandi_intelligence import MandiIntelligence as MI
    MandiIntelligence = MI
except Exception as e:
    print(f"⚠️ Warning: mandi_intelligence could not be imported: {e}")

try:
    from ai_service.rag_service import RAGService as RS
    RAGService = RS
except Exception as e:
    print(f"⚠️ Warning: rag_service could not be imported: {e}")

try:
    from ai_service.ndvi_api_endpoints import router as n_router
    ndvi_router = n_router
except Exception as e:
    print(f"⚠️ Warning: ndvi_api_endpoints could not be imported: {e}")

# Define constant lists if they couldn't be imported
VEGETABLES = ["Onion", "Tomato", "Potato", "Brinjal", "Cabbage", "Cauliflower", "Green Chilli", "Bhindi", "Capsicum", "Bottle Gourd"]
STAPLES = ["Wheat", "Rice", "Maize", "Soybean", "Gram", "Tur", "Jowar", "Bajra"]

app = FastAPI(
    title="AgroSphere AI - Core Service",
    description="Main AI intelligence service for price forecasting and market insights",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Root endpoint
@app.get("/")
async def root():
    return {
        "service": "AgroSphere AI Core Service",
        "status": "operational",
        "version": "1.0.0"
    }

# Health check
@app.get("/api/v1/health")
async def health():
    return {
        "status": "healthy",
        "timestamp": time.time(),
        "version": "1.0.0"
    }

# Commodity and Market lists
@app.get("/api/v1/commodities")
async def get_commodities_api():
    try:
        if get_supported_commodities:
            all_comm = get_supported_commodities()
            # Split into vegetables and staples for backwards compatibility with tests
            v = [c for c in all_comm if c in VEGETABLES]
            s = [c for c in all_comm if c in STAPLES]
            other = [c for c in all_comm if c not in VEGETABLES and c not in STAPLES]
            return {
                "success": True,
                "total": len(all_comm),
                "vegetables": v + other,
                "staples": s
            }
        return {
            "success": True, 
            "total": len(VEGETABLES) + len(STAPLES), 
            "vegetables": VEGETABLES, 
            "staples": STAPLES
        }
    except:
        return {"success": True, "total": 0, "vegetables": [], "staples": []}

@app.get("/api/v1/markets")
async def get_markets_api():
    try:
        if get_supported_markets:
            markets = get_supported_markets()
            return {
                "success": True,
                "total": len(markets),
                "markets": markets
            }
        return {"success": True, "total": 0, "markets": []}
    except:
        return {"success": True, "total": 0, "markets": []}

@app.get("/api/v1/models")
async def get_models():
    return {
        "price_forecasting": "XGBoost Multi-Commodity (90-day)",
        "selling_engine": "Rule-based optimization",
        "mandi_intelligence": "Geospatial proximity matching",
        "assistant": "RAG-based Agri-Knowledge"
    }

# --- Price Forecasting ---

class ForecastRequest(BaseModel):
    mandi: str = Field(..., example="Pune")
    commodity: str = Field(..., example="Onion")
    model_type: Optional[str] = "baseline"

@app.post("/api/v1/forecast")
async def forecast_price(req: ForecastRequest):
    if not predict_next_90_days:
        raise HTTPException(status_code=503, detail="Prediction service unavailable")
    try:
        predictions = predict_next_90_days(req.mandi, req.commodity)
        
        # Calculate summary
        start_price = predictions[0]['predicted_price']
        end_price = predictions[-1]['predicted_price']
        avg_price = sum(p['predicted_price'] for p in predictions) / len(predictions)
        prices = [p['predicted_price'] for p in predictions]
        
        return {
            "success": True,
            "mandi": req.mandi,
            "commodity": req.commodity,
            "predictions": predictions,
            "summary": {
                "start_price": round(start_price, 2),
                "end_price": round(end_price, 2),
                "avg_price": round(avg_price, 2),
                "min_price": round(min(prices), 2),
                "max_price": round(max(prices), 2),
                "trend": "up" if end_price > start_price else "down",
                "price_change_percent": round(((end_price - start_price) / start_price) * 100, 2)
            },
            "data": {
                "current_price": round(start_price, 2),
                "predicted_peak": round(max(prices), 2)
            }
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/v1/forecast/{mandi}/{commodity}")
async def forecast_price_get(mandi: str, commodity: str, days: int = 90):
    if not predict_next_90_days:
        raise HTTPException(status_code=503, detail="Prediction service unavailable")
    try:
        predictions = predict_next_90_days(mandi, commodity)
        return {
            "success": True,
            "mandi": mandi,
            "commodity": commodity,
            "predictions": predictions[:days]
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- Selling Decision ---

class SellingRequest(BaseModel):
    mandi: str
    commodity: str
    storage_cost: float = 0
    threshold_percent: float = 5.0

@app.post("/api/v1/selling/decision")
async def selling_decision_api(req: SellingRequest):
    if not SellingEngine:
        raise HTTPException(status_code=503, detail="Selling engine unavailable")
    try:
        engine = SellingEngine()
        decision = engine.get_selling_decision(
            mandi=req.mandi,
            commodity=req.commodity,
            storage_cost=req.storage_cost,
            threshold_percent=req.threshold_percent
        )
        return {
            "success": True,
            "decision": decision
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- Mandi Intelligence ---

class NearbyRequest(BaseModel):
    lat: float
    lon: float
    commodity: str
    radius_km: float = 150
    limit: int = 5

@app.post("/api/v1/mandi/nearby")
async def nearby_mandis_api(req: NearbyRequest):
    if not MandiIntelligence:
        raise HTTPException(status_code=503, detail="Mandi intelligence unavailable")
    try:
        intel = MandiIntelligence()
        mandis = intel.get_nearby_mandis(
            user_lat=req.lat,
            user_lon=req.lon,
            commodity=req.commodity,
            radius_km=req.radius_km,
            limit=req.limit
        )
        return {
            "success": True,
            "total_found": len(mandis),
            "mandis": mandis
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- RAG Assistant ---

class AssistantRequest(BaseModel):
    query: str
    language: str = "en"

@app.post("/api/v1/assistant/query")
async def assistant_query_api(req: AssistantRequest):
    if not RAGService:
        # Fallback if RAG is not working
        return {
            "success": True,
            "data": {
                "answer": "RAG service is currently unavailable. Please try again later.",
                "sources": []
            }
        }
    try:
        rag = RAGService()
        result = rag.search(req.query, top_k=3)
        
        answer = f"Based on agricultural data: {result[0]['content'][:200]}..." if result else "I'm sorry, I couldn't find specific information on that."
        
        return {
            "success": True,
            "data": {
                "answer": answer,
                "sources": [r['source'] for r in result] if result else []
            }
        }
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

# Include NDVI router
if ndvi_router:
    app.include_router(ndvi_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
