# 🔴 AgroSphere IoT Hardware - Complete Documentation

## Overview

This folder contains all the hardware-related code and scripts for the AgroSphere AI system. It includes Raspberry Pi sensor integration, backend services, and real-time data transmission.

---

## 📁 Folder Structure

```
Iot hardware/
├── raspberry_pi/                    # RPi sensor scripts
│   ├── sensor_to_backend.py        # Basic: Sends sensor data to Flask
│   ├── sensor_with_terravitals.py  # Advanced: Adds TerraVitals AI
│   ├── sensor_with_ai_dashboard.py # Complete: AI + Dashboard support
│   └── sensor_complete_integration.py # Full integration
│
├── backend/                         # Old backend (deprecated)
│   └── iot_receiver.py             # Legacy receiver
│
├── ngrok.exe                        # Tunnel for public access
├── README.md                        # This file
└── HARDWARE_SETUP.md               # Hardware setup guide
```

---

## 🔴 Raspberry Pi Setup

### Hardware Requirements:

```
┌─────────────────────────────────────────────────────┐
│  Component              Model         Pin/Interface │
├─────────────────────────────────────────────────────┤
│  Raspberry Pi           Any model     -             │
│  Temperature/Humidity   DHT11         GPIO 27       │
│  Soil Moisture Sensor   Analog/Digital GPIO 17      │
│  NPK Sensor             (Simulated)   -             │
│  pH Sensor              (Simulated)   -             │
│  Power Supply           5V 2.5A       -             │
│  SD Card                16GB+         -             │
└─────────────────────────────────────────────────────┘
```

### Wiring Diagram:

```
Raspberry Pi GPIO Layout:
┌─────────────────────────────────────┐
│  3.3V  ●  ●  5V                     │
│  GPIO2 ●  ●  5V                     │
│  GPIO3 ●  ●  GND                    │
│  GPIO4 ●  ●  GPIO14                 │
│  GND    ●  ●  GPIO15                │
│  GPIO17 ●  ●  GPIO18  ← Soil       │
│  GPIO27 ●  ●  GND     ← DHT11      │
│  GPIO22 ●  ●  GPIO23                │
│  3.3V  ●  ●  GPIO24                 │
│  ...                                │
└─────────────────────────────────────┘

DHT11 Sensor:
┌──────────┐
│   DHT11  │
│  ┌────┐  │
│  │ ▓▓ │  │
│  └────┘  │
│  │││││   │
└──┬┬┬┬┬───┘
   │││││
   VCC GND DATA NC
    │   │   │
    │   │   └─→ GPIO 27
    │   └─────→ GND
    └─────────→ 3.3V

Soil Moisture Sensor:
┌──────────────┐
│   Moisture   │
│   Sensor     │
│  ┌────────┐  │
│  │ ▓▓▓▓▓▓ │  │ ← Insert in soil
│  └────────┘  │
│     │││      │
└─────┬┬┬──────┘
      │││
      VCC GND DO
       │   │   │
       │   │   └─→ GPIO 17
       │   └─────→ GND
       └─────────→ 3.3V
```

### Software Installation:

```bash
# Update system
sudo apt-get update
sudo apt-get upgrade -y

# Install Python dependencies
sudo apt-get install python3-pip python3-dev -y

# Install required libraries
pip3 install adafruit-circuitpython-dht
pip3 install RPi.GPIO
pip3 install requests

# Install system libraries for DHT11
sudo apt-get install libgpiod2 -y
```

---

## 📊 Sensor Scripts

### 1. sensor_to_backend.py (Basic)

**Purpose:** Sends sensor data to Flask backend only

**Features:**
- ✅ Reads DHT11 (temperature, humidity)
- ✅ Reads soil moisture sensor
- ✅ Simulates NPK and pH sensors
- ✅ Auto-detects location via IP
- ✅ Sends to Flask backend via ngrok
- ❌ No TerraVitals AI integration
- ❌ No AI dashboard support

**Usage:**
```bash
python3 sensor_to_backend.py
```

**Output:**
```
📊 Sensor Data:
   Temp: 31.0°C | Humidity: 27.2% | Moisture: 0.0%
✅ Sent to backend | Success: 17 | Errors: 0
```

**Configuration:**
```python
BACKEND_URL = "https://your-ngrok-url.ngrok-free.dev/api/sensor-data"
DHT11_PIN = board.D27
SOIL_MOISTURE_PIN = 17
SEND_INTERVAL = 2  # seconds
```

---

### 2. sensor_with_terravitals.py (Advanced)

**Purpose:** Adds TerraVitals AI analysis

**Features:**
- ✅ All features from sensor_to_backend.py
- ✅ Sends data to TerraVitals Engine
- ✅ Shows AI analysis in RPi terminal
- ❌ AI not visible on web dashboard

**Usage:**
```bash
python3 sensor_with_terravitals.py
```

**Output:**
```
📊 Sensor Data:
   Temp: 31.0°C | Humidity: 27.2% | Moisture: 0.0%
✅ Flask Backend | Success: 17 | Errors: 0

🤖 TerraVitals AI Analysis:
   Health Score: 76/100
   Limiting Factor: CRITICAL_MOISTURE_DEFICIT
   Fix Cost: ₹3827.28
   💡 Remedy: Irrigate immediately...
✅ TerraVitals | Success: 17 | Errors: 0
```

**Configuration:**
```python
FLASK_ENDPOINT = "https://your-ngrok-url.ngrok-free.dev/api/sensor-data"
TERRAVITALS_ENDPOINT = "http://10.188.78.252:8000/api/v1/terra-vitals/analyze"
CROP_TYPE = "wheat"
FIELD_SIZE_ACRES = 2.5
```

---

### 3. sensor_with_ai_dashboard.py (Complete) ⭐ RECOMMENDED

**Purpose:** Full integration with web dashboard support

**Features:**
- ✅ All features from sensor_with_terravitals.py
- ✅ Forwards AI analysis to Flask backend
- ✅ AI visible on web dashboard
- ✅ Your friend can see AI recommendations

**Usage:**
```bash
python3 sensor_with_ai_dashboard.py
```

**Output:**
```
📊 Sensor Data:
   Temp: 31.0°C | Humidity: 27.2% | Moisture: 0.0%
✅ Flask Sensor | Success: 17 | Errors: 0

🤖 TerraVitals AI Analysis:
   Health Score: 76/100
   Limiting Factor: CRITICAL_MOISTURE_DEFICIT
   Fix Cost: ₹3827.28
✅ TerraVitals | Success: 17 | Errors: 0
✅ Flask AI | Success: 17 | Errors: 0  ← NEW!
```

**Configuration:**
```python
NGROK_BASE_URL = "https://your-ngrok-url.ngrok-free.dev"
FLASK_SENSOR_ENDPOINT = f"{NGROK_BASE_URL}/api/sensor-data"
FLASK_AI_ENDPOINT = f"{NGROK_BASE_URL}/api/terravitals-analysis"
TERRAVITALS_ENDPOINT = "http://10.188.78.252:8000/api/v1/terra-vitals/analyze"
```

---

## 🌐 ngrok Setup

### What is ngrok?

ngrok creates a secure tunnel from the public internet to your local Flask backend, allowing your RPi to send data from anywhere.

### Installation:

1. Download from: https://ngrok.com/download
2. Extract ngrok.exe to `Iot hardware/` folder
3. Sign up for free account at https://ngrok.com
4. Get auth token from dashboard

### Usage:

```bash
# Start tunnel
.\ngrok.exe http 5000

# Output:
Forwarding: https://your-url.ngrok-free.dev -> http://localhost:5000
```

### Configuration:

Update RPi scripts with your ngrok URL:
```python
NGROK_BASE_URL = "https://your-url.ngrok-free.dev"
```

---

## 🔄 Data Flow

### Complete System Architecture:

```
┌─────────────────────────────────────────────────────┐
│              Raspberry Pi (Edge Device)             │
│                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │  DHT11   │  │  Soil    │  │   NPK    │        │
│  │  Sensor  │  │ Moisture │  │ (Simul.) │        │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘        │
│       │             │             │               │
│       └─────────────┴─────────────┘               │
│                     │                             │
│              ┌──────▼──────┐                      │
│              │   Python    │                      │
│              │   Script    │                      │
│              └──────┬──────┘                      │
└─────────────────────┼────────────────────────────┘
                      │
                      │ HTTP POST (every 2-5s)
                      │
                      ▼
        ┌─────────────────────────┐
        │    ngrok Tunnel         │
        │  (Public Internet)      │
        └─────────────┬───────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────┐
│           Windows PC (Backend Server)               │
│                                                     │
│  ┌──────────────────┐      ┌──────────────────┐   │
│  │  Flask Backend   │      │  TerraVitals     │   │
│  │  (Port 5000)     │      │  Engine          │   │
│  │                  │      │  (Port 8000)     │   │
│  │  - Stores data   │      │  - AI Analysis   │   │
│  │  - Serves        │      │  - Gemini AI     │   │
│  │    dashboards    │      │  - Prescriptions │   │
│  └────────┬─────────┘      └────────┬─────────┘   │
│           │                         │             │
│           └────────────┬────────────┘             │
│                        │                          │
└────────────────────────┼──────────────────────────┘
                         │
                         ▼
              ┌──────────────────┐
              │  Web Dashboards  │
              │  (Browser)       │
              │                  │
              │  - Basic         │
              │  - AI            │
              │  - Detailed      │
              └──────────────────┘
```

---

## 📊 Data Format

### Sensor Data (Sent to Flask):

```json
{
  "timestamp": "2026-02-27T18:09:36.690352",
  "node_id": "agrosphere_edge_001",
  "location": {
    "latitude": 18.5211,
    "longitude": 73.8502,
    "address": "Pune, Maharashtra, India"
  },
  "temperature_celsius": 30.98,
  "humidity_percent": 27.2,
  "soil_moisture_percent": 0.0,
  "npk": {
    "nitrogen_mg_kg": 145.6,
    "phosphorus_mg_kg": 55.1,
    "potassium_mg_kg": 198.9
  },
  "ph": 6.6,
  "market_warning": true,
  "status": "CRITICAL"
}
```

### TerraVitals Request:

```json
{
  "sensor_data": {
    "temperature_celsius": 30.98,
    "humidity_percent": 27.2,
    "soil_moisture_percent": 0.0,
    "npk": {
      "nitrogen_mg_kg": 145.6,
      "phosphorus_mg_kg": 55.1,
      "potassium_mg_kg": 198.9
    },
    "ph": 6.6,
    "location": {...},
    "timestamp": "2026-02-27T18:09:36.690352"
  },
  "crop_type": "wheat",
  "field_size_acres": 2.5
}
```

---

## 🔧 Troubleshooting

### Issue: DHT11 sensor not reading

**Symptoms:**
```
⚠️  Sensor read failed, retrying...
```

**Solutions:**
1. Check wiring (VCC, GND, DATA)
2. Verify GPIO pin number (27)
3. Install libgpiod2: `sudo apt-get install libgpiod2`
4. Try different DHT11 sensor (may be faulty)

### Issue: Soil moisture always 0% or 100%

**Symptoms:**
```
Moisture: 0.0% (never changes)
```

**Solutions:**
1. Check sensor is inserted in soil
2. Verify wiring (VCC, GND, DO)
3. Check GPIO pin number (17)
4. Calibrate sensor threshold
5. Try analog sensor instead of digital

### Issue: Connection failed to Flask

**Symptoms:**
```
❌ Flask failed: Connection refused
```

**Solutions:**
1. Check ngrok is running
2. Verify ngrok URL in script
3. Check Flask backend is running (port 5000)
4. Test URL in browser first
5. Check firewall settings

### Issue: TerraVitals failed

**Symptoms:**
```
❌ TerraVitals failed: Connection refused
```

**Solutions:**
1. Check TerraVitals engine is running (port 8000)
2. Verify Windows PC IP address
3. Check both devices on same network
4. Test endpoint: `curl http://10.188.78.252:8000/health`

---

## 🚀 Quick Start Guide

### Step 1: Setup Hardware
1. Connect DHT11 to GPIO 27
2. Connect soil moisture to GPIO 17
3. Power on Raspberry Pi

### Step 2: Install Software
```bash
sudo apt-get update
pip3 install adafruit-circuitpython-dht RPi.GPIO requests
```

### Step 3: Configure Script
Edit sensor script:
```python
NGROK_BASE_URL = "https://your-ngrok-url.ngrok-free.dev"
TERRAVITALS_ENDPOINT = "http://your-pc-ip:8000/api/v1/terra-vitals/analyze"
CROP_TYPE = "wheat"
FIELD_SIZE_ACRES = 2.5
```

### Step 4: Run Script
```bash
python3 sensor_with_ai_dashboard.py
```

### Step 5: Verify
- Check RPi terminal for success messages
- Open dashboard in browser
- Verify data is updating

---

## 📈 Performance

### Sensor Reading:
- DHT11: ~2 seconds per read
- Soil Moisture: Instant
- NPK/pH (simulated): Instant

### Data Transmission:
- Send Interval: 2-5 seconds (configurable)
- Network Latency: ~100-500ms (depends on connection)
- Total Cycle Time: ~3-6 seconds

### Resource Usage:
- CPU: ~5-10% (on RPi 3/4)
- Memory: ~50-100 MB
- Network: ~1-2 KB per transmission

---

## 🔒 Security Notes

1. **ngrok Free Tier**: URL changes on restart
2. **API Keys**: Not required for basic setup
3. **Network**: Ensure RPi and PC on same network for TerraVitals
4. **Firewall**: May need to allow port 8000

---

## 📚 Additional Resources

- **Hardware Setup**: See HARDWARE_SETUP.md
- **TerraVitals Docs**: See terra-vitals-engine/HOW_IT_WORKS.md
- **Dashboard Guide**: See HOW_TO_SEE_TERRAVITALS_LOGIC.md
- **Logic Explanation**: See TERRAVITALS_LOGIC_EXPLAINED.md

---

## 🎯 Recommended Setup

For best results, use:
- **RPi Script**: sensor_with_ai_dashboard.py
- **Flask Backend**: Running on Windows PC (port 5000)
- **TerraVitals**: Running on Windows PC (port 8000)
- **ngrok**: Forwarding port 5000
- **Dashboard**: ai_dashboard.html or detailed_analysis.html

This gives you:
- ✅ Real-time sensor data
- ✅ AI analysis
- ✅ Web dashboard for sharing
- ✅ Complete logic visibility

---

**AgroSphere IoT Hardware - Connecting Farms to Intelligence** 🔴🌾
