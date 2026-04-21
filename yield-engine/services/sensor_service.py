"""
services/sensor_service.py — Yield Prediction Engine
=====================================================
Computes two multiplicative yield adjustment factors from optional sensor data:

  stress_factor   — soil moisture + crop height + NPK stress  (range: 0.4–1.0)
  weather_factor  — temperature + humidity stress              (range: 0.5–1.0)

Design principles
-----------------
- Rules are fully deterministic, threshold-based, and explainable.
- Every penalty is individually bounded so no single reading can collapse yield to 0.
- The combined stress_factor is floored at STRESS_FACTOR_MIN (0.40).
- Missing sensors = no penalty (conservative / generous approach).
"""

from typing import Optional
from config import (
    SOIL_MOISTURE_OPTIMAL_MIN, SOIL_MOISTURE_CRITICAL, SOIL_MOISTURE_PENALTY_MAX,
    TEMP_OPTIMAL_MIN, TEMP_OPTIMAL_MAX, TEMP_CRITICAL_LOW, TEMP_CRITICAL_HIGH,
    TEMP_PENALTY_MAX,
    HUMIDITY_OPTIMAL_MIN, HUMIDITY_OPTIMAL_MAX, HUMIDITY_PENALTY_MAX,
    CROP_HEIGHT_THRESHOLD_RATIO, CROP_HEIGHT_PENALTY_MAX,
    NPK_IDEAL, NPK_PENALTY_MAX,
    EXPECTED_CROP_HEIGHTS,
    STRESS_FACTOR_MIN, WEATHER_FACTOR_MIN,
)


# ──────────────────────────────────────────────────────────────────────────────
#  INTERNAL PENALTY HELPERS
# ──────────────────────────────────────────────────────────────────────────────

def _soil_moisture_penalty(soil_moisture: float) -> float:
    """
    Linear ramp penalty for low soil moisture.

    moisture ≥ optimal_min  → 0.00  (no penalty)
    moisture = critical     → SOIL_MOISTURE_PENALTY_MAX
    moisture ≤ 0            → SOIL_MOISTURE_PENALTY_MAX  (clamped)
    """
    if soil_moisture >= SOIL_MOISTURE_OPTIMAL_MIN:
        return 0.0

    # Normalise how far into the stress zone we are
    stress_range = SOIL_MOISTURE_OPTIMAL_MIN - SOIL_MOISTURE_CRITICAL
    if stress_range <= 0:
        return SOIL_MOISTURE_PENALTY_MAX

    shortfall = SOIL_MOISTURE_OPTIMAL_MIN - soil_moisture
    ratio = min(shortfall / stress_range, 1.0)   # 0 → 1
    return round(SOIL_MOISTURE_PENALTY_MAX * ratio, 4)


def _crop_height_penalty(crop_height: float, crop: str) -> float:
    """
    Penalty when observed crop height is below expected maturity height.

    If observed / expected < CROP_HEIGHT_THRESHOLD_RATIO → penalty scales
    proportionally up to CROP_HEIGHT_PENALTY_MAX.
    """
    expected = EXPECTED_CROP_HEIGHTS.get(crop.lower())
    if expected is None or expected <= 0:
        return 0.0   # unknown crop — skip check

    ratio = crop_height / expected
    if ratio >= CROP_HEIGHT_THRESHOLD_RATIO:
        return 0.0   # within acceptable range

    # How far below the threshold?
    shortfall_ratio = (CROP_HEIGHT_THRESHOLD_RATIO - ratio) / CROP_HEIGHT_THRESHOLD_RATIO
    shortfall_ratio = min(shortfall_ratio, 1.0)
    return round(CROP_HEIGHT_PENALTY_MAX * shortfall_ratio, 4)


def _npk_penalty(N: Optional[float], P: Optional[float], K: Optional[float]) -> float:
    """
    Penalty based on nutrient deficiency.

    Each nutrient is individually normalised against its ideal reference value.
    Deficiency is the average shortfall across provided nutrients.
    Excess nutrients above ideal are NOT penalised (conservative).
    """
    provided = []
    for value, key in [(N, "N"), (P, "P"), (K, "K")]:
        if value is None:
            continue
        ideal = NPK_IDEAL[key]
        # shortfall fraction: how far below ideal (0 if at or above)
        shortfall = max(0.0, (ideal - value) / ideal)
        provided.append(shortfall)

    if not provided:
        return 0.0

    mean_shortfall = sum(provided) / len(provided)
    return round(NPK_PENALTY_MAX * mean_shortfall, 4)


def _temperature_penalty(temperature: float) -> float:
    """
    Penalty for temperatures outside the optimal growing range.

         temp ∈ [TEMP_OPTIMAL_MIN, TEMP_OPTIMAL_MAX]  → 0 penalty
         temp → TEMP_CRITICAL_LOW or TEMP_CRITICAL_HIGH → TEMP_PENALTY_MAX
    """
    if TEMP_OPTIMAL_MIN <= temperature <= TEMP_OPTIMAL_MAX:
        return 0.0

    if temperature < TEMP_OPTIMAL_MIN:
        cold_range = TEMP_OPTIMAL_MIN - TEMP_CRITICAL_LOW
        if cold_range <= 0:
            return TEMP_PENALTY_MAX
        shortfall = TEMP_OPTIMAL_MIN - temperature
        ratio = min(shortfall / cold_range, 1.0)
    else:  # temperature > TEMP_OPTIMAL_MAX
        heat_range = TEMP_CRITICAL_HIGH - TEMP_OPTIMAL_MAX
        if heat_range <= 0:
            return TEMP_PENALTY_MAX
        excess = temperature - TEMP_OPTIMAL_MAX
        ratio = min(excess / heat_range, 1.0)

    return round(TEMP_PENALTY_MAX * ratio, 4)


def _humidity_penalty(humidity: float) -> float:
    """
    Penalty for humidity outside optimal range (too dry or too humid).
    """
    if HUMIDITY_OPTIMAL_MIN <= humidity <= HUMIDITY_OPTIMAL_MAX:
        return 0.0

    if humidity < HUMIDITY_OPTIMAL_MIN:
        dry_range = HUMIDITY_OPTIMAL_MIN
        if dry_range <= 0:
            return HUMIDITY_PENALTY_MAX
        ratio = min((HUMIDITY_OPTIMAL_MIN - humidity) / dry_range, 1.0)
    else:
        wet_excess = humidity - HUMIDITY_OPTIMAL_MAX
        wet_range  = 100.0 - HUMIDITY_OPTIMAL_MAX
        if wet_range <= 0:
            return HUMIDITY_PENALTY_MAX
        ratio = min(wet_excess / wet_range, 1.0)

    return round(HUMIDITY_PENALTY_MAX * ratio, 4)


# ──────────────────────────────────────────────────────────────────────────────
#  PUBLIC INTERFACE
# ──────────────────────────────────────────────────────────────────────────────

def compute_stress_factor(
    crop          : str,
    soil_moisture : Optional[float] = None,
    crop_height   : Optional[float] = None,
    N             : Optional[float] = None,
    P             : Optional[float] = None,
    K             : Optional[float] = None,
) -> float:
    """
    Compute a combined soil + structural + nutrient stress multiplier.

    Parameters
    ----------
    crop          : Crop name (used to look up expected height).
    soil_moisture : Volumetric water content (%).
    crop_height   : Observed height (cm) at sampling time.
    N, P, K       : Soil NPK levels (mg/kg). All optional.

    Returns
    -------
    float
        stress_factor in [STRESS_FACTOR_MIN, 1.0].
    """
    total_penalty = 0.0

    if soil_moisture is not None:
        total_penalty += _soil_moisture_penalty(soil_moisture)

    if crop_height is not None:
        total_penalty += _crop_height_penalty(crop_height, crop)

    if any(v is not None for v in [N, P, K]):
        total_penalty += _npk_penalty(N, P, K)

    # Clamp total penalty to [0, 1 - floor]
    max_penalty = 1.0 - STRESS_FACTOR_MIN
    total_penalty = min(total_penalty, max_penalty)

    stress_factor = round(1.0 - total_penalty, 4)
    return max(stress_factor, STRESS_FACTOR_MIN)


def compute_weather_factor(
    temperature : Optional[float] = None,
    humidity    : Optional[float] = None,
) -> float:
    """
    Compute a weather-based yield multiplier from temperature and humidity.

    Parameters
    ----------
    temperature : Ambient air temperature (°C).
    humidity    : Relative humidity (%).

    Returns
    -------
    float
        weather_factor in [WEATHER_FACTOR_MIN, 1.0].
    """
    total_penalty = 0.0

    if temperature is not None:
        total_penalty += _temperature_penalty(temperature)

    if humidity is not None:
        total_penalty += _humidity_penalty(humidity)

    max_penalty = 1.0 - WEATHER_FACTOR_MIN
    total_penalty = min(total_penalty, max_penalty)

    weather_factor = round(1.0 - total_penalty, 4)
    return max(weather_factor, WEATHER_FACTOR_MIN)
