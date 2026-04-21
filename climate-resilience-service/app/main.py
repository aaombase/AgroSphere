"""
main.py — Climate Resilience Score API
======================================
FastAPI application for climate resilience scoring.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import logging
from typing import Dict

from app import __version__
from app.schemas import (
    ResilienceRequest, ResilienceResponse,
    StressTestRequest, StressTestResponse,
    HealthCheckResponse, ComponentScore
)
from app.resilience_calculator import ResilienceCalculator
from app.weather_service import WeatherService
from app.yield_integration import YieldEngineIntegration
from app.recommendations import RecommendationEngine
from app.config import CONFIDENCE_WEIGHTS

# ── Logging Configuration ──────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ── FastAPI App ────────────────────────────────────────────────────────
app = FastAPI(
    title="Climate Resilience Score API",
    description="Production-ready API for calculating farm climate resilience scores",
    version=__version__,
    docs_url="/docs",
    redoc_url="/redoc"
)

# ── CORS Middleware ────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Service Initialization ─────────────────────────────────────────────
calculator = ResilienceCalculator()
weather_service = WeatherService()
yield_integration = YieldEngineIntegration()
recommendation_engine = RecommendationEngine()

logger.info("=" * 60)
logger.info("Climate Resilience Score Service Starting")
logger.info("=" * 60)
logger.info(f"Version: {__version__}")
logger.info(f"Weather API: {'Enabled' if weather_service.enabled else 'Disabled'}")
logger.info(f"Yield Engine ML: {'Available' if yield_integration.ml_available else 'Unavailable'}")
logger.info(f"Yield Engine Deterministic: {'Available' if yield_integration.deterministic_available else 'Unavailable'}")
logger.info("=" * 60)


# ── Endpoints ──────────────────────────────────────────────────────────

@app.get("/", response_model=Dict)
async def root():
    """Root endpoint with service information."""
    return {
        "service": "Climate Resilience Score API",
        "version": __version__,
        "status": "running",
        "endpoints": {
            "calculate": "/calculate",
            "stress_test": "/stress-test",
            "health": "/health",
            "docs": "/docs"
        },
        "description": "Calculate farm climate resilience scores using IPCC framework"
    }


@app.get("/health", response_model=HealthCheckResponse)
async def health_check():
    """Health check endpoint."""
    weather_available = weather_service.check_availability()
    yield_available = yield_integration.ml_available or yield_integration.deterministic_available
    
    return HealthCheckResponse(
        status="healthy",
        version=__version__,
        yield_engine_available=yield_available,
        weather_api_available=weather_available
    )


@app.post("/calculate", response_model=ResilienceResponse)
async def calculate_resilience(request: ResilienceRequest):
    """
    Calculate climate resilience score for a farm.
    
    Uses IPCC framework:
    - Soil Buffer (40%): Soil health and stability
    - Climate Exposure (30%): Weather extremes and volatility
    - Adaptive Capacity (30%): Yield gap and farmer actions
    """
    try:
        logger.info(f"Calculating resilience for {request.crop} in {request.region}")
        
        # Get yield prediction if not provided
        yield_data = request.yield_data
        if not yield_data:
            logger.info("Fetching yield prediction...")
            yield_data = yield_integration.predict_yield(
                crop=request.crop,
                region=request.region,
                season=request.season,
                sensor_data=request.sensor_data,
                area_hectares=request.area_hectares or 1.0,
                use_ml=True
            )
            
            if not yield_data:
                logger.warning("Yield prediction unavailable, using defaults")
                # Use conservative defaults
                yield_data = None
        
        # Get weather forecast if location provided
        weather_forecast = None
        if request.location and request.location.latitude and request.location.longitude:
            logger.info("Fetching weather forecast...")
            weather_forecast = weather_service.get_forecast(
                request.location.latitude,
                request.location.longitude
            )
            
            if weather_forecast:
                logger.info(f"Weather forecast: {weather_forecast.get('risk_level', 'Unknown')} risk")
        
        # Calculate resilience score
        total_score, components, risk_category = calculator.calculate_resilience(
            sensor_data=request.sensor_data,
            historical_data=request.historical_data,
            yield_data=yield_data,
            weather_forecast=weather_forecast,
            irrigation_available=request.irrigation_available
        )
        
        # Calculate confidence
        confidence = _calculate_confidence(
            sensor_data=request.sensor_data,
            historical_data=request.historical_data,
            yield_data=yield_data,
            weather_forecast=weather_forecast
        )
        
        # Generate recommendations
        recommendations, risk_factors, strengths = recommendation_engine.generate_recommendations(
            components=components,
            total_score=total_score,
            risk_category=risk_category
        )
        
        # Build response
        response = ResilienceResponse(
            total_score=total_score,
            risk_category=risk_category,
            confidence=confidence,
            components=components,
            recommendations=recommendations,
            risk_factors=risk_factors,
            strengths=strengths,
            inputs={
                "crop": request.crop,
                "region": request.region,
                "season": request.season,
                "area_hectares": request.area_hectares,
                "irrigation_available": request.irrigation_available
            }
        )
        
        logger.info(f"Resilience calculated: {total_score:.2f} ({risk_category})")
        return response
        
    except Exception as e:
        logger.error(f"Error calculating resilience: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Calculation error: {str(e)}")


@app.post("/stress-test", response_model=StressTestResponse)
async def stress_test(request: StressTestRequest):
    """
    Run climate stress test: predict yield under extreme conditions.
    
    Simulates climate shock (heatwave + drought) and calculates yield impact.
    The percentage yield loss becomes the resilience score.
    """
    try:
        logger.info(f"Running stress test for {request.crop} in {request.region}")
        
        # Run stress test
        result = yield_integration.stress_test_yield(
            crop=request.crop,
            region=request.region,
            season=request.season,
            baseline_temp=request.baseline_temperature,
            baseline_rainfall=request.baseline_rainfall,
            temp_increase=request.temperature_increase,
            rainfall_decrease_percent=request.rainfall_decrease_percent,
            sensor_data=request.sensor_data,
            area_hectares=request.area_hectares
        )
        
        if "error" in result:
            raise HTTPException(status_code=503, detail=result["error"])
        
        # Calculate resilience score (inverse of yield loss)
        # Clamp between 0 and 100 to handle edge cases
        yield_loss = result["yield_loss_percent"]
        resilience_score = max(0, min(100, 100 - yield_loss))
        
        # Generate recommendations
        recommendations = []
        if yield_loss > 50:
            recommendations.append("🚨 CRITICAL: Farm highly vulnerable to climate shocks")
            recommendations.append("Consider switching to drought-resistant crop varieties")
            recommendations.append("Implement water conservation measures immediately")
        elif yield_loss > 30:
            recommendations.append("⚠️ Significant vulnerability to climate stress")
            recommendations.append("Improve irrigation infrastructure")
            recommendations.append("Adopt climate-smart agriculture practices")
        elif yield_loss > 15:
            recommendations.append("Moderate climate resilience")
            recommendations.append("Continue monitoring and maintain good practices")
        else:
            recommendations.append("✅ Good climate resilience")
            recommendations.append("Farm can withstand moderate climate shocks")
        
        response = StressTestResponse(
            baseline_yield=result["baseline_yield"],
            stressed_yield=result["stressed_yield"],
            yield_loss_percent=yield_loss,
            resilience_score=resilience_score,
            scenario=result["scenario"],
            recommendations=recommendations
        )
        
        logger.info(f"Stress test complete: {yield_loss:.1f}% yield loss")
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in stress test: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Stress test error: {str(e)}")


# ── Helper Functions ───────────────────────────────────────────────────

def _calculate_confidence(
    sensor_data,
    historical_data,
    yield_data,
    weather_forecast
) -> float:
    """Calculate confidence score for resilience assessment."""
    weights = CONFIDENCE_WEIGHTS
    
    # Sensor data availability
    sensor_fields = ['soil_moisture', 'temperature', 'humidity', 'N', 'P', 'K', 'ph', 'EC', 'OC']
    provided = sum(1 for field in sensor_fields if getattr(sensor_data, field, None) is not None)
    sensor_score = provided / len(sensor_fields)
    
    # Historical data depth
    historical_score = 0.0
    if historical_data:
        if historical_data.soil_moisture_readings and len(historical_data.soil_moisture_readings) >= 50:
            historical_score += 0.5
        if historical_data.temperature_readings and len(historical_data.temperature_readings) >= 50:
            historical_score += 0.5
    
    # Weather forecast availability
    weather_score = 1.0 if weather_forecast else 0.0
    
    # Yield model confidence
    yield_score = 0.0
    if yield_data and yield_data.confidence:
        yield_score = yield_data.confidence / 100
    
    confidence = (
        weights["sensor_data_available"] * sensor_score +
        weights["historical_data_depth"] * historical_score +
        weights["weather_forecast_available"] * weather_score +
        weights["yield_model_confidence"] * yield_score
    )
    
    return round(confidence * 100, 2)


# ── Startup Event ──────────────────────────────────────────────────────

@app.on_event("startup")
async def startup_event():
    """Run on application startup."""
    logger.info("✅ Climate Resilience Service started successfully")


@app.on_event("shutdown")
async def shutdown_event():
    """Run on application shutdown."""
    logger.info("Shutting down Climate Resilience Service")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
