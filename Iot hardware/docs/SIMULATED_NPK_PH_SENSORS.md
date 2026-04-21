# 🔮 Simulated NPK & pH Sensors - Documentation

## 🎯 Overview

Since you don't have physical NPK and pH sensors, I've created a realistic simulation that generates data based on actual agricultural patterns. Perfect for demos and testing!

---

## 📊 What's Included

### Real Sensors (Hardware):
- ✅ DHT11 - Temperature & Humidity
- ✅ Soil Moisture Sensor

### Simulated Sensors (Software):
- 🔮 NPK Sensor - Nitrogen, Phosphorus, Potassium
- 🔮 pH Sensor - Soil acidity/alkalinity

---

## 🧪 NPK Sensor Simulation

### What is NPK?
- **N (Nitrogen)** - Promotes leaf growth
- **P (Phosphorus)** - Promotes root and flower development
- **K (Potassium)** - Overall plant health and disease resistance

### Realistic Values (mg/kg):

| Nutrient | Min | Optimal | Max | Unit |
|----------|-----|---------|-----|------|
| Nitrogen (N) | 20 | 150 | 300 | mg/kg |
| Phosphorus (P) | 10 | 50 | 100 | mg/kg |
| Potassium (K) | 50 | 200 | 400 | mg/kg |

### How Simulation Works:
1. Starts with random base values in optimal range
2. Adds small variations (±5%) each reading
3. Uses moving average filter for smooth changes
4. Stays within realistic agricultural ranges

### Example Output:
```json
"npk": {
  "nitrogen_mg_kg": 145.3,
  "phosphorus_mg_kg": 52.7,
  "potassium_mg_kg": 198.2
}
```

---

## 🧪 pH Sensor Simulation

### What is pH?
Measures soil acidity/alkalinity on a scale of 0-14:
- **< 6.0** - Acidic (needs lime)
- **6.0-7.0** - Slightly acidic (optimal for most crops)
- **7.0** - Neutral
- **> 7.5** - Alkaline (needs sulfur)

### Realistic Values:

| Range | pH Value | Status |
|-------|----------|--------|
| Min | 5.5 | Too Acidic |
| Optimal | 6.5 | Perfect |
| Max | 8.0 | Too Alkaline |

### How Simulation Works:
1. Starts with random pH between 6.0-7.0
2. Adds small variations (±0.2 pH units)
3. Uses moving average filter
4. Stays within realistic range (5.5-8.0)

### Example Output:
```json
"ph": 6.7
```

---

## 🏥 Soil Health Analysis

The system automatically analyzes soil health and provides recommendations:

### Health Status Levels:
- **EXCELLENT** - No issues detected
- **GOOD** - 1-2 minor issues
- **FAIR** - 3-4 issues
- **POOR** - 5+ issues

### Example Analysis:
```json
"soil_health": {
  "status": "GOOD",
  "issues": [
    "Low Nitrogen",
    "Acidic Soil"
  ],
  "recommendations": [
    "Apply nitrogen-rich fertilizer (urea/ammonium)",
    "Apply lime to increase pH"
  ]
}
```

---

## 📋 Complete JSON Output

```json
{
  "timestamp": "2026-02-27T12:30:45.123456",
  "node_id": "agrosphere_edge_001",
  "location": {
    "latitude": 18.7537,
    "longitude": 73.4076,
    "address": "Lonavala, Maharashtra, India"
  },
  
  "temperature_celsius": 27.5,
  "humidity_percent": 65.0,
  "soil_moisture_percent": 45.0,
  
  "npk": {
    "nitrogen_mg_kg": 145.3,
    "phosphorus_mg_kg": 52.7,
    "potassium_mg_kg": 198.2
  },
  
  "ph": 6.7,
  
  "soil_health": {
    "status": "EXCELLENT",
    "issues": [],
    "recommendations": []
  },
  
  "market_warning": false,
  "status": "NORMAL"
}
```

---

## 🚀 How to Use

### Step 1: Copy to Raspberry Pi

```bash
# On Windows
cd "C:\Users\USER\Desktop\AgroSphere AI\Iot hardware\raspberry_pi"
scp sensor_with_npk_ph_simulated.py pi@10.188.78.193:~/agrosphere-iot/sensor_to_backend.py
```

### Step 2: Run on RPi

```bash
cd agrosphere-iot
python3 sensor_to_backend.py
```

### Step 3: View Data

Dashboard: https://your-ngrok-url/

---

## 🎨 Customization

### Change NPK Base Values:

Edit lines 50-52 in the script:
```python
self.nitrogen_base = random.uniform(100, 200)    # Change range
self.phosphorus_base = random.uniform(30, 70)    # Change range
self.potassium_base = random.uniform(150, 250)   # Change range
```

### Change pH Base Value:

Edit line 95:
```python
self.ph_base = random.uniform(6.0, 7.0)  # Change range
```

### Change Variation Amount:

For NPK (line 107-109):
```python
n_variation = random.uniform(-0.05, 0.05)  # ±5% change to ±10%
```

For pH (line 133):
```python
ph_variation = random.uniform(-0.2, 0.2)  # ±0.2 change to ±0.5
```

---

## 📊 Use Cases

### 1. Demo/Presentation
Show complete agricultural monitoring without physical sensors

### 2. Testing
Test your backend and dashboard with realistic data

### 3. Development
Develop features before buying expensive sensors

### 4. Training Dataset
Generate training data for ML models

### 5. Proof of Concept
Show investors/clients the complete system

---

## 🔄 Upgrading to Real Sensors

When you get physical NPK and pH sensors:

### NPK Sensor (e.g., RS485 NPK Sensor):
```python
class NPKSensor:
    def __init__(self, port='/dev/ttyUSB0'):
        self.serial = serial.Serial(port, 9600)
    
    async def read(self):
        # Send command to sensor
        self.serial.write(b'\x01\x03\x00\x00\x00\x03\x05\xCB')
        response = self.serial.read(11)
        
        # Parse response
        nitrogen = int.from_bytes(response[3:5], 'big')
        phosphorus = int.from_bytes(response[5:7], 'big')
        potassium = int.from_bytes(response[7:9], 'big')
        
        return {
            'nitrogen_mg_kg': nitrogen,
            'phosphorus_mg_kg': phosphorus,
            'potassium_mg_kg': potassium
        }
```

### pH Sensor (e.g., Analog pH Sensor with ADS1115):
```python
import board
import busio
import adafruit_ads1x15.ads1115 as ADS
from adafruit_ads1x15.analog_in import AnalogIn

class pHSensor:
    def __init__(self):
        i2c = busio.I2C(board.SCL, board.SDA)
        ads = ADS.ADS1115(i2c)
        self.chan = AnalogIn(ads, ADS.P0)
    
    async def read(self):
        voltage = self.chan.voltage
        ph = 7.0 + ((2.5 - voltage) / 0.18)  # Calibration formula
        return round(ph, 2)
```

---

## 💡 Tips

1. **Realistic Variations** - The simulation adds small random changes to mimic real sensor behavior
2. **Moving Average** - Smooths out variations for stable readings
3. **Range Limits** - Values stay within realistic agricultural ranges
4. **Soil Health** - Automatic analysis provides actionable insights
5. **Demo Ready** - Perfect for presentations and testing

---

## 📚 Agricultural Reference Values

### Optimal NPK for Common Crops:

| Crop | N (mg/kg) | P (mg/kg) | K (mg/kg) | pH |
|------|-----------|-----------|-----------|-----|
| Rice | 150-200 | 40-60 | 150-200 | 5.5-6.5 |
| Wheat | 120-180 | 30-50 | 120-180 | 6.0-7.0 |
| Corn | 180-250 | 50-80 | 180-250 | 5.8-7.0 |
| Tomato | 150-200 | 60-100 | 200-300 | 6.0-6.8 |
| Potato | 120-180 | 80-120 | 250-350 | 5.0-6.0 |

---

## 🎯 Summary

✅ Realistic NPK simulation (N, P, K values)
✅ Realistic pH simulation (5.5-8.0 range)
✅ Automatic soil health analysis
✅ Actionable recommendations
✅ Perfect for demos without physical sensors
✅ Easy to upgrade to real sensors later

**Your complete agricultural monitoring system is ready - even without physical NPK and pH sensors!** 🌾🔬

