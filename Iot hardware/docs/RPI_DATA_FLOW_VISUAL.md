# 🔄 Raspberry Pi Data Flow - Visual Guide

## 📊 How Data Moves from Sensors to Your Services

This document explains EXACTLY how the Raspberry Pi reads sensors and sends data to the internet.

---

## 🎯 The Complete Journey

```
PHYSICAL SENSORS → RASPBERRY PI → PYTHON SCRIPT → FLASK BACKEND → NGROK → INTERNET
```

---

## 1️⃣ PHYSICAL SENSORS (Hardware Layer)

### DHT11 Temperature & Humidity Sensor

```
┌─────────────────────────────────────┐
│       DHT11 SENSOR                  │
│                                     │
│   ┌─────────────────┐              │
│   │   [DHT11 Chip]  │              │
│   └─────────────────┘              │
│          │                          │
│          │ 3 Wires                  │
│          ▼                          │
│   ┌──────────────────┐             │
│   │ VCC  → 3.3V      │             │
│   │ DATA → GPIO 27   │             │
│   │ GND  → Ground    │             │
│   └──────────────────┘             │
│                                     │
│   Measures:                         │
│   • Temperature (0-50°C)            │
│   • Humidity (20-90%)               │
│                                     │
└─────────────────────────────────────┘
```

### Soil Moisture Sensor

```
┌─────────────────────────────────────┐
│    SOIL MOISTURE SENSOR             │
│                                     │
│   ┌─────────────────┐              │
│   │  [Probe in Soil]│              │
│   └─────────────────┘              │
│          │                          │
│          │ 3 Wires                  │
│          ▼                          │
│   ┌──────────────────┐             │
│   │ VCC → 3.3V       │             │
│   │ DO  → GPIO 17    │             │
│   │ GND → Ground     │             │
│   └──────────────────┘             │
│                                     │
│   Measures:                         │
│   • Digital Output                  │
│   • HIGH = Dry (0%)                 │
│   • LOW  = Wet (100%)               │
│                                     │
└─────────────────────────────────────┘
```

---

## 2️⃣ RASPBERRY PI (Hardware Controller)

```
┌───────────────────────────────────────────────────────┐
│                  RASPBERRY PI                          │
│                  IP: 10.64.34.193                      │
│                                                        │
│   ┌────────────────────────────────────────┐         │
│   │         GPIO PINS                       │         │
│   │                                         │         │
│   │   Pin 1  → 3.3V Power                  │         │
│   │   Pin 6  → Ground                      │         │
│   │   Pin 9  → Ground                      │         │
│   │   GPIO 27 → DHT11 Data                 │         │
│   │   GPIO 17 → Soil Moisture Data         │         │
│   │                                         │         │
│   └────────────────────────────────────────┘         │
│                                                        │
│   Operating System: Raspberry Pi OS (Linux)           │
│   Python Version: 3.x                                 │
│   Network: WiFi Connected                             │
│                                                        │
└───────────────────────────────────────────────────────┘
```

---

## 3️⃣ PYTHON SCRIPT (Software Layer)

### File: `sensor_to_backend.py`

```
┌─────────────────────────────────────────────────────────────┐
│                    PYTHON SCRIPT FLOW                        │
└─────────────────────────────────────────────────────────────┘

START
  │
  ▼
┌─────────────────────────────────────┐
│  1. IMPORT LIBRARIES                │
│  ├─ adafruit_dht (DHT11 sensor)     │
│  ├─ RPi.GPIO (Soil sensor)          │
│  ├─ requests (HTTP client)          │
│  ├─ asyncio (Async operations)      │
│  └─ json (Data formatting)          │
└─────────────────────────────────────┘
  │
  ▼
┌─────────────────────────────────────┐
│  2. CONFIGURATION                   │
│  ├─ Backend URL (ngrok)             │
│  ├─ GPIO Pins (27, 17)              │
│  ├─ Send Interval (2 seconds)       │
│  └─ Moving Average (5 samples)      │
└─────────────────────────────────────┘
  │
  ▼
┌─────────────────────────────────────┐
│  3. INITIALIZE SENSORS              │
│  ├─ Create DHT11 object             │
│  ├─ Setup GPIO for Soil Sensor      │
│  └─ Create Moving Average filters   │
└─────────────────────────────────────┘
  │
  ▼
┌─────────────────────────────────────┐
│  4. MAIN LOOP (Infinite)            │
│     │                                │
│     ├─ READ DHT11                   │
│     │  ├─ Attempt 1                 │
│     │  ├─ If fail: Wait 2s          │
│     │  ├─ Attempt 2                 │
│     │  ├─ If fail: Wait 2s          │
│     │  └─ Attempt 3                 │
│     │                                │
│     ├─ READ SOIL MOISTURE           │
│     │  └─ Digital read from GPIO 17 │
│     │                                │
│     ├─ APPLY MOVING AVERAGE         │
│     │  ├─ Add to buffer (size 5)    │
│     │  └─ Calculate average         │
│     │                                │
│     ├─ BUSINESS LOGIC               │
│     │  ├─ Check: temp > 35°C?       │
│     │  ├─ Check: moisture < 20%?    │
│     │  └─ Set warning flag          │
│     │                                │
│     ├─ CREATE JSON                  │
│     │  {                             │
│     │    "timestamp": "...",         │
│     │    "node_id": "...",           │
│     │    "location": {...},          │
│     │    "temperature": 29.17,       │
│     │    "humidity": 36.33,          │
│     │    "moisture": 0.0,            │
│     │    "warning": true,            │
│     │    "status": "CRITICAL"        │
│     │  }                             │
│     │                                │
│     ├─ PRINT TO CONSOLE             │
│     │  └─ Show JSON data             │
│     │                                │
│     ├─ HTTP POST TO BACKEND         │
│     │  ├─ URL: ngrok URL             │
│     │  ├─ Method: POST               │
│     │  ├─ Headers: JSON              │
│     │  └─ Timeout: 5 seconds         │
│     │                                │
│     ├─ CHECK RESPONSE               │
│     │  ├─ 200 OK: Success ✅         │
│     │  └─ Error: Show error ❌       │
│     │                                │
│     └─ WAIT 2 SECONDS               │
│        └─ Loop again                 │
│                                      │
└─────────────────────────────────────┘
```

---

## 4️⃣ DATA EXTRACTION (How Sensors Are Read)

### DHT11 Reading Process

```
┌─────────────────────────────────────────────────────┐
│  DHT11 SENSOR READING                                │
├─────────────────────────────────────────────────────┤
│                                                      │
│  Step 1: Send Start Signal                          │
│  ├─ Python: device.temperature                      │
│  └─ GPIO 27 sends pulse to DHT11                    │
│                                                      │
│  Step 2: DHT11 Responds                             │
│  ├─ Sends 40 bits of data                           │
│  ├─ First 16 bits: Humidity                         │
│  ├─ Next 16 bits: Temperature                       │
│  └─ Last 8 bits: Checksum                           │
│                                                      │
│  Step 3: Library Decodes                            │
│  ├─ adafruit_dht library parses bits                │
│  ├─ Converts to decimal values                      │
│  └─ Returns: temp=29.17, humidity=36.33             │
│                                                      │
│  Step 4: Error Handling                             │
│  ├─ If checksum fails: RuntimeError                 │
│  ├─ Retry after 2 seconds                           │
│  └─ Max 3 attempts                                  │
│                                                      │
│  Step 5: Moving Average Filter                      │
│  ├─ Buffer: [28.5, 29.0, 29.1, 29.2, 29.17]        │
│  ├─ Calculate: (28.5+29.0+29.1+29.2+29.17)/5        │
│  └─ Output: 29.0 (smoothed value)                   │
│                                                      │
└─────────────────────────────────────────────────────┘
```

### Soil Moisture Reading Process

```
┌─────────────────────────────────────────────────────┐
│  SOIL MOISTURE SENSOR READING                        │
├─────────────────────────────────────────────────────┤
│                                                      │
│  Step 1: Read Digital Pin                           │
│  ├─ Python: GPIO.input(17)                          │
│  └─ Returns: 0 (LOW) or 1 (HIGH)                    │
│                                                      │
│  Step 2: Convert to Percentage                      │
│  ├─ If LOW (0): Soil is WET → 100%                  │
│  └─ If HIGH (1): Soil is DRY → 0%                   │
│                                                      │
│  Step 3: Moving Average Filter                      │
│  ├─ Buffer: [0, 0, 0, 0, 0]                         │
│  ├─ Calculate: (0+0+0+0+0)/5                        │
│  └─ Output: 0.0% (smoothed value)                   │
│                                                      │
│  Note: This is a DIGITAL sensor                     │
│  ├─ Only 2 states: Wet or Dry                       │
│  ├─ No analog values (0-100%)                       │
│  └─ For analog: Use ADS1115 ADC module              │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## 5️⃣ HTTP POST (Sending Data to Backend)

```
┌─────────────────────────────────────────────────────┐
│  HTTP POST REQUEST                                   │
├─────────────────────────────────────────────────────┤
│                                                      │
│  Python Code:                                        │
│  ────────────                                        │
│  response = requests.post(                           │
│      url="https://ngrok-url/api/sensor-data",       │
│      json=data,                                      │
│      timeout=5                                       │
│  )                                                   │
│                                                      │
│  HTTP Request:                                       │
│  ─────────────                                       │
│  POST /api/sensor-data HTTP/1.1                     │
│  Host: mamie-prognosticable-chadwick.ngrok-free.dev │
│  Content-Type: application/json                     │
│  Content-Length: 234                                │
│                                                      │
│  {                                                   │
│    "timestamp": "2026-02-25T11:28:21.434664",       │
│    "node_id": "agrosphere_edge_001",                │
│    "location": {                                     │
│      "latitude": 0.0,                                │
│      "longitude": 0.0,                               │
│      "address": "Your Farm Location"                 │
│    },                                                │
│    "temperature_celsius": 29.17,                    │
│    "humidity_percent": 36.33,                       │
│    "soil_moisture_percent": 0.0,                    │
│    "market_warning": true,                          │
│    "status": "CRITICAL"                             │
│  }                                                   │
│                                                      │
│  HTTP Response:                                      │
│  ──────────────                                      │
│  HTTP/1.1 200 OK                                    │
│  Content-Type: application/json                     │
│                                                      │
│  {                                                   │
│    "status": "success",                             │
│    "message": "Data received"                       │
│  }                                                   │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## 6️⃣ FLASK BACKEND (Windows PC)

```
┌─────────────────────────────────────────────────────┐
│  FLASK SERVER (iot_receiver.py)                      │
├─────────────────────────────────────────────────────┤
│                                                      │
│  1. Receive POST Request                            │
│     └─ Endpoint: /api/sensor-data                   │
│                                                      │
│  2. Parse JSON Data                                 │
│     └─ Extract all fields                           │
│                                                      │
│  3. Store in Memory                                 │
│     ├─ latest_data = {...}                          │
│     ├─ data_history.append(...)                     │
│     └─ Keep last 100 readings                       │
│                                                      │
│  4. Print to Console                                │
│     └─ Show timestamp, values, status               │
│                                                      │
│  5. Return Success Response                         │
│     └─ {"status": "success"}                        │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## 7️⃣ NGROK TUNNEL (Public Access)

```
┌─────────────────────────────────────────────────────┐
│  NGROK TUNNEL                                        │
├─────────────────────────────────────────────────────┤
│                                                      │
│  Local:                                              │
│  └─ http://localhost:5000                           │
│                                                      │
│  Public:                                             │
│  └─ https://mamie-prognosticable-                   │
│            chadwick.ngrok-free.dev                   │
│                                                      │
│  Features:                                           │
│  ├─ HTTPS encryption                                │
│  ├─ Public URL                                      │
│  ├─ Accessible from anywhere                        │
│  └─ No port forwarding needed                       │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## 8️⃣ DATA ACCESS (How to Extract Data)

### Method 1: Browser (Dashboard)

```
┌─────────────────────────────────────┐
│  Open Browser                       │
│  └─ Go to: https://ngrok-url/      │
│                                     │
│  See Dashboard:                     │
│  ├─ Latest temperature              │
│  ├─ Latest humidity                 │
│  ├─ Latest moisture                 │
│  ├─ Warning status                  │
│  └─ Auto-refresh every 5s           │
└─────────────────────────────────────┘
```

### Method 2: API Call (Python)

```python
import requests

# Get latest data
response = requests.get(
    'https://mamie-prognosticable-chadwick.ngrok-free.dev/api/sensor-data'
)
data = response.json()

# Extract values
temp = data['temperature_celsius']
humidity = data['humidity_percent']
moisture = data['soil_moisture_percent']
location = data['location']

print(f"Temperature: {temp}°C")
print(f"Location: {location['address']}")
```

### Method 3: Continuous Monitoring

```python
import time
import requests

while True:
    # Get data
    data = requests.get('https://ngrok-url/api/sensor-data').json()
    
    # Check for warnings
    if data['market_warning']:
        print(f"⚠️ WARNING at {data['location']['address']}")
        print(f"   Temp: {data['temperature_celsius']}°C")
        print(f"   Moisture: {data['soil_moisture_percent']}%")
        
        # Send alert
        send_sms_alert(data)
    
    # Wait 10 seconds
    time.sleep(10)
```

### Method 4: Historical Data

```python
# Get last 100 readings
response = requests.get('https://ngrok-url/api/sensor-history')
history = response.json()

# Calculate average
temps = [r['temperature_celsius'] for r in history]
avg_temp = sum(temps) / len(temps)

print(f"Average temperature: {avg_temp}°C")
```

---

## 🔄 Complete Data Flow Timeline

```
Time: 0s
├─ Raspberry Pi reads DHT11 sensor
├─ Raspberry Pi reads Soil sensor
├─ Apply moving average filter
├─ Create JSON payload
└─ Print to RPi console

Time: 0.2s
├─ Send HTTP POST to Flask backend
└─ Data travels through network

Time: 0.5s
├─ Flask receives data
├─ Store in memory
├─ Print to Flask console
└─ Return success response

Time: 0.7s
├─ RPi receives success response
└─ Print "✅ Sent to backend"

Time: 2s
└─ Loop repeats (every 2 seconds)
```

---

## 📊 Data Storage

```
┌─────────────────────────────────────┐
│  FLASK BACKEND MEMORY               │
├─────────────────────────────────────┤
│                                     │
│  latest_data = {                    │
│    "timestamp": "...",              │
│    "temperature": 29.17,            │
│    ...                              │
│  }                                  │
│                                     │
│  data_history = [                   │
│    {...},  # Reading 1              │
│    {...},  # Reading 2              │
│    {...},  # Reading 3              │
│    ...                              │
│    {...}   # Reading 100 (max)      │
│  ]                                  │
│                                     │
│  Note: Data is NOT saved to disk    │
│  └─ Lost when server restarts       │
│                                     │
└─────────────────────────────────────┘
```

---

## 🎯 Summary

1. **Sensors** → Physical measurements (temp, humidity, moisture)
2. **GPIO Pins** → Electrical signals to Raspberry Pi
3. **Python Script** → Reads GPIO, processes data, creates JSON
4. **HTTP POST** → Sends JSON to Flask backend
5. **Flask Backend** → Receives, stores, provides API
6. **ngrok** → Makes Flask accessible on internet
7. **Your Services** → Access data via API calls

**The entire cycle repeats every 2 seconds!** ⏱️

---

**This is how your Raspberry Pi extracts sensor data and makes it available to the world!** 🌍
