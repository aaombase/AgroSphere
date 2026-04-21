"""
FastAPI Endpoints for NDVI Data Collection
UI-friendly endpoints that accept dynamic coordinates
"""

from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import datetime
import os

# Import the dynamic collector
from ndvi_data_collector_dynamic import (
    NDVIDataCollectorDynamic,
    collect_ndvi_from_ui
)

router = APIRouter(prefix="/api/v1/ndvi", tags=["NDVI"])


# ============================================================================
# REQUEST/RESPONSE MODELS
# ============================================================================

class NDVICollectionRequest(BaseModel):
    """Request model for NDVI data collection from UI"""
    latitude: float = Field(..., description="Latitude of the location", ge=-90, le=90)
    longitude: float = Field(..., description="Longitude of the location", ge=-180, le=180)
    commodity: str = Field(..., description="Commodity name (e.g., Onion, Wheat)")
    market: str = Field(..., description="Market name (e.g., Pune, Mumbai)")
    start_date: str = Field(..., description="Start date (YYYY-MM-DD)")
    end_date: str = Field(..., description="End date (YYYY-MM-DD)")
    area_km: float = Field(10.0, description="Area size in kilometers", gt=0, le=50)
    interval_days: int = Field(7, description="Days between samples", ge=1, le=30)
    
    class Config:
        schema_extra = {
            "example": {
                "latitude": 18.5204,
                "longitude": 73.8567,
                "commodity": "Onion",
                "market": "Pune",
                "start_date": "2025-01-01",
                "end_date": "2025-12-31",
                "area_km": 10.0,
                "interval_days": 7
            }
        }


class NDVIDataPoint(BaseModel):
    """Single NDVI data point"""
    date: str
    mean_ndvi: float
    min_ndvi: float
    max_ndvi: float
    vegetation_coverage: float
    healthy_percentage: float
    stressed_percentage: float
    source: str


class NDVICollectionResponse(BaseModel):
    """Response model for NDVI collection"""
    status: str
    message: str
    records_count: Optional[int] = None
    mean_ndvi: Optional[float] = None
    date_range: Optional[Dict[str, str]] = None
    data: Optional[List[Dict]] = None
    file_path: Optional[str] = None


class NDVIQuickFetchRequest(BaseModel):
    """Request for quick NDVI fetch (single date)"""
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    commodity: str
    market: str
    area_km: float = Field(10.0, gt=0, le=50)
    
    class Config:
        schema_extra = {
            "example": {
                "latitude": 18.5204,
                "longitude": 73.8567,
                "commodity": "Onion",
                "market": "Pune",
                "area_km": 10.0
            }
        }


# ============================================================================
# ENDPOINTS
# ============================================================================

@router.post("/collect", response_model=NDVICollectionResponse)
async def collect_ndvi_data(request: NDVICollectionRequest):
    """
    Collect historical NDVI data for a location
    
    This endpoint accepts coordinates from the UI and collects NDVI data
    for the specified date range. The data is saved to CSV and returned.
    
    **Use Case**: User selects a location on map, specifies commodity and dates
    """
    try:
        # Validate dates
        start = datetime.strptime(request.start_date, '%Y-%m-%d')
        end = datetime.strptime(request.end_date, '%Y-%m-%d')
        
        if start >= end:
            raise HTTPException(
                status_code=400,
                detail="start_date must be before end_date"
            )
        
        # Check date range (max 3 years)
        days_diff = (end - start).days
        if days_diff > 1095:  # 3 years
            raise HTTPException(
                status_code=400,
                detail="Date range cannot exceed 3 years"
            )
        
        # Collect NDVI data
        result = collect_ndvi_from_ui(
            lat=request.latitude,
            lon=request.longitude,
            commodity=request.commodity,
            market=request.market,
            start_date=request.start_date,
            end_date=request.end_date,
            area_km=request.area_km,
            interval_days=request.interval_days
        )
        
        return NDVICollectionResponse(**result)
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid date format: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/fetch-current")
async def fetch_current_ndvi(request: NDVIQuickFetchRequest):
    """
    Fetch current NDVI for a location (quick fetch)
    
    This endpoint fetches NDVI for the current date only.
    Useful for real-time crop health monitoring.
    
    **Use Case**: User wants to see current crop health for a location
    """
    try:
        from sentinel_bridge import SentinelBridge
        
        bridge = SentinelBridge()
        
        # Fetch current NDVI
        ndvi_data = bridge.get_ndvi(
            lat=request.latitude,
            lon=request.longitude,
            commodity=request.commodity,
            area_km=request.area_km,
            use_cache=True
        )
        
        return {
            "status": "success",
            "location": {
                "latitude": request.latitude,
                "longitude": request.longitude,
                "area_km": request.area_km
            },
            "commodity": request.commodity,
            "market": request.market,
            "ndvi_data": {
                "mean_ndvi": ndvi_data['mean_ndvi'],
                "min_ndvi": ndvi_data['min_ndvi'],
                "max_ndvi": ndvi_data['max_ndvi'],
                "vegetation_coverage": ndvi_data['vegetation_coverage'],
                "healthy_percentage": ndvi_data['healthy_percentage'],
                "stressed_percentage": ndvi_data['stressed_percentage'],
                "non_vegetated_percentage": ndvi_data['non_vegetated_percentage']
            },
            "source": ndvi_data['source'],
            "timestamp": ndvi_data['timestamp'],
            "interpretation": interpret_ndvi(ndvi_data['mean_ndvi'])
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/interpret/{ndvi_value}")
async def interpret_ndvi_value(ndvi_value: float):
    """
    Interpret NDVI value and provide crop health assessment
    
    **Use Case**: User wants to understand what an NDVI value means
    """
    if ndvi_value < -1 or ndvi_value > 1:
        raise HTTPException(status_code=400, detail="NDVI must be between -1 and 1")
    
    return interpret_ndvi(ndvi_value)


@router.get("/supported-locations")
async def get_supported_locations():
    """
    Get list of pre-configured commodity-market locations
    
    **Use Case**: User wants to see which locations have pre-configured coordinates
    """
    from sentinel_bridge import COMMODITY_MARKET_LOCATIONS
    
    locations = []
    for (commodity, market), coords in COMMODITY_MARKET_LOCATIONS.items():
        locations.append({
            "commodity": commodity,
            "market": market,
            "latitude": coords['lat'],
            "longitude": coords['lon'],
            "area_km": coords['area_km']
        })
    
    return {
        "status": "success",
        "count": len(locations),
        "locations": locations
    }


@router.get("/cache-status")
async def get_cache_status():
    """
    Get NDVI cache status
    
    **Use Case**: Admin wants to see cache statistics
    """
    from sentinel_bridge import SentinelBridge
    
    bridge = SentinelBridge()
    
    return {
        "status": "success",
        "cache_dir": bridge.cache_dir,
        "cache_days": bridge.cache_days,
        "cache_entries": len(bridge.cache),
        "cache_file": bridge.cache_file,
        "cache_exists": os.path.exists(bridge.cache_file)
    }


# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def interpret_ndvi(ndvi_value: float) -> Dict:
    """
    Interpret NDVI value and provide crop health assessment
    
    Args:
        ndvi_value: NDVI value (0-1 scale)
        
    Returns:
        Dictionary with interpretation
    """
    if ndvi_value >= 0.8:
        health = "Excellent"
        color = "dark_green"
        description = "Very healthy, dense vegetation"
        yield_impact = "120-150% of normal"
        price_impact = "Prices likely to decrease by 20-30%"
    elif ndvi_value >= 0.6:
        health = "Healthy"
        color = "green"
        description = "Good vegetation health"
        yield_impact = "90-110% of normal"
        price_impact = "Prices stable (±5%)"
    elif ndvi_value >= 0.4:
        health = "Moderate"
        color = "yellow"
        description = "Moderate vegetation, some stress"
        yield_impact = "70-90% of normal"
        price_impact = "Prices likely to increase by 10-20%"
    elif ndvi_value >= 0.2:
        health = "Stressed"
        color = "orange"
        description = "Stressed vegetation, low health"
        yield_impact = "40-70% of normal"
        price_impact = "Prices likely to increase by 30-50%"
    else:
        health = "Poor/None"
        color = "red"
        description = "Very poor or no vegetation"
        yield_impact = "0-40% of normal"
        price_impact = "Prices likely to increase by 50-100%"
    
    return {
        "ndvi_value": round(ndvi_value, 4),
        "health_status": health,
        "color": color,
        "description": description,
        "yield_impact": yield_impact,
        "price_impact": price_impact
    }


# ============================================================================
# USAGE EXAMPLE
# ============================================================================

"""
# Add to your main FastAPI app (api/main.py):

from ai_service.ndvi_api_endpoints import router as ndvi_router

app = FastAPI()
app.include_router(ndvi_router)

# Then you can call from UI:

# 1. Fetch current NDVI
POST /api/v1/ndvi/fetch-current
{
  "latitude": 18.5204,
  "longitude": 73.8567,
  "commodity": "Onion",
  "market": "Pune",
  "area_km": 10.0
}

# 2. Collect historical NDVI
POST /api/v1/ndvi/collect
{
  "latitude": 18.5204,
  "longitude": 73.8567,
  "commodity": "Onion",
  "market": "Pune",
  "start_date": "2025-01-01",
  "end_date": "2025-12-31",
  "area_km": 10.0,
  "interval_days": 7
}

# 3. Get supported locations
GET /api/v1/ndvi/supported-locations

# 4. Interpret NDVI value
GET /api/v1/ndvi/interpret/0.65
"""
