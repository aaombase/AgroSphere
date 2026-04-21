"""
config.py — Climate Resilience Configuration
============================================
Configuration for climate resilience scoring system.
"""

import os
from pathlib import Path

# ── Paths ──────────────────────────────────────────────────────────────
BASE_DIR = Path(__file__).parent.parent
MODELS_DIR = BASE_DIR / "models"
YIELD_ENGINE_DIR = BASE_DIR.parent / "yield-engine"

# ── Resilience Formula Weights ─────────────────────────────────────────
# Total = 100 points
RESILIENCE_WEIGHTS = {
    "soil_buffer": 40,          # Soil health stability
    "climate_exposure": 30,     # Temperature/weather extremes
    "adaptive_capacity": 30,    # Farmer actions & yield gap
}

# ── Soil Buffer Thresholds ─────────────────────────────────────────────
SOIL_MOISTURE_STABLE_MIN = 25.0     # % - stable range
SOIL_MOISTURE_STABLE_MAX = 60.0     # % - stable range
SOIL_MOISTURE_CRITICAL = 15.0       # % - critical low

# Soil nutrient optimal ranges (for stability check)
SOIL_NPK_OPTIMAL = {
    "N": (60, 100),   # mg/kg
    "P": (30, 50),    # mg/kg
    "K": (50, 70),    # mg/kg
}
SOIL_PH_OPTIMAL = (6.0, 7.5)
SOIL_EC_OPTIMAL = (0.5, 1.5)  # dS/m
SOIL_OC_OPTIMAL = (0.8, 2.0)  # %

# ── Climate Exposure Thresholds ────────────────────────────────────────
TEMP_EXTREME_HIGH = 35.0      # °C - heat stress threshold
TEMP_EXTREME_LOW = 10.0       # °C - cold stress threshold
TEMP_CRITICAL_HIGH = 40.0     # °C - critical heat
TEMP_CRITICAL_LOW = 5.0       # °C - critical cold

HUMIDITY_EXTREME_LOW = 30.0   # % - drought indicator
HUMIDITY_EXTREME_HIGH = 90.0  # % - disease risk

# ── Adaptive Capacity Indicators ───────────────────────────────────────
YIELD_GAP_THRESHOLD = 0.20    # 20% gap = moderate resilience loss
YIELD_GAP_CRITICAL = 0.40     # 40% gap = critical

# Irrigation detection (if soil moisture maintained despite low rainfall)
IRRIGATION_DETECTED_THRESHOLD = 0.15  # moisture variance < 15%

# ── Sensor Data Stability Window ───────────────────────────────────────
STABILITY_WINDOW_SIZE = 100   # Last N readings for std dev calculation

# ── Weather API Configuration ──────────────────────────────────────────
WEATHER_API_ENABLED = True
WEATHER_API_TIMEOUT = 5       # seconds
# Using Open-Meteo (free, no API key needed)
WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast"

# ── Confidence Scoring ─────────────────────────────────────────────────
CONFIDENCE_WEIGHTS = {
    "sensor_data_available": 0.30,
    "historical_data_depth": 0.25,
    "weather_forecast_available": 0.20,
    "yield_model_confidence": 0.25,
}

# ── Risk Categories ────────────────────────────────────────────────────
RISK_CATEGORIES = {
    "resilient": (70, 100),      # Green
    "moderate": (50, 69),         # Yellow
    "vulnerable": (30, 49),       # Orange
    "critical": (0, 29),          # Red
}
