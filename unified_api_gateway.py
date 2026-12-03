"""
Unified API Gateway
===================
Centralized FastAPI service providing unified access to all microservices

Services Integrated:
1. TerraVitals Engine (Port 8000) - Farm health analysis
2. Climate Resilience (Port 8001) - Climate resilience scoring
3. Yield Explainer (Port 8003) - Farmer-friendly yield predictions
4. Plant Disease Detection - Disease identification from images
5. Demand-Supply Predictor - Market demand/supply forecasting
6. NDVI Data Collection - Satellite vegetation data
7. RAG Service - Agricultural Q&A
8. Mandi Intelligence - Nearby market price comparison
9. Price Forecasting - Advanced price predictions
10. Selling Engine - Optimal selling decisions

Author: Karan Salvi
Date: February 27, 2026
"""

import asyncio
import os
import sys
import httpx
import logging
from pathlib import Path
from typing import Dict, List, Optional, Any
from datetime import datetime

from fastapi import FastAPI, HTTPException, File, UploadFile, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============================================================================
# SERVICE CONFIGURATION
# ============================================================================

SERVICE_URLS = {
    "terra_vitals": os.getenv("TERRA_VITALS_URL", "http://localhost:8000"),
    "climate_resilience": os.getenv("CLIMATE_RESILIENCE_URL", "http://localhost:8001"),
    "yield_explainer": os.getenv("YIELD_EXPLAINER_URL", "http://localhost:8003"),
    "plant_disease": os.getenv("PLANT_DISEASE_URL", "http://localhost:8004"),
    "demand_supply": os.getenv("DEMAND_SUPPLY_URL", "http://localhost:8005"),
}

# Hardware endpoint
HARDWARE_ENDPOINT = os.getenv(
    "HARDWARE_ENDPOINT",
    "https://mamie-prognosticable-chadwick.ngrok-free.dev/api/sensor-data"
)

# ============================================================================
# FASTAPI APP INITIALIZATION
# ============================================================================

app = FastAPI(
    title="Unified Agricultural Intelligence API Gateway",
    description="Centralized API providing access to all agricultural AI services",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware
# Set CORS_ALLOWED_ORIGINS to a comma-separated list of trusted browser origins.
# Keep the defaults limited to local development; production deployments must
# explicitly configure their frontend origins instead of accepting every site.
DEFAULT_CORS_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:8081",
]
CORS_ALLOWED_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "CORS_ALLOWED_ORIGINS", ",".join(DEFAULT_CORS_ORIGINS)
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

# ============================================================================
# REQUEST/RESPONSE MODELS
# ============================================================================

class HealthResponse(BaseModel):
    status: str
    version: str
    timestamp: str
    services: Dict[str, str]
    hardware_status: str

class SensorData(BaseModel):
    temperature_celsius: Optional[float] = None
    humidity_percent: Optional[float] = None
    soil_moisture_percent: Optional[float] = None
    ph: Optional[float] = None
    nitrogen_mg_kg: Optional[float] = None
    phosphorus_mg_kg: Optional[float] = None
    potassium_mg_kg: Optional[float] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class TerraVitalsRequest(BaseModel):
    sensor_data: Optional[SensorData] = None
    crop_type: str = Field(default="wheat", description="wheat, rice, maize, tomato, onion")
    field_size_acres: float = Field(default=1.0, ge=0.1, le=1000)
    use_hardware: bool = Field(default=True, description="Auto-fetch from hardware if available")

class ClimateResilienceRequest(BaseModel):
    sensor_data: Optional[SensorData] = None
    crop_type: str
    region: str
    field_size_acres: float = Field(default=1.0)
    use_hardware: bool = Field(default=True)

class YieldPredictionRequest(BaseModel):
    region: str
    crop: str
    sensor_data: Optional[SensorData] = None
    language: str = Field(default="en", description="en, hi, mr")
    use_hardware: bool = Field(default=True)

class PriceForecastRequest(BaseModel):
    commodity: str
    market: str
    days: int = Field(default=90, ge=1, le=365)

class SellingDecisionRequest(BaseModel):
    commodity: str
    market: str
    current_price: float
    quantity_kg: float

class NearbyMandisRequest(BaseModel):
    latitude: float
    longitude: float
    commodity: str
    radius_km: float = Field(default=50, ge=1, le=200)

class DemandSupplyRequest(BaseModel):
    crop: str
    mandi: str
    horizon_months: int = Field(default=3, ge=1, le=12)

class NDVICollectionRequest(BaseModel):
    latitude: float
    longitude: float
    commodity: str
    market: str
    start_date: str
    end_date: str
    area_km: float = Field(default=10.0)
    interval_days: int = Field(default=7)

class RAGQueryRequest(BaseModel):
    query: str
    top_k: int = Field(default=5, ge=1, le=20)
    language: str = Field(default="en")

class ComprehensiveAnalysisRequest(BaseModel):
    crop_type: str
    region: str
    field_size_acres: float = Field(default=1.0)
    use_hardware: bool = Field(default=True)
    language: str = Field(default="en")

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

async def fetch_hardware_data() -> Optional[Dict]:
    """Fetch latest sensor data from hardware endpoint"""
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(HARDWARE_ENDPOINT)
            if response.status_code == 200:
                data = response.json()
                logger.info("✅ Hardware data fetched successfully")
                return data
            else:
                logger.warning(f"⚠️ Hardware returned status {response.status_code}")
                return None
    except Exception as e:
        logger.warning(f"⚠️ Hardware fetch failed: {e}")
        return None

def transform_hardware_to_sensor_data(hardware_data: Dict) -> SensorData:
    """Transform hardware data format to SensorData model"""
    return SensorData(
        temperature_celsius=hardware_data.get("temperature_celsius"),
        humidity_percent=hardware_data.get("humidity_percent"),
        soil_moisture_percent=hardware_data.get("soil_moisture_percent"),
        ph=hardware_data.get("ph"),
        nitrogen_mg_kg=hardware_data.get("npk", {}).get("nitrogen_mg_kg"),
        phosphorus_mg_kg=hardware_data.get("npk", {}).get("phosphorus_mg_kg"),
        potassium_mg_kg=hardware_data.get("npk", {}).get("potassium_mg_kg"),
        latitude=hardware_data.get("location", {}).get("latitude"),
        longitude=hardware_data.get("location", {}).get("longitude"),
    )

async def check_service_health(service_name: str, url: str) -> str:
    """Check if a service is available"""
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            response = await client.get(f"{url}/health")
            if response.status_code == 200:
                return "healthy"
            return "unhealthy"
    except:
        return "unavailable"

# ============================================================================
# ROOT & HEALTH ENDPOINTS
# ============================================================================

@app.get("/")
async def root():
    """API Gateway information"""
    return {
        "service": "Unified Agricultural Intelligence API Gateway",
        "version": "1.0.0",
        "description": "Centralized access to all agricultural AI services",
        "endpoints": {
            "health": "/health",
            "hardware": "/hardware/*",
            "terra_vitals": "/terra-vitals/*",
            "climate": "/climate/*",
            "yield": "/yield/*",
            "disease": "/disease/*",
            "market": "/market/*",
            "intelligence": "/intelligence/*",
            "comprehensive": "/comprehensive/*",
            "docs": "/docs"
        },
        "integrated_services": [
            "TerraVitals Engine",
            "Climate Resilience",
            "Yield Explainer",
            "Plant Disease Detection",
            "Demand-Supply Predictor",
            "NDVI Data Collection",
            "RAG Service",
            "Mandi Intelligence",
            "Price Forecasting",
            "Selling Engine"
        ]
    }

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Comprehensive health check for all services"""
    
    # Probe services concurrently so one slow dependency does not delay every
    # subsequent probe. Hardware is reported separately because it is optional.
    service_names = list(SERVICE_URLS)
    service_results = await asyncio.gather(
        *(
            check_service_health(name, SERVICE_URLS[name])
            for name in service_names
        )
    )
    service_status = dict(zip(service_names, service_results))

    hardware_data = await fetch_hardware_data()
    hardware_status = "available" if hardware_data else "unavailable"
    overall_status = (
        "healthy"
        if all(status == "healthy" for status in service_status.values())
        else "degraded"
    )

    return HealthResponse(
        status=overall_status,
        version="1.0.0",
        timestamp=datetime.now().astimezone().isoformat(),
        services=service_status,
        hardware_status=hardware_status
    )

# ============================================================================
# HARDWARE ENDPOINTS
# ============================================================================

@app.get("/hardware/latest")
async def get_hardware_data():
    """Get latest sensor data from hardware"""
    data = await fetch_hardware_data()
    if not data:
        raise HTTPException(status_code=503, detail="Hardware data unavailable")
    return {"success": True, "data": data}

@app.get("/hardware/status")
async def hardware_status():
    """Check hardware availability"""
    data = await fetch_hardware_data()
    return {
        "available": data is not None,
        "endpoint": HARDWARE_ENDPOINT,
        "last_check": datetime.now().isoformat()
    }

# ============================================================================
# TERRAVITALS ENDPOINTS
# ============================================================================

@app.post("/terra-vitals/analyze")
async def terra_vitals_analysis(request: TerraVitalsRequest):
    """
    Comprehensive farm health analysis using TerraVitals Engine
    Auto-fetches hardware data if use_hardware=True
    """
    try:
        # Fetch hardware data if requested
        sensor_data = request.sensor_data
        if request.use_hardware and not sensor_data:
            hardware_data = await fetch_hardware_data()
            if hardware_data:
                sensor_data = transform_hardware_to_sensor_data(hardware_data)
                logger.info("Using hardware sensor data")
        
        if not sensor_data:
            raise HTTPException(
                status_code=400,
                detail="Sensor data required. Either provide manually or ensure hardware is available."
            )
        
        # Prepare payload for TerraVitals service
        payload = {
            "sensor_data": {
                "temperature_celsius": sensor_data.temperature_celsius,
                "humidity_percent": sensor_data.humidity_percent,
                "soil_moisture_percent": sensor_data.soil_moisture_percent,
                "ph": sensor_data.ph,
                "npk": {
                    "nitrogen_mg_kg": sensor_data.nitrogen_mg_kg,
                    "phosphorus_mg_kg": sensor_data.phosphorus_mg_kg,
                    "potassium_mg_kg": sensor_data.potassium_mg_kg
                }
            },
            "crop_type": request.crop_type,
            "field_size_acres": request.field_size_acres
        }
        
        # Call TerraVitals service
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{SERVICE_URLS['terra_vitals']}/analyze",
                json=payload
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"TerraVitals service error: {response.text}"
                )
    
    except httpx.RequestError as e:
        raise HTTPException(
            status_code=503,
            detail=f"TerraVitals service unavailable: {str(e)}"
        )

# ============================================================================
# CLIMATE RESILIENCE ENDPOINTS
# ============================================================================

@app.post("/climate/resilience")
async def climate_resilience_score(request: ClimateResilienceRequest):
    """
    Calculate climate resilience score
    Auto-fetches hardware data if use_hardware=True
    """
    try:
        # Fetch hardware data if requested
        sensor_data = request.sensor_data
        if request.use_hardware and not sensor_data:
            hardware_data = await fetch_hardware_data()
            if hardware_data:
                sensor_data = transform_hardware_to_sensor_data(hardware_data)
        
        if not sensor_data:
            raise HTTPException(status_code=400, detail="Sensor data required")
        
        # Prepare payload
        payload = {
            "region": request.region,
            "crop_type": request.crop_type,
            "field_size_acres": request.field_size_acres,
            "current_conditions": {
                "temperature": sensor_data.temperature_celsius,
                "humidity": sensor_data.humidity_percent,
                "soil_moisture": sensor_data.soil_moisture_percent
            }
        }
        
        # Call Climate Resilience service
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{SERVICE_URLS['climate_resilience']}/calculate",
                json=payload
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                raise HTTPException(status_code=response.status_code, detail=response.text)
    
    except httpx.RequestError as e:
        raise HTTPException(status_code=503, detail=f"Climate service unavailable: {str(e)}")

# ============================================================================
# YIELD PREDICTION ENDPOINTS
# ============================================================================

@app.post("/yield/predict-and-explain")
async def yield_prediction_with_explanation(request: YieldPredictionRequest):
    """
    Get yield prediction with farmer-friendly explanation
    Auto-fetches hardware data if use_hardware=True
    """
    try:
        # Fetch hardware data if requested
        sensor_data = request.sensor_data
        if request.use_hardware and not sensor_data:
            hardware_data = await fetch_hardware_data()
            if hardware_data:
                sensor_data = transform_hardware_to_sensor_data(hardware_data)
        
        # Prepare payload
        payload = {
            "region": request.region,
            "crop": request.crop,
            "language": request.language
        }
        
        # Add sensor data if available
        if sensor_data:
            if sensor_data.soil_moisture_percent:
                payload["soil_moisture"] = sensor_data.soil_moisture_percent
            if sensor_data.temperature_celsius:
                payload["temperature"] = sensor_data.temperature_celsius
            if sensor_data.humidity_percent:
                payload["humidity"] = sensor_data.humidity_percent
            if sensor_data.nitrogen_mg_kg:
                payload["N"] = sensor_data.nitrogen_mg_kg
            if sensor_data.phosphorus_mg_kg:
                payload["P"] = sensor_data.phosphorus_mg_kg
            if sensor_data.potassium_mg_kg:
                payload["K"] = sensor_data.potassium_mg_kg
        
        # Call Yield Explainer service
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{SERVICE_URLS['yield_explainer']}/predict-and-explain",
                json=payload
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                raise HTTPException(status_code=response.status_code, detail=response.text)
    
    except httpx.RequestError as e:
        raise HTTPException(status_code=503, detail=f"Yield service unavailable: {str(e)}")

# ============================================================================
# PLANT DISEASE DETECTION ENDPOINTS
# ============================================================================

@app.post("/disease/detect")
async def detect_plant_disease(file: UploadFile = File(...)):
    """
    Detect plant disease from uploaded image
    """
    try:
        # Read file content
        contents = await file.read()
        
        # Call Plant Disease service
        async with httpx.AsyncClient(timeout=30.0) as client:
            files = {"file": (file.filename, contents, file.content_type)}
            response = await client.post(
                f"{SERVICE_URLS['plant_disease']}/predict",
                files=files
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                raise HTTPException(status_code=response.status_code, detail=response.text)
    
    except httpx.RequestError as e:
        raise HTTPException(status_code=503, detail=f"Disease detection service unavailable: {str(e)}")

# ============================================================================
# MARKET INTELLIGENCE ENDPOINTS
# ============================================================================

@app.post("/market/price-forecast")
async def price_forecast(request: PriceForecastRequest):
    """
    Get price forecast for commodity in specific market
    Uses advanced NDVI-based price prediction model
    """
    try:
        # Import price model
        sys.path.insert(0, str(Path(__file__).parent / "ai_service"))
        from price_model_advanced import predict_next_90_days_advanced
        
        # Get predictions (function signature: mandi, commodity)
        result = predict_next_90_days_advanced(
            mandi=request.market,
            commodity=request.commodity
        )
        
        # Limit to requested days
        if request.days < 90:
            result = result[:request.days]
        
        return {
            "success": True,
            "commodity": request.commodity,
            "market": request.market,
            "forecast_days": len(result),
            "predictions": result
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/market/selling-decision")
async def selling_decision(request: SellingDecisionRequest):
    """
    Get optimal selling decision based on price forecasts
    """
    try:
        sys.path.insert(0, str(Path(__file__).parent / "ai_service"))
        from selling_engine import SellingEngine
        
        engine = SellingEngine()
        result = engine.get_selling_decision(
            mandi=request.market,
            commodity=request.commodity,
            storage_cost=0,  # Can be added to request model if needed
            threshold_percent=5.0
        )
        
        return {"success": True, **result}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/market/nearby-mandis")
async def nearby_mandis(request: NearbyMandisRequest):
    """
    Find nearby mandis with price comparison
    Auto-uses hardware location if available
    """
    try:
        # Use hardware location if not provided
        lat, lon = request.latitude, request.longitude
        if not lat or not lon:
            hardware_data = await fetch_hardware_data()
            if hardware_data and hardware_data.get("location"):
                lat = hardware_data["location"]["latitude"]
                lon = hardware_data["location"]["longitude"]
        
        sys.path.insert(0, str(Path(__file__).parent / "ai_service"))
        from mandi_intelligence import MandiIntelligence
        
        intelligence = MandiIntelligence()
        result = intelligence.get_nearby_mandis(
            user_lat=lat,
            user_lon=lon,
            commodity=request.commodity,
            radius_km=request.radius_km,
            limit=5
        )
        
        return {
            "success": True,
            "mandis": result,
            "farmer_location": {"latitude": lat, "longitude": lon},
            "commodity": request.commodity,
            "radius_km": request.radius_km
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/market/demand-supply")
async def demand_supply_prediction(request: DemandSupplyRequest):
    """
    Predict demand-supply dynamics for crop in mandi
    """
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{SERVICE_URLS['demand_supply']}/predict",
                json=request.dict()
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                raise HTTPException(status_code=response.status_code, detail=response.text)
    
    except httpx.RequestError as e:
        raise HTTPException(status_code=503, detail=f"Demand-supply service unavailable: {str(e)}")

# ============================================================================
# INTELLIGENCE ENDPOINTS
# ============================================================================

@app.post("/intelligence/ndvi-collect")
async def collect_ndvi_data(request: NDVICollectionRequest):
    """
    Collect NDVI satellite data for specified location and time range
    """
    try:
        sys.path.insert(0, str(Path(__file__).parent / "ai_service"))
        from ndvi_data_collector_dynamic import collect_ndvi_from_ui
        
        result = collect_ndvi_from_ui(
            latitude=request.latitude,
            longitude=request.longitude,
            commodity=request.commodity,
            market=request.market,
            start_date=request.start_date,
            end_date=request.end_date,
            area_km=request.area_km,
            interval_days=request.interval_days
        )
        
        return {"success": True, **result}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/intelligence/rag-query")
async def rag_query(request: RAGQueryRequest):
    """
    Query agricultural knowledge base using RAG
    """
    try:
        sys.path.insert(0, str(Path(__file__).parent / "ai_service"))
        from rag_service import RAGService
        
        rag = RAGService()
        results = rag.search(request.query, top_k=request.top_k)
        
        return {
            "success": True,
            "query": request.query,
            "results": results,
            "language": request.language
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ============================================================================
# COMPREHENSIVE ANALYSIS ENDPOINT
# ============================================================================

@app.post("/comprehensive/analyze")
async def comprehensive_analysis(request: ComprehensiveAnalysisRequest):
    """
    Run comprehensive analysis across all services
    Provides holistic farm intelligence
    """
    try:
        results = {}
        
        # Fetch hardware data if requested
        sensor_data = None
        if request.use_hardware:
            hardware_data = await fetch_hardware_data()
            if hardware_data:
                sensor_data = transform_hardware_to_sensor_data(hardware_data)
                results["hardware_data"] = hardware_data
        
        # 1. TerraVitals Analysis
        try:
            terra_request = TerraVitalsRequest(
                sensor_data=sensor_data,
                crop_type=request.crop_type,
                field_size_acres=request.field_size_acres,
                use_hardware=False  # Already fetched
            )
            results["terra_vitals"] = await terra_vitals_analysis(terra_request)
        except Exception as e:
            results["terra_vitals"] = {"error": str(e)}
        
        # 2. Climate Resilience
        try:
            climate_request = ClimateResilienceRequest(
                sensor_data=sensor_data,
                crop_type=request.crop_type,
                region=request.region,
                field_size_acres=request.field_size_acres,
                use_hardware=False
            )
            results["climate_resilience"] = await climate_resilience_score(climate_request)
        except Exception as e:
            results["climate_resilience"] = {"error": str(e)}
        
        # 3. Yield Prediction
        try:
            yield_request = YieldPredictionRequest(
                region=request.region,
                crop=request.crop_type,
                sensor_data=sensor_data,
                language=request.language,
                use_hardware=False
            )
            results["yield_prediction"] = await yield_prediction_with_explanation(yield_request)
        except Exception as e:
            results["yield_prediction"] = {"error": str(e)}
        
        return {
            "success": True,
            "timestamp": datetime.now().isoformat(),
            "crop_type": request.crop_type,
            "region": request.region,
            "analysis": results
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ============================================================================
# MAIN
# ============================================================================

if __name__ == "__main__":
    import uvicorn
    
    print("\n" + "="*70)
    print("  🌾 UNIFIED AGRICULTURAL INTELLIGENCE API GATEWAY")
    print("="*70)
    print(f"\n  Starting server on http://0.0.0.0:9000")
    print(f"  API Docs: http://localhost:9000/docs")
    print(f"  ReDoc: http://localhost:9000/redoc")
    print("\n  Integrated Services:")
    print("  • TerraVitals Engine")
    print("  • Climate Resilience")
    print("  • Yield Explainer")
    print("  • Plant Disease Detection")
    print("  • Demand-Supply Predictor")
    print("  • NDVI Data Collection")
    print("  • RAG Service")
    print("  • Mandi Intelligence")
    print("  • Price Forecasting")
    print("  • Selling Engine")
    print("\n" + "="*70 + "\n")
    
    uvicorn.run(app, host="0.0.0.0", port=9000)
