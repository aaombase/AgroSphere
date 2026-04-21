# 🌾 Current Yield Engine Service - Complete Overview

## 📋 What Does This Service Do?

The **Yield Prediction Engine** is a **deterministic, rule-based system** that predicts crop yield (tons per hectare) by combining:

1. **Baseline historical yields** (from CSV database)
2. **NDVI satellite data** (vegetation health from Sentinel)
3. **Real-time IoT sensor data** (soil, weather, crop measurements)
4. **Agronomic rules** (threshold-based stress factors)

### 🎯 Key Characteristics

- ✅ **Deterministic** - No machine learning, fully explainable
- ✅ **Rule-based** - Uses agronomic thresholds and formulas
- ✅ **Modular** - Separate services for NDVI, sensors, and calculation
- ✅ **Graceful degradation** - Works with partial data
- ✅ **Confidence scoring** - Tells you how reliable the prediction is

---

## 🧮 How It Works - The Formula

### Final Yield Calculation

```
expected_yield = baseline_yield
                 × health_adjustment
                 × stress_factor
                 × weather_factor
```

### Component Breakdown

#### 1️⃣ **Baseline Yield** (from CSV)

- Loads from `data/baseline_yields.csv`
- Keyed by (region, crop) pairs
- Example: Punjab Wheat = 4.5 t/ha
- Falls back to "default" if region not found

#### 2️⃣ **Health Adjustment** (from NDVI)

```
health_adjustment = 0.60 + (health_index × 0.60)
```

- **Range**: 0.60 to 1.20 (60% to 120%)
- **health_index** derived from NDVI (0.0 to 1.0)
- **NDVI mapping**:
  - NDVI < 0.0 → health_index = 0.0 (bare soil)
  - NDVI = 0.45 → health_index = 0.5 (moderate)
  - NDVI ≥ 0.9 → health_index = 1.0 (peak health)

#### 3️⃣ **Stress Factor** (from soil/crop sensors)

```
stress_factor = 1.0 - (soil_penalty + height_penalty + npk_penalty)
```

- **Range**: 0.40 to 1.00 (40% to 100%)
- **Components**:
  - **Soil Moisture**: Penalty if < 25% (max -35%)
  - **Crop Height**: Penalty if < 70% expected (max -25%)
  - **NPK Nutrients**: Penalty for deficiency (max -20%)

#### 4️⃣ **Weather Factor** (from weather sensors)

```
weather_factor = 1.0 - (temp_penalty + humidity_penalty)
```

- **Range**: 0.50 to 1.00 (50% to 100%)
- **Components**:
  - **Temperature**: Optimal 15-35°C (max -40% penalty)
  - **Humidity**: Optimal 40-80% (max -20% penalty)

---

## 📊 Sensor Thresholds & Rules

### Soil Moisture

| Value  | Status          | Impact         |
| ------ | --------------- | -------------- |
| ≥ 25%  | Optimal         | No penalty     |
| 15-25% | Moderate stress | Linear penalty |
| ≤ 10%  | Critical        | -35% max       |

### Temperature (°C)

| Range             | Status   | Impact         |
| ----------------- | -------- | -------------- |
| 15-35°C           | Optimal  | No penalty     |
| 5-15°C or 35-45°C | Stress   | Linear penalty |
| < 5°C or > 45°C   | Critical | -40% max       |

### Humidity (%)

| Range          | Status  | Impact     |
| -------------- | ------- | ---------- |
| 40-80%         | Optimal | No penalty |
| < 40% or > 80% | Stress  | Up to -20% |

### NPK Nutrients (mg/kg)

| Nutrient       | Ideal | Impact                |
| -------------- | ----- | --------------------- |
| Nitrogen (N)   | 80    | -20% max if deficient |
| Phosphorus (P) | 40    | -20% max if deficient |
| Potassium (K)  | 60    | -20% max if deficient |

### Crop Height

- Compares observed vs expected height at maturity
- Penalty if < 70% of expected
- Expected heights stored per crop (e.g., Wheat: 90cm, Rice: 100cm)

---

## 🎯 Confidence Scoring

The service calculates a confidence score (0.0 to 1.0) based on:

| Component            | Weight | Description                        |
| -------------------- | ------ | ---------------------------------- |
| NDVI Present         | 30%    | Was satellite data provided?       |
| Sensor Completeness  | 25%    | How many sensors provided data?    |
| Baseline Exact Match | 25%    | Did region+crop match in database? |
| Data Consistency     | 20%    | Do NDVI and sensors agree?         |

**Example**: If you provide NDVI + all 7 sensors + exact region match = ~95% confidence

---

## 🔌 API Usage

### Input Parameters

```python
calculator = YieldCalculator()

result = calculator.predict(
    region        = "punjab",           # Required
    crop          = "wheat",            # Required
    mean_ndvi     = 0.72,              # Optional - from Sentinel
    soil_moisture = 38.0,              # Optional - % volumetric
    temperature   = 24.0,              # Optional - °C
    humidity      = 60.0,              # Optional - %
    crop_height   = 80.0,              # Optional - cm
    N             = 75.0,              # Optional - mg/kg
    P             = 38.0,              # Optional - mg/kg
    K             = 55.0,              # Optional - mg/kg
)
```

### Output Structure

```python
YieldPrediction(
    expected_yield_tph = 4.32,         # Final prediction (t/ha)
    baseline_yield     = 4.50,         # Historical baseline
    health_index       = 0.80,         # NDVI-derived (0-1)
    stress_factor      = 0.95,         # Soil/crop stress (0.4-1.0)
    weather_factor     = 1.00,         # Weather stress (0.5-1.0)
    confidence_score   = 0.92,         # Reliability (0-1)
)
```

---

## 📁 File Structure

```
yield-engine/
├── main.py                          # Test runner with 5 scenarios
├── config.py                        # All thresholds & parameters
├── services/
│   ├── yield_calculator.py          # Main orchestrator
│   ├── ndvi_service.py              # NDVI → health_index
│   └── sensor_service.py            # Sensor → stress/weather factors
├── models/
│   └── yield_model.py               # YieldPrediction dataclass
└── data/
    └── baseline_yields.csv          # Historical yield database
```

---

## 🧪 Test Scenarios (from main.py)

### Test 1: Punjab Wheat - Ideal Conditions

- **Input**: Full sensors, NDVI 0.72, optimal conditions
- **Expected**: High yield, high confidence

### Test 2: Maharashtra Cotton - Heat + Drought Stress

- **Input**: NDVI 0.38, 12% moisture, 41°C temp
- **Expected**: Reduced yield due to stress factors

### Test 3: Karnataka Ragi - NDVI Only

- **Input**: Only NDVI 0.55, no sensors
- **Expected**: Moderate yield, lower confidence

### Test 4: Unknown Region - Fallback

- **Input**: Region not in database
- **Expected**: Uses default baseline, lower confidence

### Test 5: Andhra Pradesh Rice - No NDVI

- **Input**: Full sensors but no NDVI
- **Expected**: Sensor-driven prediction, moderate confidence

---

## 🔄 Integration Points

### 1. Sentinel API Integration

- Located in: `sentinel api testing/`
- Provides: mean_ndvi value
- Process: Fetch satellite imagery → compute NDVI → pass to yield engine

### 2. IoT Hardware Integration

- Sensors provide: soil_moisture, temperature, humidity, N, P, K
- Real-time data overrides defaults
- Enables field-level personalization

### 3. Baseline Database

- CSV format: region, crop, baseline_yield_tph
- Can be expanded with more regions/crops
- Supports "default" fallback values

---

## ⚖️ Comparison: Current vs New Service

| Feature            | Current Service (Deterministic) | New Service (ML-Based)      |
| ------------------ | ------------------------------- | --------------------------- |
| **Approach**       | Rule-based, thresholds          | XGBoost ML model            |
| **Training**       | No training needed              | Trained on 329K records     |
| **Accuracy**       | Depends on rules                | 90% R² score                |
| **Data**           | Baseline CSV (small)            | Production + Weather + Soil |
| **Explainability** | Fully transparent               | Feature importance          |
| **Flexibility**    | Fixed rules                     | Learns patterns             |
| **Confidence**     | Weighted scoring                | Model-based                 |
| **Use Case**       | Quick estimates                 | Production predictions      |

---

## 🎯 When to Use Which Service?

### Use Current Service (Deterministic) When:

- ✅ You need **explainable** predictions
- ✅ You have **limited historical data**
- ✅ You want **fast prototyping**
- ✅ You need **transparent rules** for auditing
- ✅ You're doing **what-if scenarios** with sliders

### Use New Service (ML-Based) When:

- ✅ You have **large historical datasets**
- ✅ You need **maximum accuracy**
- ✅ You want to **learn complex patterns**
- ✅ You're doing **production forecasting**
- ✅ You need **multi-year projections**

---

## 🚀 Running the Current Service

### Quick Test

```bash
cd yield-engine
python main.py
```

### Expected Output

```
╔════════════════════════════════════════════════════════╗
║       AgroSphere AI — Yield Prediction Engine         ║
║              Phase 1 — Deterministic Mode             ║
╚════════════════════════════════════════════════════════╝

[Predict] region='punjab'  crop='wheat'  ndvi=0.72
  Baseline yield : 4.5 t/ha  (exact_match=True)
  Health index   : 0.8
  Stress factor  : 0.95
  Weather factor : 1.0
  health_adj     : 1.08
  Expected yield : 4.32 t/ha
  Confidence     : 0.92

... (4 more tests)
```

---

## 💡 Key Insights

### Strengths

1. **No training required** - Works immediately
2. **Fully explainable** - Every factor is transparent
3. **Graceful degradation** - Works with partial data
4. **Fast** - Instant predictions
5. **Configurable** - Easy to adjust thresholds

### Limitations

1. **Fixed rules** - Can't learn from new data
2. **Linear relationships** - Doesn't capture complex interactions
3. **Manual tuning** - Thresholds need expert knowledge
4. **Limited accuracy** - Depends on rule quality
5. **No historical learning** - Doesn't improve over time

---

## 🔮 Future Enhancements

### Possible Improvements

1. **Hybrid approach** - Combine ML predictions with rule-based adjustments
2. **Dynamic thresholds** - Learn optimal thresholds from data
3. **Crop-specific rules** - Different rules per crop type
4. **Regional calibration** - Adjust rules per region
5. **Ensemble method** - Average deterministic + ML predictions

---

## 📚 Related Documentation

- **Sentinel NDVI Service**: `sentinel api testing/SETUP_COMPLETE.md`
- **ML Yield Service**: `yield-engine/YIELD_SERVICE_COMPLETE.md`
- **Configuration Guide**: `yield-engine/config.py`
- **Test Scenarios**: `yield-engine/main.py`

---

**Status**: 🟢 PRODUCTION READY (Deterministic Mode)
**Last Updated**: February 24, 2026
**Version**: 1.0.0 (Phase 1)
