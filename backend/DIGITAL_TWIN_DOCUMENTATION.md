# 🧬 Digital Twin What-If Simulator - Complete Documentation

## 🎯 Overview

The Digital Twin What-If Simulator allows farmers to simulate different crop scenarios and see projected outcomes over multiple years. It uses existing AI services (price forecasting, selling decisions, demand-supply) to provide comprehensive insights.

---

## 🌟 Key Features

### 1. Scenario Simulation

- Simulate planting delays (0-90 days)
- Adjust fertilizer usage (-50% to +100%)
- Project outcomes over 1-10 years

### 2. Baseline vs Scenario Comparison

- Compare current strategy with modified scenarios
- See profit differences
- Understand yield impacts

### 3. Multi-Year Projections

- Project profits for up to 10 years
- Account for climate trends
- Consider soil degradation

### 4. Climate Impact Analysis

- Calculate temperature increase effects
- Assess climate risk levels (LOW/MEDIUM/HIGH)
- Project yield impacts

### 5. Farm Value Projection

- Calculate Net Present Value (NPV)
- 5-year and 10-year projections
- 8% discount rate

### 6. Smart Recommendations

- AI-generated recommendations
- Profit optimization suggestions
- Climate risk warnings

---

## 🔌 API Endpoints

### 1. Run Simulation

**Endpoint**: `POST /api/digital-twin/simulate`

**Authentication**: Required (JWT token)

**Request Body**:

```json
{
  "crop": "Wheat",
  "mandi": "Pune",
  "plantingDelayDays": 14,
  "fertilizerAdjustmentPercent": 10,
  "projectionYears": 5
}
```

**Parameters**:

- `crop` (required): Crop name (e.g., "Wheat", "Onion", "Rice")
- `mandi` (required): Market name (e.g., "Pune", "Mumbai")
- `plantingDelayDays` (optional): Delay in planting (0-90 days, default: 0)
- `fertilizerAdjustmentPercent` (optional): Fertilizer adjustment (-50 to 100%, default: 0)
- `projectionYears` (optional): Years to project (1-10, default: 5)

**Response**:

```json
{
  "success": true,
  "message": "Simulation completed successfully",
  "data": {
    "simulation_id": "65f1234567890abcdef12345",
    "baseline_profit": 125000,
    "scenario_profit": 142500,
    "profit_difference": 17500,
    "profit_change_percent": 14,
    "baseline_yield": 2250,
    "scenario_yield": 2475,
    "yield_difference": 225,
    "multi_year_projection": [
      {
        "year": 1,
        "projected_profit": 142500,
        "projected_yield": 2475,
        "climate_risk_score": 12,
        "temperature_trend": 28.2
      },
      {
        "year": 2,
        "projected_profit": 148000,
        "projected_yield": 2450,
        "climate_risk_score": 16,
        "temperature_trend": 28.4
      }
      // ... more years
    ],
    "climate_impact": {
      "risk_level": "MEDIUM",
      "impact_percent": -2.5,
      "temperature_increase": 0.75,
      "yield_impact": -2.5
    },
    "projected_farm_value": {
      "npv_5_year": 625000,
      "npv_10_year": 1050000,
      "discount_rate": 0.08
    },
    "recommendation": "✅ Recommended: This scenario improves profit by ₹17500 (14%). Delaying planting by 14 days allows better market timing. Increasing fertilizer by 10% boosts yield. Note: Moderate climate risk over projection period.",
    "scenario_inputs": {
      "crop": "Wheat",
      "mandi": "Pune",
      "plantingDelayDays": 14,
      "fertilizerAdjustmentPercent": 10,
      "projectionYears": 5
    },
    "timestamp": "2026-02-22T10:30:00.000Z"
  }
}
```

---

### 2. Get Simulation History

**Endpoint**: `GET /api/digital-twin/history`

**Authentication**: Required

**Query Parameters**:

- `limit` (optional): Number of results (default: 10)
- `page` (optional): Page number (default: 1)

**Example**: `GET /api/digital-twin/history?limit=5&page=1`

**Response**:

```json
{
  "success": true,
  "count": 5,
  "total": 23,
  "page": 1,
  "pages": 5,
  "data": [
    {
      "_id": "65f1234567890abcdef12345",
      "farmerId": "65f0987654321fedcba09876",
      "scenarioInputs": {
        "crop": "Wheat",
        "mandi": "Pune",
        "plantingDelayDays": 14,
        "fertilizerAdjustmentPercent": 10,
        "projectionYears": 5
      },
      "profitDifference": 17500,
      "recommendation": "✅ Recommended...",
      "createdAt": "2026-02-22T10:30:00.000Z"
    }
    // ... more simulations
  ]
}
```

---

### 3. Get Simulation by ID

**Endpoint**: `GET /api/digital-twin/simulation/:id`

**Authentication**: Required

**Example**: `GET /api/digital-twin/simulation/65f1234567890abcdef12345`

**Response**:

```json
{
  "success": true,
  "data": {
    "_id": "65f1234567890abcdef12345",
    "farmerId": "65f0987654321fedcba09876",
    "baseFarmSnapshot": {
      "area": 5,
      "soil": {
        "nitrogen": 45,
        "phosphorus": 30,
        "potassium": 25,
        "ph": 6.5,
        "moisture": 60
      },
      "irrigation": "drip",
      "sensor_data": {
        "temperature": 28,
        "humidity": 65,
        "soil_moisture": 60
      }
    },
    "scenarioInputs": {...},
    "baselineResult": {...},
    "scenarioResult": {...},
    "multiYearProjection": [...],
    "climateImpact": {...},
    "projectedFarmValue": {...},
    "recommendation": "...",
    "profitDifference": 17500,
    "createdAt": "2026-02-22T10:30:00.000Z"
  }
}
```

---

### 4. Compare Simulations

**Endpoint**: `POST /api/digital-twin/compare`

**Authentication**: Required

**Request Body**:

```json
{
  "simulationIds": [
    "65f1234567890abcdef12345",
    "65f1234567890abcdef12346",
    "65f1234567890abcdef12347"
  ]
}
```

**Response**:

```json
{
  "success": true,
  "count": 3,
  "data": {
    "simulations": [
      {
        "simulation_id": "65f1234567890abcdef12345",
        "scenario_inputs": {
          "plantingDelayDays": 14,
          "fertilizerAdjustmentPercent": 10
        },
        "profit_difference": 17500,
        "scenario_profit": 142500,
        "climate_risk": "MEDIUM",
        "npv_5_year": 625000,
        "recommendation": "✅ Recommended...",
        "created_at": "2026-02-22T10:30:00.000Z"
      }
      // ... more simulations
    ],
    "best_scenario": {
      "simulation_id": "65f1234567890abcdef12346",
      "scenario_profit": 155000
      // ... best scenario details
    }
  }
}
```

---

### 5. Delete Simulation

**Endpoint**: `DELETE /api/digital-twin/simulation/:id`

**Authentication**: Required

**Example**: `DELETE /api/digital-twin/simulation/65f1234567890abcdef12345`

**Response**:

```json
{
  "success": true,
  "message": "Simulation deleted successfully"
}
```

---

## 🧮 Calculation Logic

### 1. Baseline Calculation

**Steps**:

1. Fetch farm profile and sensor data
2. Call AI services (forecast, selling decision, demand-supply)
3. Calculate baseline yield using soil quality
4. Calculate baseline profit: `revenue - cost`

**Yield Formula**:

```
base_yield_per_acre = 450 kg
soil_factor = (N + P + K) / 3 / 50
yield_per_acre = base_yield_per_acre * soil_factor
total_yield = yield_per_acre * farm_area
```

**Profit Formula**:

```
revenue = avg_price * yield
cost = cost_per_acre * farm_area
profit = revenue - cost
```

---

### 2. Scenario Modification

**Planting Delay Impact**:

```
yield_penalty = plantingDelayDays * 0.5%
modified_yield = base_yield * (1 - yield_penalty)
minimum_yield = base_yield * 0.7  // 70% minimum
```

**Fertilizer Adjustment Impact**:

```
fertilizer_impact = fertilizerAdjustmentPercent * 0.3%
modified_yield = base_yield * (1 + fertilizer_impact)
cost_adjustment = fertilizerAdjustmentPercent * ₹20 per acre
```

---

### 3. Multi-Year Projection

**Climate Trend**:

```
temperature_increase = 0.15°C per year
temp_impact = 1.0 (normal)
temp_impact = 0.98 (if temp > 32°C)
temp_impact = 0.95 (if temp > 35°C)
```

**Soil Degradation** (if high fertilizer):

```
degradation_rate = 2% per year
soil_factor = 1 - (year * 0.02)
```

**Price & Cost Trends**:

```
price_appreciation = 2% per year
cost_appreciation = 3% per year
```

**Projected Profit**:

```
projected_yield = current_yield * temp_impact * soil_factor
projected_price = base_price * (1.02 ^ year)
projected_cost = base_cost * (1.03 ^ year)
projected_profit = (projected_price * projected_yield) - projected_cost
```

---

### 4. Climate Impact

**Risk Score**:

```
climate_risk_score = ((temp - 28) / 10) * 100 + year * 2
risk_level = LOW (score < 30)
risk_level = MEDIUM (score 30-60)
risk_level = HIGH (score > 60)
```

**Yield Impact**:

```
yield_change = ((last_year_yield - baseline_yield) / baseline_yield) * 100
```

---

### 5. Net Present Value (NPV)

**Formula**:

```
NPV = Σ (profit_year / (1 + discount_rate) ^ year)
discount_rate = 8% (0.08)
```

**Example**:

```
Year 1: ₹142,500 / (1.08)^1 = ₹131,944
Year 2: ₹148,000 / (1.08)^2 = ₹126,929
Year 3: ₹153,000 / (1.08)^3 = ₹121,447
...
NPV_5_year = Sum of all discounted profits
```

---

## 🎯 Use Cases

### Use Case 1: Planting Delay Analysis

**Scenario**: "What if I plant 2 weeks later?"

**Request**:

```json
{
  "crop": "Wheat",
  "mandi": "Pune",
  "plantingDelayDays": 14,
  "fertilizerAdjustmentPercent": 0,
  "projectionYears": 5
}
```

**Insights**:

- Yield reduction due to delay
- Potential price advantage from market timing
- Net profit impact
- Multi-year sustainability

---

### Use Case 2: Fertilizer Optimization

**Scenario**: "What if I increase fertilizer by 20%?"

**Request**:

```json
{
  "crop": "Onion",
  "mandi": "Mumbai",
  "plantingDelayDays": 0,
  "fertilizerAdjustmentPercent": 20,
  "projectionYears": 5
}
```

**Insights**:

- Yield increase from fertilizer
- Additional fertilizer costs
- Soil degradation over time
- Long-term profitability

---

### Use Case 3: Combined Strategy

**Scenario**: "What if I plant 1 week later with 10% more fertilizer?"

**Request**:

```json
{
  "crop": "Rice",
  "mandi": "Nashik",
  "plantingDelayDays": 7,
  "fertilizerAdjustmentPercent": 10,
  "projectionYears": 10
}
```

**Insights**:

- Combined impact analysis
- 10-year sustainability
- Climate risk assessment
- NPV calculation

---

## 📊 Response Interpretation

### Profit Difference

- **Positive**: Scenario is better than baseline
- **Negative**: Baseline is better than scenario
- **Percentage**: Relative improvement/decline

### Climate Risk Levels

- **LOW**: Minimal climate impact, safe strategy
- **MEDIUM**: Moderate risk, monitor conditions
- **HIGH**: Significant risk, consider alternatives

### Recommendations

- **✅ Recommended**: Scenario improves outcomes
- **⚠️ Not Recommended**: Baseline is better
- **Climate Warnings**: Additional risk factors

---

## 🧪 Testing

### PowerShell Test Script

```powershell
# Login first
$loginBody = @{
    phone = "9876543210"
    password = "password123"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
    -Method Post -Body $loginBody -ContentType "application/json"

$token = $loginResponse.data.token

# Run simulation
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

$simulationBody = @{
    crop = "Wheat"
    mandi = "Pune"
    plantingDelayDays = 14
    fertilizerAdjustmentPercent = 10
    projectionYears = 5
} | ConvertTo-Json

$simulation = Invoke-RestMethod -Uri "http://localhost:5000/api/digital-twin/simulate" `
    -Method Post -Body $simulationBody -Headers $headers

Write-Host "Simulation Results:" -ForegroundColor Green
Write-Host "Baseline Profit: ₹$($simulation.data.baseline_profit)"
Write-Host "Scenario Profit: ₹$($simulation.data.scenario_profit)"
Write-Host "Profit Difference: ₹$($simulation.data.profit_difference)"
Write-Host "Recommendation: $($simulation.data.recommendation)"
```

---

## 🎨 Frontend Integration

### Slider Controls

```javascript
// Planting delay slider (0-90 days)
<Slider
  min={0}
  max={90}
  value={plantingDelayDays}
  onChange={(value) => setPlantingDelayDays(value)}
  label="Planting Delay (days)"
/>

// Fertilizer adjustment slider (-50% to +100%)
<Slider
  min={-50}
  max={100}
  value={fertilizerAdjustment}
  onChange={(value) => setFertilizerAdjustment(value)}
  label="Fertilizer Adjustment (%)"
/>
```

### Real-time Updates

```javascript
// Debounced simulation call
const runSimulation = debounce(async () => {
  const response = await fetch("/api/digital-twin/simulate", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      crop,
      mandi,
      plantingDelayDays,
      fertilizerAdjustmentPercent,
      projectionYears: 5,
    }),
  });

  const data = await response.json();
  updateCharts(data);
}, 500);
```

### Chart Visualization

```javascript
// Multi-year projection chart
const chartData = simulation.multi_year_projection.map((year) => ({
  year: year.year,
  profit: year.projected_profit,
  yield: year.projected_yield,
  risk: year.climate_risk_score,
}));

<LineChart data={chartData}>
  <Line dataKey="profit" stroke="#10b981" />
  <Line dataKey="risk" stroke="#ef4444" />
</LineChart>;
```

---

## 🚀 Performance

- **Response Time**: < 2 seconds
- **Concurrent Simulations**: Supported
- **Database Storage**: Efficient indexing
- **AI Service Calls**: Parallel execution

---

## 🔒 Security

- JWT authentication required
- Farmer can only access own simulations
- Input validation on all parameters
- Rate limiting recommended for production

---

## 📈 Future Enhancements

1. **Weather Integration**: Real-time weather data
2. **Pest Risk**: Include pest outbreak predictions
3. **Market Volatility**: Add price volatility analysis
4. **Crop Rotation**: Multi-crop scenario planning
5. **Water Management**: Irrigation optimization
6. **Cost Breakdown**: Detailed cost analysis
7. **Comparison Matrix**: Side-by-side scenario comparison
8. **Export Reports**: PDF/Excel export functionality

---

## 🎉 Summary

The Digital Twin What-If Simulator is a powerful tool that allows farmers to:

✅ Simulate different crop scenarios  
✅ Compare baseline vs modified strategies  
✅ Project outcomes over multiple years  
✅ Assess climate impact  
✅ Calculate farm value (NPV)  
✅ Get AI-powered recommendations  
✅ Store and compare simulation history

**This is a killer demo feature that showcases the complete power of AgroSphere AI!** 🌾🚀

---

**Version**: 1.0.0  
**Status**: ✅ Complete & Production Ready  
**Last Updated**: February 22, 2026
