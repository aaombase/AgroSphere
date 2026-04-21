"""
schemas.py — Pydantic Models
============================
Request/response schemas for Climate Resilience API.
"""

from typing import Optional, Dict, List, Any
from pydantic import BaseModel, Field


class SensorData(BaseModel):
    """Current sensor readings from hardware."""
    soil_moisture: Optional[float] = Field(None, ge=0, le=100, description="Soil moisture %")
    temperature: Optional[float] = Field(None, ge=-20, le=60, description="Temperature °C")
    humidity: Optional[float] = Field(None, ge=0, le=100, description="Humidity %")
    N: Optional[float] = Field(None, ge=0, description="Nitrogen mg/kg")
    P: Optional[float] = Field(None, ge=0, description="Phosphorus mg/kg")
    K: Optional[float] = Field(None, ge=0, description="Potassium mg/kg")
    ph: Optional[float] = Field(None, ge=0, le=14, description="Soil pH")
    EC: Optional[float] = Field(None, ge=0, description="Electrical conductivity dS/m")
    OC: Optional[float] = Field(None, ge=0, description="Organic carbon %")


class HistoricalData(BaseModel):
    """Historical sensor readings for stability analysis."""
    soil_moisture_readings: Optional[List[float]] = Field(None, description="Last 100 readings")
    temperature_readings: Optional[List[float]] = Field(None, description="Last 100 readings")
    humidity_readings: Optional[List[float]] = Field(None, description="Last 100 readings")


class YieldData(BaseModel):
    """Yield prediction data from yield engine."""
    base_yield: float = Field(..., description="Baseline yield t/ha")
    adjusted_yield: float = Field(..., description="Adjusted yield t/ha")
    confidence: Optional[float] = Field(None, ge=0, le=100, description="Yield prediction confidence")


class LocationData(BaseModel):
    """Farm location for weather forecast."""
    latitude: Optional[float] = Field(None, ge=-90, le=90, description="Latitude")
    longitude: Optional[float] = Field(None, ge=-180, le=180, description="Longitude")


class ResilienceRequest(BaseModel):
    """Request for climate resilience score calculation."""
    crop: str = Field(..., description="Crop name (e.g., Wheat, Rice)")
    region: str = Field(..., description="Region/District name")
    season: str = Field(..., description="Season (Kharif, Rabi, Zaid)")
    
    # Current sensor data
    sensor_data: SensorData = Field(..., description="Current sensor readings")
    
    # Historical data (optional but improves accuracy)
    historical_data: Optional[HistoricalData] = Field(None, description="Historical readings")
    
    # Yield data (optional - will be calculated if not provided)
    yield_data: Optional[YieldData] = Field(None, description="Yield prediction data")
    
    # Location (optional - for weather forecast)
    location: Optional[LocationData] = Field(None, description="Farm location")
    
    # Additional context
    irrigation_available: Optional[bool] = Field(None, description="Is irrigation available?")
    area_hectares: Optional[float] = Field(1.0, gt=0, description="Farm area in hectares")


class ComponentScore(BaseModel):
    """Individual component of resilience score."""
    score: float = Field(..., ge=0, le=100, description="Component score")
    weight: float = Field(..., ge=0, le=100, description="Weight percentage")
    weighted_score: float = Field(..., ge=0, le=100, description="Weighted contribution")
    status: str = Field(..., description="Status: Good, Moderate, Critical")
    details: Dict[str, Any] = Field(default_factory=dict, description="Component details")


class ResilienceResponse(BaseModel):
    """Climate resilience score response."""
    # Overall score
    total_score: float = Field(..., ge=0, le=100, description="Total resilience score")
    risk_category: str = Field(..., description="Resilient, Moderate, Vulnerable, Critical")
    confidence: float = Field(..., ge=0, le=100, description="Confidence in assessment")
    
    # Component breakdown
    components: Dict[str, ComponentScore] = Field(..., description="Score components")
    
    # Recommendations
    recommendations: List[str] = Field(default_factory=list, description="Action items")
    
    # Risk factors
    risk_factors: List[str] = Field(default_factory=list, description="Identified risks")
    
    # Strengths
    strengths: List[str] = Field(default_factory=list, description="Resilience strengths")
    
    # Metadata
    inputs: Dict[str, Any] = Field(default_factory=dict, description="Input summary")


class StressTestRequest(BaseModel):
    """Request for climate stress testing."""
    crop: str = Field(..., description="Crop name")
    region: str = Field(..., description="Region name")
    season: str = Field(..., description="Season")
    
    # Baseline conditions
    baseline_temperature: float = Field(..., description="Current temperature °C")
    baseline_rainfall: float = Field(..., description="Current rainfall mm")
    
    # Stress scenarios
    temperature_increase: float = Field(5.0, description="Temperature increase °C")
    rainfall_decrease_percent: float = Field(30.0, description="Rainfall decrease %")
    
    # Optional
    area_hectares: float = Field(1.0, gt=0)
    sensor_data: Optional[SensorData] = None


class StressTestResponse(BaseModel):
    """Climate stress test results."""
    baseline_yield: float = Field(..., description="Normal conditions yield t/ha")
    stressed_yield: float = Field(..., description="Stressed conditions yield t/ha")
    yield_loss_percent: float = Field(..., description="Percentage yield loss")
    resilience_score: float = Field(..., ge=0, le=100, description="Stress resilience score")
    
    scenario: Dict[str, Any] = Field(..., description="Stress scenario details")
    recommendations: List[str] = Field(default_factory=list)


class HealthCheckResponse(BaseModel):
    """Health check response."""
    status: str = Field(..., description="Service status")
    version: str = Field(..., description="Service version")
    yield_engine_available: bool = Field(..., description="Yield engine connectivity")
    weather_api_available: bool = Field(..., description="Weather API connectivity")
