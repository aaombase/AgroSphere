# ⚡ Quick Start - Climate Resilience Service

## Get Running in 3 Minutes

### Step 1: Install Dependencies

```bash
cd climate-resilience-service
pip install -r requirements.txt
```

### Step 2: Run Service

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8001
```

### Step 3: Test

```bash
curl http://localhost:8001/health
```

**Done!** 🎉 Service running at http://localhost:8001

---

## Quick Test

### Test Resilience Calculation

```bash
curl -X POST http://localhost:8001/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "crop": "Wheat",
    "region": "Pune",
    "season": "Rabi",
    "sensor_data": {
      "soil_moisture": 35.0,
      "temperature": 24.0,
      "humidity": 60.0,
      "N": 75.0,
      "P": 38.0,
      "K": 55.0
    },
    "irrigation_available": true,
    "area_hectares": 2.0
  }'
```

### Test Stress Test

```bash
curl -X POST http://localhost:8001/stress-test \
  -H "Content-Type: application/json" \
  -d '{
    "crop": "Wheat",
    "region": "Pune",
    "season": "Rabi",
    "baseline_temperature": 24.0,
    "baseline_rainfall": 350.0,
    "temperature_increase": 5.0,
    "rainfall_decrease_percent": 30.0
  }'
```

---

## View API Documentation

Open in browser: http://localhost:8001/docs

---

## Run Test Suite

```bash
python test_service.py
```

---

## Integration Example

### Python

```python
import requests

response = requests.post('http://localhost:8001/calculate', json={
    "crop": "Wheat",
    "region": "Pune",
    "season": "Rabi",
    "sensor_data": {
        "soil_moisture": 35.0,
        "temperature": 24.0,
        "humidity": 60.0
    }
})

result = response.json()
print(f"Resilience Score: {result['total_score']}")
print(f"Risk Category: {result['risk_category']}")
```

### JavaScript/React Native

```javascript
const response = await fetch("http://localhost:8001/calculate", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    crop: "Wheat",
    region: "Pune",
    season: "Rabi",
    sensor_data: {
      soil_moisture: 35.0,
      temperature: 24.0,
      humidity: 60.0,
    },
  }),
});

const result = await response.json();
console.log(`Score: ${result.total_score}`);
```

---

## What's Next?

1. ✅ Service is running
2. ⏭️ Read [README.md](README.md) for detailed documentation
3. ⏭️ Integrate with your React Native app
4. ⏭️ Connect to hardware sensors
5. ⏭️ Add historical data for better accuracy

---

**That's it!** Your Climate Resilience Service is ready! 🌍
