# 📊 Datasets Used for ML Yield Prediction Service

## Overview

The ML-based yield prediction service uses **3 primary datasets** to train the XGBoost model:

1. **Production Dataset** - Historical crop production data
2. **Weather Dataset** - NASA POWER weather data
3. **Soil Dataset** - Soil nutrient and crop requirements

---

## 1️⃣ Production Dataset

### File Information

- **Filename**: `India Agriculture Crop Production.csv`
- **Size**: 29.56 MB
- **Total Records**: 345,407 records
- **Used for Training**: 329,553 records (after cleaning)

### Data Coverage

- **Time Period**: 1997-98 to 2020-21 (24 years)
- **Geographic Coverage**:
  - 36 States
  - 729 Districts
  - All major agricultural regions of India
- **Crop Coverage**: 56 different crops
- **Seasons**: 6 seasons (Kharif, Rabi, Whole Year, Summer, Autumn, Winter)

### Columns (10)

| Column           | Description                 | Type   |
| ---------------- | --------------------------- | ------ |
| State            | State name                  | String |
| District         | District name               | String |
| Crop             | Crop name                   | String |
| Year             | Crop year (e.g., "1997-98") | String |
| Season           | Growing season              | String |
| Area             | Cultivated area             | Float  |
| Area Units       | Unit of area measurement    | String |
| Production       | Total production            | Float  |
| Production Units | Unit of production          | String |
| Yield            | Yield per unit area         | Float  |

### Top 10 Crops by Records

1. **Rice**: 21,611 records
2. **Maize**: 20,507 records
3. **Moong (Green Gram)**: 15,101 records
4. **Urad**: 14,581 records
5. **Sesamum**: 13,049 records
6. **Groundnut**: 12,586 records
7. **Wheat**: 11,248 records
8. **Rapeseed & Mustard**: 11,034 records
9. **Sugarcane**: 10,942 records
10. **Arhar/Tur**: 10,895 records

### Sample Data

```
State: Andaman and Nicobar Islands
District: NICOBARS
Crop: Arecanut
Year: 1997-98
Season: Annual
Area: 1254.0 hectares
Production: 2061.0 tonnes
Yield: 1.64 t/ha
```

### Data Processing

1. **Year Extraction**: Converts "1997-98" → 1997 (starting year)
2. **Yield Calculation**: If missing, calculated as Production / Area
3. **Outlier Removal**: Removes yields > 50 t/ha (unrealistic)
4. **Text Normalization**: Standardizes crop, district, state names
5. **Missing Data**: Removes records with missing critical values

---

## 2️⃣ Weather Dataset

### File Information

- **Filename**: `nasa_power_weather_2005_2024.csv`
- **Size**: 0.23 MB
- **Total Records**: 7,305 daily records
- **Source**: NASA POWER (Prediction Of Worldwide Energy Resources)

### Data Coverage

- **Time Period**: January 1, 2005 to December 31, 2024 (20 years)
- **Temporal Resolution**: Daily data
- **Geographic Coverage**: India (aggregated/representative location)

### Columns (5)

| Column            | Description                   | Unit         | Range                    |
| ----------------- | ----------------------------- | ------------ | ------------------------ |
| date              | Date of observation           | Date         | 2005-01-01 to 2024-12-31 |
| T2M               | Temperature at 2 meters       | °C           | 5-45°C                   |
| PRECTOTCORR       | Precipitation (corrected)     | mm/day       | 0-200 mm                 |
| RH2M              | Relative Humidity at 2 meters | %            | 20-100%                  |
| ALLSKY_SFC_SW_DWN | Solar radiation (all sky)     | kW-hr/m²/day | 0-8                      |

### Weather Parameters Explained

#### T2M (Temperature)

- Air temperature at 2 meters above ground
- Critical for crop growth stages
- Used to calculate temperature stress

#### PRECTOTCORR (Precipitation)

- Daily rainfall amount
- Corrected for measurement errors
- Aggregated to seasonal totals for training

#### RH2M (Relative Humidity)

- Moisture content in air
- Affects disease pressure and water stress
- Important for crop health

#### ALLSKY_SFC_SW_DWN (Solar Radiation)

- Incoming solar energy
- Drives photosynthesis
- Affects crop productivity

### Sample Data

```
Date: 2005-01-01
Temperature: 19.73°C
Precipitation: 0.06 mm
Humidity: 77.63%
Solar Radiation: 15.56 kW-hr/m²/day
```

### Data Processing

1. **Date Parsing**: Extracts Year and Month from date
2. **Season Mapping**: Maps months to agricultural seasons
   - Kharif: June-September (Monsoon)
   - Rabi: October-March (Winter)
   - Summer: April-May
3. **Seasonal Aggregation**:
   - Temperature: Mean per season
   - Rainfall: Total per season
4. **Merge with Production**: Joined on Year + Season

---

## 3️⃣ Soil Dataset

### File Information

- **Filename**: `Crop_Predication_dataset.xlsx`
- **Size**: 0.05 MB
- **Total Records**: 1,239 soil samples
- **Purpose**: Optimal soil ranges per crop for adjustment layer

### Data Coverage

- **Crops**: 15 major crops
- **Soil Parameters**: 7 key nutrients and properties

### Columns (8)

| Column | Description                        | Unit     | Typical Range |
| ------ | ---------------------------------- | -------- | ------------- |
| ph     | Soil pH (acidity/alkalinity)       | pH units | 5.0-8.5       |
| EC     | Electrical Conductivity (salinity) | dS/m     | 0.01-1.64     |
| CaCO3  | Calcium Carbonate content          | %        | 0-18          |
| OC     | Organic Carbon                     | %        | 0-8.5         |
| N      | Nitrogen                           | mg/kg    | 0-342         |
| P      | Phosphorus                         | mg/kg    | 1-85          |
| K      | Potassium                          | mg/kg    | 35-1170       |
| label  | Crop name                          | String   | 15 crops      |

### Soil Parameters Explained

#### pH (5.0-8.5)

- Measures soil acidity/alkalinity
- Optimal: 6.0-7.5 for most crops
- Affects nutrient availability

#### EC (Electrical Conductivity)

- Indicates soil salinity
- High EC = high salt content
- Affects water uptake

#### CaCO3 (Calcium Carbonate)

- Lime content in soil
- Affects pH buffering
- Important for calcium supply

#### OC (Organic Carbon)

- Organic matter content
- Improves soil structure
- Nutrient reservoir

#### N (Nitrogen)

- Most critical macronutrient
- Drives vegetative growth
- Optimal: 50-180 mg/kg

#### P (Phosphorus)

- Essential for root development
- Energy transfer in plants
- Optimal: 20-50 mg/kg

#### K (Potassium)

- Improves disease resistance
- Water regulation
- Optimal: 30-120 mg/kg

### Crops in Dataset (15)

1. **Grapes**: 116 samples
2. **Jowar**: 102 samples
3. **Bajra**: 101 samples
4. **Cabbage**: 101 samples
5. **Maize**: 101 samples
6. **Potato**: 101 samples
7. **Sugarcane**: 101 samples
8. **Wheat**: 101 samples
9. **Pomegranate**: 100 samples
10. **Soybean**: 85 samples
11. **Cotton**: 84 samples
12. **Tomato**: 55 samples
13. **Rice**: 51 samples
14. **Onion**: 34 samples
15. **Cauliflower**: 6 samples

### Sample Data

```
pH: 5.6
EC: 0.330 dS/m
CaCO3: 6.0%
OC: 0.16%
N: 125.0 mg/kg
P: 37.0 mg/kg
K: 200.0 mg/kg
Crop: Bajra
```

### Data Processing

1. **Optimal Range Calculation**: Computes min/max ranges per crop
2. **Default Ranges**: Creates fallback ranges for unknown crops
3. **Adjustment Factors**: Used to modify predictions based on real-time sensor data
4. **Not Used for Training**: Only used in post-prediction adjustment layer

---

## 📈 Data Merging Strategy

### Step 1: Load All Datasets

```
Production: 345,407 records
Weather: 7,305 daily records → 60 seasonal records
Soil: 1,239 samples → 15 crop ranges
```

### Step 2: Merge Production + Weather

```sql
JOIN ON:
  - Year (extracted from production, parsed from weather)
  - Season (mapped from months in weather)

Result: 329,553 records (after cleaning)
```

### Step 3: Feature Engineering

Creates 14 features from merged data:

1. Crop_encoded
2. District_encoded
3. Season_encoded
4. State_encoded
5. Area
6. log_area
7. mean_temp_season
8. temp_squared
9. temp_optimal_deviation
10. total_rain_season
11. log_rainfall
12. rainfall_squared
13. temp_rain_interaction
14. years_since_2000

### Step 4: Train-Test Split

- **Training Set**: 204,672 samples (80%)
- **Test Set**: 51,169 samples (20%)

---

## 🎯 Training Summary

### Input Data

- **Total Records**: 329,553 (after merge and cleaning)
- **Features**: 14 (after feature engineering)
- **Target**: Yield (tons/hectare)
- **Time Span**: 1997-2020 (production data)
- **Geographic Coverage**: 36 states, 729 districts
- **Crop Coverage**: 56 crops

### Model Performance

- **Algorithm**: XGBoost Regressor
- **R² Score**: 0.9016 (90.16% accuracy)
- **MAE**: 0.6139 tons/hectare
- **RMSE**: 1.3224 tons/hectare
- **Training Time**: ~30 seconds

### Feature Importance (Top 5)

1. **Crop_encoded**: 52.76% - Most important factor
2. **State_encoded**: 7.19% - Geographic variation
3. **Season_encoded**: 6.82% - Seasonal patterns
4. **temp_squared**: 6.66% - Non-linear temperature effects
5. **total_rain_season**: 4.69% - Rainfall impact

---

## 🔄 Hardware Integration (Soil Data)

The soil dataset is **NOT used for training** but for **real-time adjustment**:

### How It Works

1. **Model Prediction**: XGBoost predicts base yield
2. **Sensor Data**: IoT sensors provide real-time N, P, K, pH, EC, OC
3. **Comparison**: Compare sensor values to optimal ranges
4. **Adjustment**: Apply penalties/bonuses based on deviations
5. **Final Yield**: Adjusted yield = base_yield × adjustment_factors

### Example

```python
Base Yield: 3.0 t/ha
Sensor N: 30 mg/kg (optimal: 50-120)
Adjustment: -30% (severe deficiency)
Final Yield: 2.1 t/ha
```

---

## 📊 Data Quality

### Production Dataset

- ✅ Comprehensive coverage (24 years, 36 states)
- ✅ Large sample size (329K records)
- ✅ Multiple crops and seasons
- ⚠️ Some missing values (handled by cleaning)
- ⚠️ Outliers removed (yield > 50 t/ha)

### Weather Dataset

- ✅ High-quality NASA data
- ✅ Daily resolution
- ✅ Multiple parameters
- ⚠️ Single location (not district-specific)
- ⚠️ Limited overlap with production data (2005-2020)

### Soil Dataset

- ✅ Crop-specific ranges
- ✅ Multiple soil parameters
- ⚠️ Limited samples per crop
- ⚠️ Not used for training (only adjustment)

---

## 🚀 Future Enhancements

### Potential Data Additions

1. **District-level weather**: More granular weather data
2. **Satellite imagery**: NDVI time series
3. **Market prices**: Economic factors
4. **Pest/disease data**: Crop health indicators
5. **Irrigation data**: Water management
6. **Fertilizer usage**: Input data

### Data Quality Improvements

1. **More soil samples**: Increase coverage
2. **Real-time weather**: Live API integration
3. **Validation data**: Independent test set
4. **Cross-validation**: Regional validation

---

## 📚 Data Sources

### Production Data

- **Source**: Government of India agricultural statistics
- **Format**: CSV
- **Update Frequency**: Annual
- **Reliability**: High (official government data)

### Weather Data

- **Source**: NASA POWER Project
- **API**: https://power.larc.nasa.gov/
- **Format**: CSV
- **Update Frequency**: Daily
- **Reliability**: Very High (satellite + ground stations)

### Soil Data

- **Source**: Agricultural research institutions
- **Format**: Excel
- **Update Frequency**: Static (reference ranges)
- **Reliability**: High (lab-tested samples)

---

## 🔍 How to Analyze Datasets

Run the analysis script:

```bash
cd yield-engine
.\venv_yield\Scripts\Activate.ps1
python analyze_datasets.py
```

This will show:

- Record counts
- Column information
- Data ranges
- Sample data
- Coverage statistics

---

**Last Updated**: February 24, 2026
**Model Version**: 1.0.0
**Training Data Version**: 1997-2020
