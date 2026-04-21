# 📊 Current JSON Data Format

## 🎯 What Your Backend Receives

When you access your ngrok URL, you'll see data in this format:

```
https://mamie-prognosticable-chadwick.ngrok-free.dev/api/sensor-data
```

---

## 📝 Complete JSON Structure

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

---

## 📋 Field Descriptions

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `timestamp` | string | ISO 8601 timestamp | "2026-02-25T11:28:21.434664" |
| `node_id` | string | Unique sensor node ID | "agrosphere_edge_001" |
| `location` | object | GPS coordinates & address | See below |
| `location.latitude` | float | GPS latitude | 19.0760 |
| `location.longitude` | float | GPS longitude | 72.8777 |
| `location.address` | string | Human-readable location | "Mumbai Farm" |
| `temperature_celsius` | float | Temperature in Celsius | 29.17 |
| `humidity_percent` | float | Relative humidity | 36.33 |
| `soil_moisture_percent` | float | Soil moisture level | 0.0 |
| `market_warning` | boolean | Alert flag | true/false |
| `status` | string | Overall status | "CRITICAL" or "NORMAL" |

---

## 🚨 Warning Logic

### When `market_warning` is `true`:

```python
if temperature_celsius > 35:
    market_warning = True
    status = "CRITICAL"

if soil_moisture_percent < 20:
    market_warning = True
    status = "CRITICAL"
```

### When `market_warning` is `false`:

```python
if temperature_celsius <= 35 and soil_moisture_percent >= 20:
    market_warning = False
    status = "NORMAL"
```

---

## 📍 Location Field (NEW!)

The location field is now included in every sensor reading:

```json
"location": {
  "latitude": 0.0,
  "longitude": 0.0,
  "address": "Your Farm Location"
}
```

### To Add Your Location:

1. Get GPS coordinates from Google Maps
2. Edit `sensor_to_backend.py` on Raspberry Pi
3. Update lines 127-131 with your coordinates

**See:** `docs/HOW_TO_ADD_YOUR_LOCATION.md` for step-by-step guide

---

## 🔄 Data Update Frequency

- **Sensor Reading:** Every 2 seconds
- **HTTP POST:** Every 2 seconds
- **Backend Storage:** Last 100 readings
- **Dashboard Refresh:** Every 5 seconds

---

## 📊 Example Use Cases

### 1. Get Latest Reading

```python
import requests

response = requests.get('https://your-ngrok-url/api/sensor-data')
data = response.json()

print(f"Temperature: {data['temperature_celsius']}°C")
print(f"Location: {data['location']['address']}")
print(f"Warning: {data['market_warning']}")
```

### 2. Monitor for Alerts

```python
while True:
    data = requests.get('https://your-ngrok-url/api/sensor-data').json()
    
    if data['market_warning']:
        send_alert(
            f"⚠️ Alert at {data['location']['address']}: "
            f"Temp {data['temperature_celsius']}°C, "
            f"Moisture {data['soil_moisture_percent']}%"
        )
    
    time.sleep(10)
```

### 3. Extract Location

```python
data = requests.get('https://your-ngrok-url/api/sensor-data').json()

lat = data['location']['latitude']
lon = data['location']['longitude']
address = data['location']['address']

print(f"Sensor at: {address} ({lat}, {lon})")
```

### 4. Check Status

```python
data = requests.get('https://your-ngrok-url/api/sensor-data').json()

if data['status'] == 'CRITICAL':
    print("🚨 CRITICAL CONDITIONS!")
    print(f"   Temperature: {data['temperature_celsius']}°C")
    print(f"   Moisture: {data['soil_moisture_percent']}%")
else:
    print("✅ All systems normal")
```

---

## 📈 Historical Data Format

Access: `https://your-ngrok-url/api/sensor-history`

Returns array of last 100 readings:

```json
[
  {
    "timestamp": "2026-02-25T11:28:21.434664",
    "node_id": "agrosphere_edge_001",
    "location": {...},
    "temperature_celsius": 29.17,
    ...
  },
  {
    "timestamp": "2026-02-25T11:28:19.234567",
    "node_id": "agrosphere_edge_001",
    "location": {...},
    "temperature_celsius": 29.15,
    ...
  },
  ...
]
```

### Calculate Average Temperature:

```python
history = requests.get('https://your-ngrok-url/api/sensor-history').json()

temps = [reading['temperature_celsius'] for reading in history]
avg_temp = sum(temps) / len(temps)

print(f"Average temperature: {avg_temp:.2f}°C")
```

---

## 🗺️ Visualize on Map

```python
import folium

data = requests.get('https://your-ngrok-url/api/sensor-data').json()

# Create map
m = folium.Map(
    location=[data['location']['latitude'], data['location']['longitude']],
    zoom_start=15
)

# Add marker
folium.Marker(
    [data['location']['latitude'], data['location']['longitude']],
    popup=f"Temp: {data['temperature_celsius']}°C<br>"
          f"Moisture: {data['soil_moisture_percent']}%<br>"
          f"Status: {data['status']}",
    tooltip=data['location']['address'],
    icon=folium.Icon(color='red' if data['market_warning'] else 'green')
).add_to(m)

m.save('sensor_map.html')
```

---

## 🔗 API Endpoints

| Endpoint | Method | Description | Response |
|----------|--------|-------------|----------|
| `/api/sensor-data` | GET | Latest reading | Single JSON object |
| `/api/sensor-history` | GET | Last 100 readings | Array of JSON objects |
| `/api/health` | GET | Server status | Health check |
| `/` | GET | Dashboard | HTML page |

---

## 📱 Mobile App Integration

### React Native Example:

```javascript
fetch('https://your-ngrok-url/api/sensor-data')
  .then(response => response.json())
  .then(data => {
    console.log('Temperature:', data.temperature_celsius);
    console.log('Location:', data.location.address);
    console.log('Warning:', data.market_warning);
  });
```

### Flutter Example:

```dart
import 'package:http/http.dart' as http;
import 'dart:convert';

final response = await http.get(
  Uri.parse('https://your-ngrok-url/api/sensor-data')
);

final data = jsonDecode(response.body);
print('Temperature: ${data['temperature_celsius']}°C');
print('Location: ${data['location']['address']}');
```

---

## 💾 Save to Database

### PostgreSQL Example:

```python
import psycopg2

data = requests.get('https://your-ngrok-url/api/sensor-data').json()

conn = psycopg2.connect(...)
cursor = conn.cursor()

cursor.execute("""
    INSERT INTO sensor_readings 
    (timestamp, node_id, latitude, longitude, address, 
     temperature, humidity, moisture, warning, status)
    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
""", (
    data['timestamp'],
    data['node_id'],
    data['location']['latitude'],
    data['location']['longitude'],
    data['location']['address'],
    data['temperature_celsius'],
    data['humidity_percent'],
    data['soil_moisture_percent'],
    data['market_warning'],
    data['status']
))

conn.commit()
```

---

## 🎯 Summary

Your sensor data now includes:
- ✅ Timestamp
- ✅ Node ID
- ✅ **GPS Location (NEW!)**
- ✅ Temperature
- ✅ Humidity
- ✅ Soil Moisture
- ✅ Warning Flag
- ✅ Status

**Next Steps:**
1. Add your GPS coordinates (see `HOW_TO_ADD_YOUR_LOCATION.md`)
2. Integrate with your services
3. Build dashboards and alerts

---

**Your IoT data is ready to use!** 🚀
