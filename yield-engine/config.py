"""
config.py — Yield Prediction Engine
====================================
Central configuration: file paths, crop/sensor thresholds,
formula weights, and confidence scoring parameters.
All values are deterministic — no ML, no randomness.
"""

import os

# ──────────────────────────────────────────────
#  PATHS
# ──────────────────────────────────────────────
BASE_DIR  = os.path.dirname(os.path.abspath(__file__))
DATA_DIR  = os.path.join(BASE_DIR, "data")

BASELINE_CSV = os.path.join(DATA_DIR, "baseline_yields.csv")

# ──────────────────────────────────────────────
#  NDVI → HEALTH INDEX CONVERSION
# ──────────────────────────────────────────────
# NDVI typically ranges [-1, 1].
# Healthy vegetation: > 0.4; stressed: 0.2–0.4; bare soil: < 0.2
NDVI_MIN_CLAMP = -0.2   # values below this are clamped (water / cloud)
NDVI_MAX_CLAMP =  1.0   # theoretical maximum

# Linear mapping: NDVI → health_index in [0, 1]
NDVI_LOW_BOUND  = 0.0   # NDVI at which health_index = 0.0
NDVI_HIGH_BOUND = 0.9   # NDVI at which health_index = 1.0

# ──────────────────────────────────────────────
#  SENSOR THRESHOLDS & PENALTIES
# ──────────────────────────────────────────────

# Soil Moisture (% volumetric water content)
SOIL_MOISTURE_OPTIMAL_MIN = 25.0   # % — below this, stress begins
SOIL_MOISTURE_CRITICAL    = 10.0   # % — severe stress
SOIL_MOISTURE_PENALTY_MAX = 0.35   # maximum yield reduction from dry soil

# Temperature (°C)
TEMP_OPTIMAL_MIN = 15.0   # below → cold stress
TEMP_OPTIMAL_MAX = 35.0   # above → heat stress
TEMP_CRITICAL_LOW  =  5.0
TEMP_CRITICAL_HIGH = 45.0
TEMP_PENALTY_MAX   = 0.40  # maximum yield reduction from extreme temperature

# Humidity (%)
HUMIDITY_OPTIMAL_MIN = 40.0
HUMIDITY_OPTIMAL_MAX = 80.0
HUMIDITY_PENALTY_MAX = 0.20

# Crop Height (cm) — expected vs observed
# If not provided by caller, skip this check.
CROP_HEIGHT_THRESHOLD_RATIO = 0.70  # below 70 % of expected → penalty
CROP_HEIGHT_PENALTY_MAX     = 0.25

# NPK (optional) — deviation from ideal composite score
# Each nutrient is normalised 0–1 then averaged.
NPK_IDEAL = {"N": 80.0, "P": 40.0, "K": 60.0}   # mg/kg reference values
NPK_PENALTY_MAX = 0.20

# Expected crop heights by crop name (cm) at maturity
EXPECTED_CROP_HEIGHTS = {
    "wheat":     90.0,
    "rice":     100.0,
    "maize":    200.0,
    "sugarcane": 300.0,
    "cotton":   120.0,
    "soybean":   80.0,
    "mustard":   140.0,
    "bajra":    200.0,
    "ragi":     100.0,
    "groundnut":  50.0,
    "sunflower": 180.0,
    "jute":     300.0,
    "tea":      100.0,
    "banana":   300.0,
    "coconut":  800.0,
    "potato":    60.0,
    "chilli":   100.0,
}

# ──────────────────────────────────────────────
#  STRESS & WEATHER FACTOR FLOORS
# ──────────────────────────────────────────────
STRESS_FACTOR_MIN  = 0.40   # combined sensor stress never drops below 40 %
WEATHER_FACTOR_MIN = 0.50   # weather never drops yield below 50 %

# ──────────────────────────────────────────────
#  CONFIDENCE SCORE WEIGHTS
# ──────────────────────────────────────────────
# Weighted sum that totals 1.0
CONFIDENCE_WEIGHTS = {
    "ndvi_present":       0.30,   # NDVI was provided
    "sensor_completeness":0.25,   # fraction of optional sensors provided
    "baseline_exact":     0.25,   # exact region+crop match in CSV
    "data_consistency":   0.20,   # internal consistency check passes
}
