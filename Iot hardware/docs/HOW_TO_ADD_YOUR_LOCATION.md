# 📍 How to Add Your GPS Location - Simple Guide

## 🎯 What You Need to Do

Your sensor data currently shows:
```json
"location": {
  "latitude": 0.0,
  "longitude": 0.0,
  "address": "Your Farm Location"
}
```

You need to replace `0.0, 0.0` with your actual GPS coordinates!

---

## 🚀 Step-by-Step Instructions

### Step 1: Get Your GPS Coordinates

#### Option A: Using Google Maps (Easiest!)

1. Open Google Maps: https://maps.google.com
2. Find your farm/field location on the map
3. **Right-click** on the exact spot
4. Click on the coordinates (they look like: `19.0760, 72.8777`)
5. The coordinates are now copied to your clipboard!

**Example:**
- If you're in Mumbai: `19.0760, 72.8777`
- If you're in Pune: `18.5204, 73.8567`
- If you're in Delhi: `28.7041, 77.1025`

#### Option B: Using Your Phone

1. Open Google Maps app on your phone
2. Long-press on your location
3. Coordinates appear at the top
4. Tap to copy them

---

### Step 2: Update the Raspberry Pi Script

#### On Windows (Connect to RPi via SSH):

```bash
# Connect to Raspberry Pi
ssh pi@10.64.34.193

# Navigate to the folder
cd ~/agrosphere-iot

# Edit the file
nano sensor_to_backend.py
```

#### Find This Section (around line 127-131):

```python
"location": {
    "latitude": 0.0,  # Add your GPS coordinates here
    "longitude": 0.0,  # Add your GPS coordinates here
    "address": "Your Farm Location"  # Add your location name
},
```

#### Replace with Your Coordinates:

**Example 1: Mumbai Farm**
```python
"location": {
    "latitude": 19.0760,
    "longitude": 72.8777,
    "address": "Mumbai Farm, Maharashtra"
},
```

**Example 2: Pune Farm**
```python
"location": {
    "latitude": 18.5204,
    "longitude": 73.8567,
    "address": "Pune Agricultural Field"
},
```

**Example 3: Your Custom Location**
```python
"location": {
    "latitude": YOUR_LATITUDE_HERE,
    "longitude": YOUR_LONGITUDE_HERE,
    "address": "Your Farm Name Here"
},
```

#### Save the File:
- Press `Ctrl + X`
- Press `Y` (Yes)
- Press `Enter`

---

### Step 3: Restart the Script

```bash
# Stop the current script (if running)
# Press Ctrl+C

# Start it again
python3 sensor_to_backend.py
```

---

## ✅ Verify It's Working

### Check the Output:

You should now see location in the JSON output:

```json
{
  "timestamp": "2026-02-25T11:28:21.434664",
  "node_id": "agrosphere_edge_001",
  "location": {
    "latitude": 19.0760,
    "longitude": 72.8777,
    "address": "Mumbai Farm, Maharashtra"
  },
  "temperature_celsius": 29.17,
  "humidity_percent": 36.33,
  "soil_moisture_percent": 0.0,
  "market_warning": true,
  "status": "CRITICAL"
}
```

### Check the Backend:

Open your browser and go to:
```
https://mamie-prognosticable-chadwick.ngrok-free.dev/api/sensor-data
```

You should see the location field with your coordinates!

---

## 🗺️ What Can You Do with Location?

### 1. Show on Map
```python
import folium

# Get data
data = requests.get('https://your-ngrok-url/api/sensor-data').json()

# Create map
m = folium.Map(
    location=[data['location']['latitude'], data['location']['longitude']],
    zoom_start=15
)

# Add marker
folium.Marker(
    [data['location']['latitude'], data['location']['longitude']],
    popup=f"Temp: {data['temperature_celsius']}°C"
).add_to(m)

m.save('farm_map.html')
```

### 2. Location-Based Alerts
```python
if data['market_warning']:
    send_sms(
        f"⚠️ Alert at {data['location']['address']}: "
        f"Temperature {data['temperature_celsius']}°C"
    )
```

### 3. Multi-Farm Monitoring
If you have multiple Raspberry Pi devices at different locations, each will report its own GPS coordinates!

---

## 📝 Quick Reference

### Common Indian Cities Coordinates:

| City | Latitude | Longitude |
|------|----------|-----------|
| Mumbai | 19.0760 | 72.8777 |
| Delhi | 28.7041 | 77.1025 |
| Bangalore | 12.9716 | 77.5946 |
| Pune | 18.5204 | 73.8567 |
| Hyderabad | 17.3850 | 78.4867 |
| Chennai | 13.0827 | 80.2707 |
| Kolkata | 22.5726 | 88.3639 |
| Ahmedabad | 23.0225 | 72.5714 |

---

## ❓ Troubleshooting

### Problem: Can't connect to Raspberry Pi
```bash
# Check if RPi is on the network
ping 10.64.34.193

# If not responding, check:
# 1. Is RPi powered on?
# 2. Is it connected to WiFi?
# 3. Did the IP address change?
```

### Problem: File not found
```bash
# Make sure you're in the right directory
cd ~/agrosphere-iot
ls -la  # Should show sensor_to_backend.py
```

### Problem: Changes not showing
```bash
# Make sure you saved the file
# Restart the script
python3 sensor_to_backend.py
```

---

## 🎉 Done!

Your sensor data now includes GPS location! This makes it easy to:
- Track which farm the data is from
- Show data on maps
- Send location-based alerts
- Monitor multiple locations

**Next Steps:**
- Share the ngrok URL with your friends
- Integrate location data into your services
- Build a map-based dashboard

---

**Need help? Check the other documentation files in the `docs/` folder!** 📚
