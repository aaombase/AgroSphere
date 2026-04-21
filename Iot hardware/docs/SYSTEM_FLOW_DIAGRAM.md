# 🌾 AgroSphere AI - System Flow & Architecture

## 📊 Complete System Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                    RASPBERRY PI (IoT Edge Node)                      │
│                         IP: 10.64.34.193                             │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ GPIO Pins
                                    ▼
        ┌───────────────────────────────────────────────┐
        │           HARDWARE SENSORS                     │
        ├───────────────────────────────────────────────┤
        │                                                │
        │  📡 DHT11 Sensor (GPIO 27)                    │
        │     ├─ Temperature (°C)                       │
        │     └─ Humidity (%)                           │
        │                                                │
        │  🌱 Soil Moisture Sensor (GPIO 17)            │
        │     └─ Moisture Level (%)                     │
        │                                                │
        └───────────────────────────────────────────────┘
                                    │
                                    │ Read every 2 seconds
                                    ▼
        ┌───────────────────────────────────────────────┐
        │      PYTHON SCRIPT (sensor_to_backend.py)     │
        ├───────────────────────────────────────────────┤
        │                                                │
        │  1️⃣ Read DHT11 (with retry logic)            │
        │     └─ 3 attempts, 2s delay                   │
        │                                                │
        │  2️⃣ Read Soil Moisture                        │
        │                                                │
        │  3️⃣ Apply Moving Average Filter               │
        │     └─ Window size: 5 samples                 │
        │                                                │
        │  4️⃣ Business Logic Analysis                   │
        │     ├─ Check: Temp > 35°C?                    │
        │     ├─ Check: Moisture < 20%?                 │
        │     └─ Set: market_warning flag               │
        │                                                │
        │  5️⃣ Create JSON Payload                       │
        │                                                │
        └───────────────────────────────────────────────┘
                                    │
                                    │ HTTP POST (JSON)
                                    │ Every 2 seconds
                                    ▼
        ┌───────────────────────────────────────────────┐
        │         WINDOWS PC (Backend Server)            │
        │              IP: 192.168.1.8                   │
        ├───────────────────────────────────────────────┤
        │                                                │
        │  🐍 Flask Server (iot_receiver.py)            │
        │     └─ Port: 5000                             │
        │                                                │
        │  📥 Receives JSON Data                         │
        │     └─ Endpoint: /api/sensor-data             │
        │                                                │
        │  💾 Stores in Memory                           │
        │     └─ Last 100 readings                      │
        │                                                │
        │  📊 Provides API Endpoints                     │
        │     ├─ GET  /api/sensor-data                  │
        │     ├─ GET  /api/sensor-history               │
        │     ├─ GET  /api/health                       │
        │     └─ GET  / (Dashboard)                     │
        │                                                │
        └───────────────────────────────────────────────┘
                                    │
                                    │ Tunnel
                                    ▼
        ┌───────────────────────────────────────────────┐
        │              NGROK (Public Tunnel)             │
        ├───────────────────────────────────────────────┤
        │                                                │
        │  🌐 Public HTTPS URL                          │
        │     https://mamie-prognosticable-             │
        │            chadwick.ngrok-free.dev            │
        │                                                │
        │  🔒 SSL/TLS Encryption                        │
        │  🌍 Accessible from anywhere                  │
        │                                                │
        └───────────────────────────────────────────────┘
                                    │
                                    │ HTTPS
                                    ▼
        ┌───────────────────────────────────────────────┐
        │              INTERNET / USERS                  │
        ├───────────────────────────────────────────────┤
        │                                                │
        │  🌐 Web Browser                               │
        │     └─ View Dashboard                         │
        │                                                │
        │  💻 Your Services                             │
        │     ├─ Python Integration                     │
        │     ├─ JavaScript/Node.js                     │
        │     ├─ React Frontend                         │
        │     └─ Any HTTP Client                        │
        │                                                │
        │  📱 Mobile Apps                               │
        │     └─ API Integration                        │
        │                                                │
        └───────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Step-by-Step

### Step 1: Sensor Reading (Raspberry Pi)
```
┌─────────────────────────────────────────┐
│  DHT11 Sensor (GPIO 27)                 │
│  ├─ VCC → Pin 1 (3.3V)                  │
│  ├─ DATA → GPIO 27                      │
│  └─ GND → Pin 6 (Ground)                │
│                                          │
│  Reads:                                  │
│  ├─ Temperature: 29.17°C                │
│  └─ Humidity: 36.33%                    │
└─────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│  Soil Moisture Sensor (GPIO 17)         │
│  ├─ VCC → Pin 17 (3.3V)                 │
│  ├─ DO → GPIO 17                        │
│  └─ GND → Pin 9 (Ground)                │
│                                          │
│  Reads:                                  │
│  └─ Moisture: 0.0% (Digital: HIGH=Dry)  │
└─────────────────────────────────────────┘
```

### Step 2: Data Processing (Python Script)
```
┌─────────────────────────────────────────┐
│  sensor_to_backend.py                   │
├─────────────────────────────────────────┤
│                                          │
│  1. Read DHT11 (with retry)             │
│     ├─ Attempt 1: Success ✓             │
│     ├─ If fail: Wait 2s, retry          │
│     └─ Max 3 attempts                   │
│                                          │
│  2. Read Soil Moisture                  │
│     └─ Digital read from GPIO 17        │
│                                          │
│  3. Apply Moving Average Filter         │
│     ├─ Buffer: [28.5, 29.0, 29.1, ...]  │
│     ├─ Window: 5 samples                │
│     └─ Output: Smoothed value           │
│                                          │
│  4. Business Logic                      │
│     ├─ IF temp > 35°C                   │
│     │   └─ market_warning = true        │
│     ├─ IF moisture < 20%                │
│     │   └─ market_warning = true        │
│     └─ status = "CRITICAL" or "NORMAL"  │
│                                          │
│  5. Create JSON                         │
│     {                                    │
│       "timestamp": "2026-02-25...",     │
│       "node_id": "agrosphere_edge_001", │
│       "location": {                     │
│         "latitude": 0.0,                │
│         "longitude": 0.0,               │
│         "address": "Your Farm"          │
│       },                                 │
│       "temperature_celsius": 29.17,     │
│       "humidity_percent": 36.33,        │
│       "soil_moisture_percent": 0.0,     │
│       "market_warning": true,           │
│       "status": "CRITICAL"              │
│     }                                    │
│                                          │
│  6. HTTP POST to Backend                │
│     └─ URL: https://ngrok-url/api/...   │
│                                          │
└─────────────────────────────────────────┘
```

### Step 3: Backend Processing (Flask Server)
```
┌─────────────────────────────────────────┐
│  iot_receiver.py (Flask)                │
├─────────────────────────────────────────┤
│                                          │
│  📥 Receive POST Request                │
│     └─ Endpoint: /api/sensor-data       │
│                                          │
│  ✅ Validate JSON                       │
│     └─ Check required fields            │
│                                          │
│  💾 Store Data                          │
│     ├─ latest_data = {...}              │
│     ├─ data_history.append(...)         │
│     └─ Keep last 100 readings           │
│                                          │
│  🖨️ Print to Console                    │
│     ├─ Timestamp                        │
│     ├─ Sensor values                    │
│     └─ Warning status                   │
│                                          │
│  📤 Return Response                     │
│     {                                    │
│       "status": "success",              │
│       "message": "Data received"        │
│     }                                    │
│                                          │
└─────────────────────────────────────────┘
```

### Step 4: Data Access (API Endpoints)
```
┌─────────────────────────────────────────┐
│  API Endpoints                          │
├─────────────────────────────────────────┤
│                                          │
│  GET /api/sensor-data                   │
│  └─ Returns: Latest reading             │
│                                          │
│  GET /api/sensor-history                │
│  └─ Returns: Last 100 readings          │
│                                          │
│  GET /api/health                        │
│  └─ Returns: Server status              │
│                                          │
│  GET /                                  │
│  └─ Returns: HTML Dashboard             │
│                                          │
└─────────────────────────────────────────┘
```

---

## 🛠️ Technologies Used

### Raspberry Pi Side:
```
┌─────────────────────────────────────────┐
│  Hardware                                │
│  ├─ Raspberry Pi (3B+/4/Zero W)         │
│  ├─ DHT11 Temperature/Humidity Sensor   │
│  └─ Soil Moisture Sensor (Digital)      │
│                                          │
│  Software                                │
│  ├─ Python 3.x                          │
│  ├─ adafruit-circuitpython-dht          │
│  ├─ adafruit-blinka                     │
│  ├─ RPi.GPIO                            │
│  └─ requests (HTTP client)              │
│                                          │
│  Libraries                               │
│  ├─ asyncio (Concurrency)               │
│  ├─ collections.deque (Moving Average)  │
│  └─ json (Data formatting)              │
└─────────────────────────────────────────┘
```

### Windows Backend Side:
```
┌─────────────────────────────────────────┐
│  Software                                │
│  ├─ Python 3.x                          │
│  ├─ Flask (Web framework)               │
│  ├─ flask-cors (CORS support)           │
│  └─ ngrok (Tunneling)                   │
│                                          │
│  Components                              │
│  ├─ Flask Server (Port 5000)            │
│  ├─ In-memory storage (Last 100)        │
│  ├─ REST API endpoints                  │
│  └─ HTML Dashboard                      │
└─────────────────────────────────────────┘
```

---

## 📡 Data Format

### JSON Payload (Sent from RPi to Backend)
```json
{
  "timestamp": "2026-02-25T11:28:21.434664",
  "node_id": "agrosphere_edge_001",
  "location": {
    "latitude": 0.0,
    "longitude": 0.0,
    "address": "Your Farm Location"
  },
  "temperature_celsius": 29.17,
  "humidity_percent": 36.33,
  "soil_moisture_percent": 0.0,
  "market_warning": true,
  "status": "CRITICAL"
}
```

### API Response (Backend to Client)
```json
{
  "status": "success",
  "message": "Data received",
  "timestamp": "2026-02-25T11:28:21.567890"
}
```

---

## ⚡ Performance Metrics

```
┌─────────────────────────────────────────┐
│  Timing                                  │
│  ├─ Sensor Read: ~2 seconds             │
│  ├─ Data Processing: <100ms             │
│  ├─ HTTP POST: ~200-500ms               │
│  └─ Total Cycle: ~2-3 seconds           │
│                                          │
│  Reliability                             │
│  ├─ DHT11 Retry: 3 attempts             │
│  ├─ Moving Average: 5 samples           │
│  └─ Error Handling: Comprehensive       │
│                                          │
│  Storage                                 │
│  ├─ Backend Memory: Last 100 readings   │
│  ├─ Data Size: ~200 bytes per reading   │
│  └─ Total: ~20KB in memory              │
└─────────────────────────────────────────┘
```

---

## 🔐 Security & Access

```
┌─────────────────────────────────────────┐
│  Network Security                        │
│  ├─ HTTPS via ngrok                     │
│  ├─ SSL/TLS encryption                  │
│  └─ Public URL with token               │
│                                          │
│  Access Control                          │
│  ├─ SSH to Raspberry Pi (password)      │
│  ├─ Local network access                │
│  └─ Internet access via ngrok           │
│                                          │
│  Data Privacy                            │
│  ├─ No personal data collected          │
│  ├─ Only sensor readings                │
│  └─ Temporary storage (100 readings)    │
└─────────────────────────────────────────┘
```

---

## 🎯 Use Cases

### 1. Real-Time Monitoring
```
User → Browser → ngrok URL → Flask → Display Dashboard
└─ Updates every 2 seconds
```

### 2. API Integration
```
Your Service → HTTP GET → ngrok URL/api/sensor-data → JSON Response
└─ Use in price prediction, alerts, analytics
```

### 3. Historical Analysis
```
Analytics Tool → HTTP GET → ngrok URL/api/sensor-history → 100 readings
└─ Calculate trends, averages, patterns
```

### 4. Alert System
```
Monitor → Check market_warning → Send Alert → Take Action
└─ Automated decision making
```

---

## 📊 Data Extraction Methods

### Method 1: Direct API Call (Python)
```python
import requests

response = requests.get('https://ngrok-url/api/sensor-data')
data = response.json()

print(f"Temperature: {data['temperature_celsius']}°C")
print(f"Moisture: {data['soil_moisture_percent']}%")
```

### Method 2: Continuous Monitoring
```python
import time

while True:
    data = requests.get('https://ngrok-url/api/sensor-data').json()
    process_data(data)
    time.sleep(5)  # Poll every 5 seconds
```

### Method 3: WebSocket (Real-time)
```python
import websockets

async with websockets.connect('ws://rpi-ip:8765') as ws:
    async for message in ws:
        data = json.loads(message)
        print(data)
```

### Method 4: Database Storage
```python
# Store in database for long-term analysis
import psycopg2

data = requests.get('https://ngrok-url/api/sensor-data').json()

conn = psycopg2.connect(...)
cursor.execute("INSERT INTO sensor_data VALUES (...)")
```

---

## 🔄 System Lifecycle

```
START
  │
  ├─ 1. Power on Raspberry Pi
  │     └─ Boot time: ~30-60 seconds
  │
  ├─ 2. Start Windows Backend
  │     └─ python iot_receiver.py
  │
  ├─ 3. Start ngrok
  │     └─ .\ngrok.exe http 5000
  │
  ├─ 4. Start RPi Sensor Script
  │     └─ python3 sensor_to_backend.py
  │
  ├─ 5. Data Flows Continuously
  │     └─ Every 2 seconds
  │
  └─ 6. Access Data
        ├─ Dashboard: Browser
        ├─ API: Your services
        └─ Integration: Any HTTP client
```

---

**This document explains the complete flow of how data moves from physical sensors on the Raspberry Pi to your services via the internet!** 🚀
