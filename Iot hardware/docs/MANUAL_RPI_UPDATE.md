# 🔧 Manual Raspberry Pi Update Instructions

## 📍 If Automatic Update Doesn't Work

If the batch script fails, follow these manual steps:

---

## Method 1: Using SCP (Recommended)

### Step 1: Open PowerShell/Command Prompt

```powershell
cd "C:\Users\USER\Desktop\AgroSphere AI\IoT hardware\raspberry_pi"
```

### Step 2: Copy File to RPi

```powershell
scp sensor_to_backend.py pi@10.188.78.193:"/home/pi/agrosphere-iot/IoT hardware/"
```

Enter password when prompted.

---

## Method 2: Manual Copy-Paste

### Step 1: Connect to Raspberry Pi

```bash
ssh pi@10.188.78.193
```

### Step 2: Navigate to Folder

```bash
cd "agrosphere-iot/IoT hardware"
```

### Step 3: Backup Current File

```bash
cp sensor_to_backend.py sensor_to_backend.py.backup
```

### Step 4: Edit File

```bash
nano sensor_to_backend.py
```

### Step 5: Find the Location Section (around line 120-124)

Look for this:

```python
"location": {
    "latitude": 0.0,  # Add your GPS coordinates here
    "longitude": 0.0,  # Add your GPS coordinates here
    "address": "Your Farm Location"  # Add your location name
},
```

### Step 6: Update with Your Coordinates

Replace with your actual GPS coordinates. For example:

```python
"location": {
    "latitude": 19.0760,  # Mumbai coordinates
    "longitude": 72.8777,  # Mumbai coordinates
    "address": "Mumbai Farm, Maharashtra"  # Your location
},
```

### Step 7: Save File

- Press `Ctrl + X`
- Press `Y` (Yes to save)
- Press `Enter`

### Step 8: Verify Changes

```bash
cat sensor_to_backend.py | grep -A 4 "location"
```

Should show your updated coordinates.

### Step 9: Restart Script

```bash
# Stop current script (if running)
# Press Ctrl+C

# Start with new changes
python3 sensor_to_backend.py
```

---

## Method 3: Complete File Replacement

If you need to replace the entire file, here's the complete updated code:

### Step 1: Connect to RPi

```bash
ssh pi@10.188.78.193
cd "agrosphere-iot/IoT hardware"
```

### Step 2: Create New File

```bash
nano sensor_to_backend_new.py
```

### Step 3: Copy-Paste This Complete Code

```python
#!/usr/bin/env python3
"""
AgroSphere AI - Send Sensor Data to Backend in Real-Time
=========================================================
Simple script that reads sensors and POSTs to your friend's backend API.
"""

import asyncio
import json
from collections import deque
from datetime import datetime
from typing import Optional, Tuple
import requests  # Using requests instead of aiohttp for simplicity

import board
import adafruit_dht
import RPi.GPIO as GPIO

# ============================================================================
# CONFIGURE YOUR FRIEND'S BACKEND HERE
# ============================================================================
BACKEND_URL = "https://mamie-prognosticable-chadwick.ngrok-free.dev/api/sensor-data"

# ============================================================================
# CONFIGURATION
# ============================================================================
DHT11_PIN = board.D27
SOIL_MOISTURE_PIN = 17
SEND_INTERVAL = 2  # Send data every 2 seconds
WINDOW_SIZE = 5

# ============================================================================
# MOVING AVERAGE
# ============================================================================
class MovingAverage:
    def __init__(self, size=5):
        self.buffer = deque(maxlen=size)
    
    def add(self, value):
        self.buffer.append(value)
        return sum(self.buffer) / len(self.buffer)

# ============================================================================
# SENSORS
# ============================================================================
class DHT11Sensor:
    def __init__(self, pin):
        self.device = adafruit_dht.DHT11(pin)
        self.temp_filter = MovingAverage(WINDOW_SIZE)
        self.humidity_filter = MovingAverage(WINDOW_SIZE)
        self.last_temp = None
        self.last_humidity = None
    
    async def read(self):
        for attempt in range(3):
            try:
                temp = self.device.temperature
                humidity = self.device.humidity
                
                if temp is not None and humidity is not None:
                    self.last_temp = self.temp_filter.add(temp)
                    self.last_humidity = self.humidity_filter.add(humidity)
                    return self.last_temp, self.last_humidity
            except RuntimeError:
                await asyncio.sleep(2)
        
        return self.last_temp, self.last_humidity
    
    def cleanup(self):
        self.device.exit()

class SoilMoistureSensor:
    def __init__(self, pin):
        self.pin = pin
        GPIO.setmode(GPIO.BCM)
        GPIO.setup(self.pin, GPIO.IN)
        self.filter = MovingAverage(WINDOW_SIZE)
    
    async def read(self):
        try:
            digital = GPIO.input(self.pin)
            moisture = 100.0 if digital == 0 else 0.0
            return self.filter.add(moisture)
        except:
            return None
    
    @staticmethod
    def cleanup():
        GPIO.cleanup()

# ============================================================================
# MAIN
# ============================================================================
async def main():
    print("=" * 70)
    print("AgroSphere AI - Real-Time Backend Integration")
    print("=" * 70)
    print(f"Backend URL: {BACKEND_URL}")
    print(f"Send Interval: {SEND_INTERVAL}s")
    print("=" * 70)
    print()
    
    dht = DHT11Sensor(DHT11_PIN)
    soil = SoilMoistureSensor(SOIL_MOISTURE_PIN)
    
    success_count = 0
    error_count = 0
    
    try:
        while True:
            # Read sensors
            temp, humidity = await dht.read()
            moisture = await soil.read()
            
            if temp and humidity and moisture is not None:
                # Prepare data
                data = {
                    "timestamp": datetime.now().isoformat(),
                    "node_id": "agrosphere_edge_001",
                    "location": {
                        "latitude": 0.0,  # ⭐ ADD YOUR GPS COORDINATES HERE
                        "longitude": 0.0,  # ⭐ ADD YOUR GPS COORDINATES HERE
                        "address": "Your Farm Location"  # ⭐ ADD YOUR LOCATION NAME
                    },
                    "temperature_celsius": round(temp, 2),
                    "humidity_percent": round(humidity, 2),
                    "soil_moisture_percent": round(moisture, 2),
                    "market_warning": temp > 35 or moisture < 20,
                    "status": "CRITICAL" if (temp > 35 or moisture < 20) else "NORMAL"
                }
                
                # Print to console
                print(json.dumps(data, indent=2))
                
                # Send to backend
                try:
                    response = requests.post(
                        BACKEND_URL,
                        json=data,
                        timeout=5
                    )
                    
                    if response.status_code == 200:
                        success_count += 1
                        print(f"✅ Sent to backend | Success: {success_count} | Errors: {error_count}")
                    else:
                        error_count += 1
                        print(f"❌ Backend error {response.status_code} | Success: {success_count} | Errors: {error_count}")
                
                except requests.exceptions.RequestException as e:
                    error_count += 1
                    print(f"❌ Connection failed: {e}")
                    print(f"   Success: {success_count} | Errors: {error_count}")
                
                print()
            
            await asyncio.sleep(SEND_INTERVAL)
    
    except KeyboardInterrupt:
        print("\n🛑 Shutting down...")
    finally:
        dht.cleanup()
        soil.cleanup()
        print("✅ Cleanup complete")

if __name__ == "__main__":
    asyncio.run(main())
```

### Step 4: Save and Replace

```bash
# Save: Ctrl+X, Y, Enter

# Backup old file
mv sensor_to_backend.py sensor_to_backend.py.old

# Use new file
mv sensor_to_backend_new.py sensor_to_backend.py

# Make executable
chmod +x sensor_to_backend.py
```

### Step 5: Update Your GPS Coordinates

```bash
nano sensor_to_backend.py
```

Find lines 120-124 and update with your coordinates.

### Step 6: Test

```bash
python3 sensor_to_backend.py
```

---

## ✅ Verify It's Working

You should see JSON output with your location:

```json
{
  "timestamp": "2026-02-27T...",
  "node_id": "agrosphere_edge_001",
  "location": {
    "latitude": 19.0760,
    "longitude": 72.8777,
    "address": "Mumbai Farm"
  },
  "temperature_celsius": 29.17,
  ...
}
```

---

## 🔍 Troubleshooting

### Problem: Can't connect to RPi

```bash
# Check if RPi is online
ping 10.188.78.193

# Try different IP (if changed)
# Check your router for RPi IP
```

### Problem: Permission denied

```bash
# Make sure you're in the right directory
cd "agrosphere-iot/IoT hardware"
pwd  # Should show: /home/pi/agrosphere-iot/IoT hardware

# Check file permissions
ls -la sensor_to_backend.py
```

### Problem: File not found

```bash
# List all files
ls -la

# Check if file exists
find ~ -name "sensor_to_backend.py"
```

### Problem: Changes not showing

```bash
# Make sure you saved the file
# Restart the script completely
# Press Ctrl+C to stop
# Run again: python3 sensor_to_backend.py
```

---

## 📋 Quick Reference

### Connect to RPi:
```bash
ssh pi@10.188.78.193
```

### Navigate to folder:
```bash
cd "agrosphere-iot/IoT hardware"
```

### Edit file:
```bash
nano sensor_to_backend.py
```

### Run script:
```bash
python3 sensor_to_backend.py
```

### Stop script:
```
Ctrl + C
```

---

## 🎯 What to Update

Only update these 3 lines (around line 120-124):

```python
"latitude": 19.0760,      # Your latitude from Google Maps
"longitude": 72.8777,     # Your longitude from Google Maps
"address": "Mumbai Farm"  # Your location name
```

Everything else stays the same!

---

**Need help? Check other docs in the `docs/` folder!** 📚
