# 📍 Add GPS Location to Sensor Data

## 🎯 Goal
Add your farm/field location to the sensor data so you know where the readings are coming from.

---

## 🚀 Quick Method

### Step 1: Get Your GPS Coordinates

**Option A: Google Maps**
1. Open Google Maps: https://maps.google.com
2. Find your location
3. Right-click on the exact spot
4. Click on the coordinates (e.g., "19.0760, 72.8777")
5. Coordinates are copied!

**Option B: Use Your Phone**
1. Open Google Maps on phone
2. Long-press on your location
3. Coordinates appear at the top

**Option C: Use the Script**
```bash
# On Raspberry Pi
cd ~/agrosphere-iot
python3 get_location.py
```

### Step 2: Update sensor_to_backend.py

On your Raspberry Pi:
```bash
cd ~/agrosphere-iot
nano sensor_to_backend.py
```

Find this section (around line 130):
```python
"location": {
    "latitude": 0.0,  # Add your GPS coordinates here
    "longitude": 0.0,  # Add your GPS coordinates here
    "address": "Your Farm Location"  # Add your location name
},
```

Replace with your coordinates:
```python
"location": {
    "latitude": 19.0760,  # Your latitude
    "longitude": 72.8777,  # Your longitude
    "address": "Mumbai, Maharashtra, India"  # Your location
},
```

Save: Ctrl+X, Y, Enter

### Step 3: Restart the Script
```bash
python3 sensor_to_backend.py
```

---

## 📊 Updated JSON Format

Your data will now look like:
```json
{
  "timestamp": "2026-02-25T11:28:21.434664",
  "node_id": "agrosphere_edge_001",
  "location": {
    "latitude": 19.0760,
    "longitude": 72.8777,
    "address": "Mumbai, Maharashtra, India"
  },
  "temperature_celsius": 29.17,
  "humidity_percent": 36.33,
  "soil_moisture_percent": 0.0,
  "market_warning": true,
  "status": "CRITICAL"
}
```

---

## 🗺️ Use Cases with Location

### 1. Map Visualization
```python
import folium

# Get sensor data
data = requests.get('https://ngrok-url/api/sensor-data').json()

# Create map
m = folium.Map(
    location=[data['location']['latitude'], data['location']['longitude']],
    zoom_start=15
)

# Add marker
folium.Marker(
    [data['location']['latitude'], data['location']['longitude']],
    popup=f"Temp: {data['temperature_celsius']}°C",
    tooltip=data['location']['address']
).add_to(m)

m.save('sensor_map.html')
```

### 2. Multi-Location Monitoring
```python
# If you have multiple Raspberry Pi nodes
locations = []

for node in nodes:
    data = get_sensor_data(node)
    locations.append({
        'name': data['location']['address'],
        'lat': data['location']['latitude'],
        'lon': data['location']['longitude'],
        'temp': data['temperature_celsius']
    })

# Plot all locations on map
```

### 3. Location-Based Alerts
```python
# Send alerts based on location
if data['market_warning']:
    send_alert(
        f"Critical conditions at {data['location']['address']}: "
        f"Temp {data['temperature_celsius']}°C"
    )
```

---

## 🌍 Example Coordinates

**India:**
- Mumbai: 19.0760, 72.8777
- Delhi: 28.7041, 77.1025
- Bangalore: 12.9716, 77.5946
- Pune: 18.5204, 73.8567

**USA:**
- New York: 40.7128, -74.0060
- Los Angeles: 34.0522, -118.2437
- Chicago: 41.8781, -87.6298

**Europe:**
- London: 51.5074, -0.1278
- Paris: 48.8566, 2.3522
- Berlin: 52.5200, 13.4050

---

## 🔧 Advanced: GPS Module (Optional)

If you want real-time GPS tracking, add a GPS module to Raspberry Pi:

### Hardware:
- GPS Module (e.g., NEO-6M, NEO-7M)
- Connect to Raspberry Pi UART

### Software:
```bash
pip3 install gpsd-py3

# In your script:
from gpsd import connect, get_current

connect()
packet = get_current()

location = {
    'latitude': packet.lat,
    'longitude': packet.lon,
    'altitude': packet.alt
}
```

---

## ✅ Verify Location

After updating, check the API:
```bash
curl https://your-ngrok-url/api/sensor-data | jq .location
```

Should show:
```json
{
  "latitude": 19.0760,
  "longitude": 72.8777,
  "address": "Mumbai, Maharashtra, India"
}
```

---

## 📝 Notes

- **Accuracy:** Manual GPS coordinates are accurate to ~10 meters
- **Privacy:** Only share location if you're comfortable
- **Multiple Nodes:** Use different node_id for each location
- **Static Location:** For fixed installations, manual entry is best
- **Mobile Nodes:** Use GPS module for moving sensors

---

**Your sensor data now includes location information!** 🗺️
