# AgroSphere AI — Yield Prediction Engine Documentation

**Version:** 1.0.0  
**Phase:** Deterministic Mode (Pre-ML)  
**Status:** ✅ Operational  
**Last Updated:** February 22, 2026

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [System Components](#system-components)
4. [Data Flow](#data-flow)
5. [Prediction Formula](#prediction-formula)
6. [Configuration](#configuration)
7. [Usage Guide](#usage-guide)
8. [Integration with Sentinel API](#integration-with-sentinel-api)
9. [Testing](#testing)
10. [API Reference](#api-reference)
11. [Future Enhancements](#future-enhancements)

---

## Overview

The **Yield Prediction Engine** is a deterministic crop yield forecasting system that combines:
- Satellite-derived vegetation health (NDVI)
- Ground sensor data (soil moisture, temperature, humidity)
- Crop-specific parameters (height, NPK nutrients)
- Regional baseline yields

### Key Features

✅ **Deterministic calculations** — No ML dependencies, fully explainable  
✅ **Multi-factor analysis** — Health, stress, and weather components  
✅ **Confidence scoring** — Weighted assessment of prediction reliability  
✅ **Graceful degradation** — Works with partial data (NDVI-only mode)  
✅ **Regional baselines** — 54 region-crop combinations supported  
✅ **Modular architecture** — Clean separation of concerns

### Design Principles

1. **Separation of concerns** — Satellite logic stays separate from yield logic
2. **Accept scalar inputs** — Engine receives `mean_ndvi`, not raw imagery
3. **No duplication** — NDVI computation happens in Sentinel pipeline
4. **Explainable results** — Every factor is traceable and adjustable

---

## Architecture

### Directory Structure

```
yield-engine/
├── config.py                    # Central configuration & thresholds
├── main.py                      # Test runner with 5 scenarios
├── models/
│   └── yield_model.py          # YieldPrediction dataclass
├── services/
│   ├── ndvi_service.py         # NDVI → health_index conversion
│   ├── sensor_service.py       # Stress & weather factor computation
│   └── yield_calculator.py     # Main orchestrator
├── data/
│   └── baseline_yields.csv     # Regional crop baseline yields
└── YIELD_ENGINE_DOCUMENTATION.md  # This file
```

### Component Responsibilities

| Component | Responsibility | Input | Output |
|-----------|---------------|-------|--------|
| `config.py` | Thresholds, weights, paths | — | Configuration constants |
| `ndvi_service.py` | NDVI → health_index | `mean_ndvi` (float) | `health_index` (0–1) |
| `sensor_service.py` | Stress & weather factors | Sensor readings | `stress_factor`, `weather_factor` |
| `yield_calculator.py` | Orchestration & formula | All inputs | `YieldPrediction` object |
| `yield_model.py` | Data structure | — | Dataclass definition |

---

## System Components

### 1. Configuration (`config.py`)

Central configuration file containing:

#### NDVI Thresholds
```python
NDVI_MIN_CLAMP = -0.2   # Clamp lower bound (water/cloud)
NDVI_MAX_CLAMP =  1.0   # Theoretical maximum
NDVI_LOW_BOUND =  0.0   # Maps to health_index = 0.0
NDVI_HIGH_BOUND =  0.9  # Maps to health_index = 1.0
```

#### Sensor Thresholds
- **Soil Moisture:** Optimal 25–100%, Critical <10%
- **Temperature:** Optimal 15–35°C, Critical <5°C or >45°C
- **Humidity:** Optimal 40–80%
- **Crop Height:** Expected heights per crop type
- **NPK Nutrients:** Ideal values (N:80, P:40, K:60 mg/kg)

#### Confidence Weights
```python
CONFIDENCE_WEIGHTS = {
    "ndvi_present":       0.30,   # NDVI was provided
    "sensor_completeness":0.25,   # Fraction of sensors provided
    "baseline_exact":     0.25,   # Exact region+crop match
    "data_consistency":   0.20,   # Internal consistency check
}
```

### 2. NDVI Service (`ndvi_service.py`)

**Purpose:** Convert mean NDVI scalar to normalized health index

**Function:** `compute_health_index(mean_ndvi: float) -> float`

**Logic:**
1. Clamp NDVI to valid range [-0.2, 1.0]
2. Linear rescale using agronomic bounds [0.0, 0.9]
3. Clip result to [0.0, 1.0]

**Example:**
```python
health_index = compute_health_index(0.72)  # Returns 0.80
```

**NDVI Interpretation:**
| NDVI Range | Health Index | Interpretation |
|------------|--------------|----------------|
| < 0.0 | 0.00 | Water/bare soil |
| 0.0 – 0.2 | 0.00 – 0.22 | Very sparse vegetation |
| 0.2 – 0.4 | 0.22 – 0.44 | Stressed vegetation |
| 0.4 – 0.6 | 0.44 – 0.67 | Moderate health |
| 0.6 – 0.8 | 0.67 – 0.89 | Healthy vegetation |
| 0.8 – 0.9 | 0.89 – 1.00 | Peak greenness |

### 3. Sensor Service (`sensor_service.py`)

**Purpose:** Compute stress and weather adjustment factors

#### Functions

**`compute_stress_factor()`**
- Inputs: soil_moisture, crop_height, N, P, K
- Output: Combined stress factor (0.4–1.0)
- Penalties applied for:
  - Low soil moisture
  - Stunted crop height
  - Nutrient deficiency

**`compute_weather_factor()`**
- Inputs: temperature, humidity
- Output: Weather factor (0.5–1.0)
- Penalties applied for:
  - Extreme temperatures (heat/cold stress)
  - Non-optimal humidity

### 4. Yield Calculator (`yield_calculator.py`)

**Purpose:** Main orchestrator that runs the full prediction pipeline

**Class:** `YieldCalculator`

**Key Methods:**

#### `__init__()`
Loads baseline yields from CSV (54 region-crop combinations)

#### `predict(**kwargs) -> YieldPrediction`
Main prediction method

**Parameters:**
- `region` (str): Geographic region (e.g., "punjab")
- `crop` (str): Crop name (e.g., "wheat")
- `mean_ndvi` (float, optional): Mean NDVI over field
- `soil_moisture` (float, optional): Volumetric water content %
- `temperature` (float, optional): Ambient temperature °C
- `humidity` (float, optional): Relative humidity %
- `crop_height` (float, optional): Observed crop height cm
- `N`, `P`, `K` (float, optional): Soil nutrients mg/kg

**Returns:** `YieldPrediction` object with:
- `expected_yield_tph`: Predicted yield (tonnes/hectare)
- `baseline_yield`: Regional baseline
- `health_index`: Vegetation health (0–1)
- `stress_factor`: Combined stress (0.4–1.0)
- `weather_factor`: Weather adjustment (0.5–1.0)
- `confidence_score`: Prediction confidence (0–1)

### 5. Yield Model (`yield_model.py`)

**Dataclass:** `YieldPrediction`

Structured output with:
- All prediction components
- Pretty-print `__str__()` method (formatted table)
- `to_dict()` method for JSON serialization

---

## Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│  INPUT: Field Parameters                                     │
│  • region, crop                                              │
│  • mean_ndvi (from Sentinel API)                            │
│  • sensor readings (optional)                                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 1: Baseline Lookup                                     │
│  • Load from baseline_yields.csv                            │
│  • Match (region, crop) → baseline_yield                    │
│  • Fallback to default if no exact match                    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 2: Health Index Computation                           │
│  • ndvi_service.compute_health_index(mean_ndvi)             │
│  • Linear mapping: NDVI → health_index [0, 1]               │
│  • Fallback to 0.5 if no NDVI provided                      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 3: Stress Factor Computation                          │
│  • sensor_service.compute_stress_factor()                   │
│  • Penalties: soil moisture, crop height, NPK               │
│  • Floor: 0.40 (never drops below 40%)                      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 4: Weather Factor Computation                         │
│  • sensor_service.compute_weather_factor()                  │
│  • Penalties: temperature, humidity                         │
│  • Floor: 0.50 (never drops below 50%)                      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 5: Yield Formula Application                          │
│  • health_adjustment = 0.6 + (health_index × 0.6)           │
│  • expected_yield = baseline × health_adj × stress × weather│
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 6: Confidence Scoring                                 │
│  • Weighted sum of 4 components                             │
│  • Range: 0.0 (low confidence) to 1.0 (high confidence)     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  OUTPUT: YieldPrediction Object                             │
│  • expected_yield_tph                                        │
│  • All intermediate factors                                  │
│  • confidence_score                                          │
└─────────────────────────────────────────────────────────────┘
```

---

## Prediction Formula

### Final Yield Equation

```
expected_yield = baseline_yield × health_adjustment × stress_factor × weather_factor
```

### Health Adjustment

```
health_adjustment = HEALTH_BASELINE + (health_index × HEALTH_SCALE_RANGE)
                  = 0.60 + (health_index × 0.60)
```

**Range:** 0.60 (health_index=0) to 1.20 (health_index=1)

**Rationale:**
- Even with NDVI=0, crops can survive with 60% yield (not zero)
- Peak health (NDVI=0.9) provides 20% bonus (total 120%)
- Reflects real-world agronomic behavior

### Component Ranges

| Component | Range | Floor | Ceiling |
|-----------|-------|-------|---------|
| `health_adjustment` | 0.60 – 1.20 | 0.60 | 1.20 |
| `stress_factor` | 0.40 – 1.00 | 0.40 | 1.00 |
| `weather_factor` | 0.50 – 1.00 | 0.50 | 1.00 |

### Example Calculation

**Scenario:** Punjab Wheat (Ideal Conditions)
```
baseline_yield     = 4.5 t/ha
mean_ndvi          = 0.72
health_index       = 0.80
stress_factor      = 0.9869  (minimal stress)
weather_factor     = 1.00    (optimal weather)

health_adjustment  = 0.60 + (0.80 × 0.60) = 1.08

expected_yield     = 4.5 × 1.08 × 0.9869 × 1.00
                   = 4.796 t/ha
```

---

## Configuration

### Baseline Yields CSV

**Location:** `yield-engine/data/baseline_yields.csv`

**Format:**
```csv
region,crop,baseline_yield_tph
punjab,wheat,4.5
maharashtra,cotton,1.8
karnataka,ragi,1.8
...
```

**Coverage:** 54 region-crop combinations

**Fallback Logic:**
1. Try exact match: `(region, crop)`
2. Try default: `(default, crop)`
3. Use generic: `3.0 t/ha`

### Modifying Thresholds

Edit `config.py` to adjust:
- NDVI mapping bounds
- Sensor optimal ranges
- Penalty maximums
- Confidence weights

**Example:**
```python
# Make temperature stress more severe
TEMP_PENALTY_MAX = 0.50  # Increase from 0.40 to 0.50
```

---

## Usage Guide

### Running the Test Suite

```bash
cd yield-engine
python main.py
```

**Output:** 5 test scenarios with formatted results

### Programmatic Usage

```python
from services.yield_calculator import YieldCalculator

# Initialize calculator (loads baseline CSV)
calculator = YieldCalculator()

# Scenario 1: Full sensor suite
result = calculator.predict(
    region="punjab",
    crop="wheat",
    mean_ndvi=0.72,
    soil_moisture=38.0,
    temperature=24.0,
    humidity=60.0,
    crop_height=80.0,
    N=75.0, P=38.0, K=55.0
)

print(result)  # Pretty-printed table
print(result.to_dict())  # JSON-serializable dict

# Scenario 2: NDVI only (minimal data)
result = calculator.predict(
    region="karnataka",
    crop="ragi",
    mean_ndvi=0.55
)

# Scenario 3: No NDVI (sensor-driven)
result = calculator.predict(
    region="andhra_pradesh",
    crop="rice",
    mean_ndvi=None,
    soil_moisture=45.0,
    temperature=30.0,
    humidity=72.0
)
```

### Output Format

**Pretty Print:**
```
┌─────────────────────────────────────────┐
│        Yield Prediction Result           │
├─────────────────────────────────────────┤
│  Expected Yield   :    4.796 t/ha       │
│  Baseline Yield   :    4.500 t/ha       │
│  Health Index     :    0.800             │
│  Stress Factor    :    0.987             │
│  Weather Factor   :    1.000             │
│  Confidence Score :    1.000             │
└─────────────────────────────────────────┘
```

**Dictionary:**
```python
{
    'expected_yield_tph': 4.7963,
    'baseline_yield': 4.5,
    'health_index': 0.8,
    'stress_factor': 0.9869,
    'weather_factor': 1.0,
    'confidence_score': 1.0
}
```

---

## Integration with Sentinel API

### Current Architecture (Correct)

```
┌──────────────────────────────────────────────────────────┐
│  Sentinel API Testing Script                             │
│  Location: sentinel api testing/test_sentinel_ndvi.py    │
│  ─────────────────────────────────────────────────────   │
│  • Authenticates with Sentinel Hub                       │
│  • Fetches B04 (Red) & B08 (NIR) bands                   │
│  • Computes NDVI = (NIR - Red) / (NIR + Red)             │
│  • Outputs: ndvi_raw.npy, ndvi_map.png                   │
│  • Prints: mean_ndvi, min, max statistics                │
└────────────────────────┬─────────────────────────────────┘
                         │
                         │ mean_ndvi (scalar)
                         │
                         ▼
┌──────────────────────────────────────────────────────────┐
│  Yield Prediction Engine                                 │
│  Location: yield-engine/                                 │
│  ─────────────────────────────────────────────────────   │
│  • Accepts mean_ndvi as input parameter                  │
│  • Does NOT fetch satellite data                         │
│  • Does NOT recompute NDVI                               │
│  • Converts NDVI → health_index → yield prediction       │
└──────────────────────────────────────────────────────────┘
```

### Integration Steps (Future)

When ready to connect the systems:

#### Option 1: Manual Integration
1. Run Sentinel test script
2. Extract `mean_ndvi` from output
3. Pass to yield calculator

```bash
# Step 1: Get NDVI
cd "sentinel api testing"
python test_sentinel_ndvi.py
# Output: Mean NDVI : 0.7234

# Step 2: Use in yield engine
cd ../yield-engine
python
>>> from services.yield_calculator import YieldCalculator
>>> calc = YieldCalculator()
>>> result = calc.predict(region="punjab", crop="wheat", mean_ndvi=0.7234)
```

#### Option 2: Bridge Module (Recommended)

Create `yield-engine/services/satellite_bridge.py`:

```python
"""
Bridge module to connect Sentinel API with Yield Engine.
Extracts reusable components from test_sentinel_ndvi.py.
"""

import numpy as np
from typing import Tuple

def fetch_ndvi_for_field(
    lat: float,
    lon: float,
    area_km: float,
    days_back: int = 30
) -> Tuple[float, np.ndarray]:
    """
    Fetch satellite imagery and compute NDVI.
    
    Returns:
        (mean_ndvi, ndvi_array)
    """
    # Import functions from test_sentinel_ndvi.py
    # (extract only: get_access_token, fetch_satellite_data,
    #  extract_bands, compute_ndvi)
    
    # Implementation here...
    pass
```

**Usage:**
```python
from services.satellite_bridge import fetch_ndvi_for_field
from services.yield_calculator import YieldCalculator

# Fetch NDVI
mean_ndvi, ndvi_array = fetch_ndvi_for_field(
    lat=20.5937,
    lon=78.9629,
    area_km=10.0
)

# Predict yield
calculator = YieldCalculator()
result = calculator.predict(
    region="maharashtra",
    crop="cotton",
    mean_ndvi=mean_ndvi
)
```

### Important Notes

⚠️ **DO NOT:**
- Duplicate NDVI computation logic in yield engine
- Mix satellite fetching with yield calculation
- Hardcode credentials in production code

✅ **DO:**
- Keep Sentinel test script as validation tool
- Extract only reusable functions for bridge
- Pass mean_ndvi as scalar to yield engine
- Keep satellite logic separate from yield logic

---

## Testing

### Test Scenarios (main.py)

The test suite validates 5 distinct scenarios:

#### Test 1: Ideal Conditions
- **Region:** Punjab
- **Crop:** Wheat
- **Conditions:** Full sensor suite, healthy NDVI
- **Expected:** High yield (4.796 t/ha), confidence 1.0

#### Test 2: Stress Conditions
- **Region:** Maharashtra
- **Crop:** Cotton
- **Conditions:** Heat stress, drought, low NDVI
- **Expected:** Low yield (0.588 t/ha), severe penalties

#### Test 3: NDVI Only
- **Region:** Karnataka
- **Crop:** Ragi
- **Conditions:** Only NDVI provided, no sensors
- **Expected:** Moderate yield (1.740 t/ha), confidence 0.75

#### Test 4: Unknown Region
- **Region:** Zanzibar (not in CSV)
- **Crop:** Maize
- **Conditions:** Fallback to default baseline
- **Expected:** Generic yield (3.000 t/ha), confidence 0.646

#### Test 5: No NDVI
- **Region:** Andhra Pradesh
- **Crop:** Rice
- **Conditions:** Full sensors, no NDVI
- **Expected:** Sensor-driven yield (5.220 t/ha), confidence 0.7

### Running Tests

```bash
python main.py
```

**Expected Output:**
```
╔════════════════════════════════════════════════════════╗
║       AgroSphere AI — Yield Prediction Engine         ║
║              Phase 1 — Deterministic Mode             ║
╚════════════════════════════════════════════════════════╝
[YieldCalculator] Loaded 54 baseline entries.

══════════════════════════════════════════════════════════
  TEST 1 | Punjab Wheat — Full Sensors (Ideal)
══════════════════════════════════════════════════════════
...
╔════════════════════════════════════════════════════════╗
║          All tests completed successfully.             ║
╚════════════════════════════════════════════════════════╝
```

### Validation Checklist

- [ ] All 5 tests complete without errors
- [ ] Confidence scores are in range [0, 1]
- [ ] Yields are non-negative
- [ ] Stress factors respect floor (≥0.40)
- [ ] Weather factors respect floor (≥0.50)
- [ ] Health adjustment in range [0.60, 1.20]

---

## API Reference

### YieldCalculator Class

#### Constructor
```python
YieldCalculator()
```
Loads baseline yields from CSV.

#### predict() Method
```python
predict(
    region: str,
    crop: str,
    mean_ndvi: Optional[float] = None,
    soil_moisture: Optional[float] = None,
    temperature: Optional[float] = None,
    humidity: Optional[float] = None,
    crop_height: Optional[float] = None,
    N: Optional[float] = None,
    P: Optional[float] = None,
    K: Optional[float] = None
) -> YieldPrediction
```

**Parameters:**

| Parameter | Type | Unit | Range | Required |
|-----------|------|------|-------|----------|
| `region` | str | — | Any string | Yes |
| `crop` | str | — | Any string | Yes |
| `mean_ndvi` | float | — | -1 to 1 | No |
| `soil_moisture` | float | % | 0–100 | No |
| `temperature` | float | °C | -50 to 60 | No |
| `humidity` | float | % | 0–100 | No |
| `crop_height` | float | cm | 0–1000 | No |
| `N` | float | mg/kg | 0–200 | No |
| `P` | float | mg/kg | 0–100 | No |
| `K` | float | mg/kg | 0–200 | No |

**Returns:** `YieldPrediction` object

### YieldPrediction Dataclass

```python
@dataclass
class YieldPrediction:
    expected_yield_tph: float  # Predicted yield (t/ha)
    baseline_yield: float      # Regional baseline (t/ha)
    health_index: float        # Vegetation health (0–1)
    stress_factor: float       # Combined stress (0.4–1.0)
    weather_factor: float      # Weather adjustment (0.5–1.0)
    confidence_score: float    # Prediction confidence (0–1)
    
    def to_dict(self) -> dict
    def __str__(self) -> str  # Pretty-printed table
```

### Helper Functions

#### compute_health_index()
```python
from services.ndvi_service import compute_health_index

health_index = compute_health_index(mean_ndvi: float) -> float
```

#### compute_stress_factor()
```python
from services.sensor_service import compute_stress_factor

stress_factor = compute_stress_factor(
    crop: str,
    soil_moisture: Optional[float] = None,
    crop_height: Optional[float] = None,
    N: Optional[float] = None,
    P: Optional[float] = None,
    K: Optional[float] = None
) -> float
```

#### compute_weather_factor()
```python
from services.sensor_service import compute_weather_factor

weather_factor = compute_weather_factor(
    temperature: Optional[float] = None,
    humidity: Optional[float] = None
) -> float
```

---

## Future Enhancements

### Phase 2: Machine Learning Integration

**Planned Features:**
- [ ] Train ML model on historical yield data
- [ ] Feature engineering from sensor time-series
- [ ] Ensemble predictions (deterministic + ML)
- [ ] Uncertainty quantification

**Architecture:**
```
Deterministic Engine (Current) + ML Model → Ensemble Prediction
```

### Phase 3: Advanced Capabilities

- [ ] Multi-temporal NDVI analysis (growth curves)
- [ ] Weather forecast integration (7-day lookahead)
- [ ] Soil type classification
- [ ] Pest/disease risk factors
- [ ] Irrigation recommendations
- [ ] Harvest timing optimization

### Phase 4: Real-Time Integration

- [ ] FastAPI endpoint for yield predictions
- [ ] Automated Sentinel API polling
- [ ] Database storage for predictions
- [ ] Frontend dashboard integration
- [ ] Alert system for yield anomalies

---

## Troubleshooting

### Common Issues

#### Issue: "Baseline CSV not found"
**Solution:** Ensure `data/baseline_yields.csv` exists in yield-engine folder

#### Issue: Low confidence scores
**Causes:**
- Missing NDVI data (-30% confidence)
- Few sensors provided (-25% confidence)
- No exact region-crop match (-17.5% confidence)
- Inconsistent data (NDVI vs sensors conflict) (-20% confidence)

**Solution:** Provide more complete data

#### Issue: Unexpectedly low yield
**Check:**
1. Is NDVI very low? (health_index < 0.3)
2. Is soil moisture critical? (< 10%)
3. Is temperature extreme? (< 5°C or > 45°C)
4. Is crop height stunted? (< 70% expected)

**Debug:**
```python
result = calculator.predict(...)
print(f"Health: {result.health_index}")
print(f"Stress: {result.stress_factor}")
print(f"Weather: {result.weather_factor}")
```

#### Issue: Confidence score = 0.646
**Cause:** Unknown region (fallback to default baseline)

**Solution:** Add region-crop combination to `baseline_yields.csv`

---

## Contact & Support

**Project:** AgroSphere AI  
**Component:** Yield Prediction Engine  
**Version:** 1.0.0 (Deterministic Mode)

For questions or issues:
1. Check this documentation
2. Review test scenarios in `main.py`
3. Inspect configuration in `config.py`
4. Validate input data ranges

---

## Appendix: Supported Crops

**Baseline CSV includes:**
- Wheat, Rice, Maize, Cotton, Sugarcane
- Soybean, Mustard, Bajra, Ragi, Groundnut
- Sunflower, Jute, Tea, Banana, Coconut
- Potato, Chilli

**Expected crop heights configured for:**
All crops listed above (see `config.py` → `EXPECTED_CROP_HEIGHTS`)

---

## Appendix: Regional Coverage

**Supported regions:**
- Punjab, Haryana, Uttar Pradesh
- Maharashtra, Gujarat, Rajasthan
- Karnataka, Tamil Nadu, Andhra Pradesh
- Kerala, West Bengal, Odisha
- Madhya Pradesh, Bihar, Assam
- And more (54 combinations total)

**Fallback:** Any unknown region uses "default" baseline

---

**End of Documentation**

*Last updated: February 22, 2026*  
*AgroSphere AI — Yield Prediction Engine v1.0.0*
