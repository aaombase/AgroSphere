#!/usr/bin/env python3
"""
AgroSphere AI - Complete Integration with TerraVitals Engine
=============================================================
Sends sensor data to:
1. Flask Backend (for dashboard)
2. TerraVitals Engine (for AI analysis)
"""

import asyncio
import json
import random
from collections import deque
from datetime import datetime
from typing import Optional, Tuple
import requests

import board
import adafruit_dht
import RPi.GPIO as GPIO

# ============================================================================
# CONFIGURATION - UPDATE THESE URLs
# ============================================================================
FLASK_BACKEND_URL = "https://mamie-prognosticable-chadwick.ngrok-free.dev/api/sensor-data"
TERRAVITALS_URL = "YOUR_TERRAVITALS_NGROK_URL/api/v1/terra-vitals/analyze"  # Update this!

DHT11_PIN = board.D27
SOIL_MOISTURE_PIN = 17
SEND_INTERVAL = 5  # Send every 5 seconds
WINDOW_SIZE = 5

# Crop configuration
CROP_TYPE = "wheat"  # wheat, rice, maize, tomato, onion
FIELD_SIZE_ACRES = 2.5

# ============================================================================
# NPK AND PH SIMULATION (Realistic values)
# ============================================================================
class NPKSimulator:
    """Simulates NPK and pH sensors with realistic variations"""
    
    def __init__(self):
        # Base values (mg/kg) - typical for agricultural soil
        self.base_n = 145.0  # Nitrogen
        self.base_p = 55.0   # Phosphorus
        self.base_k = 200.0  # Potassium
        self.base_ph = 6.7   # pH
        
        # Filters for smooth readings
        self.n_filter = MovingAverage(WINDOW_SIZE)
        self.p_filter = MovingAverage(WINDOW_SIZE)
        self.k_filter = MovingAverage(WINDOW_SIZE)
        self.ph_filter = MovingAverage(WINDOW_SIZE)
        
        # Initialize filters
        for _ in range(WINDOW_SIZE):
            self.n_filter.add(self.base_n)
            self.p_filter.add(self.base_p)
            self.k_filter.add(self.base_k)
            self.ph_filter.add(self.base_ph)
    
    def read(self):
        """Generate realistic NPK and pH readings"""
        # Add small random variations (±5% for NPK, ±0.2 for pH)
        n = self.n_filter.add(self.base_n + random.uniform(-7, 7))
        p = self.p_filter.add(self.base_p + random.uniform(-3, 3))
        k = self.k_filter.add(self.base_k + random.uniform(-10, 10))
        ph = self.ph_filter.add(self.base_ph + random.uniform(-0.2, 0.2))
        
        return {
            "nitrogen_mg_kg": round(n, 1),
            "phosphorus_mg_kg": round(p, 1),
            "potassium_mg_kg": round(k, 1),
            "ph": round(ph, 2)
        }

# ============================================================================
# AUTO LOCATION DETECTION
# ============================================================================
def get_auto_location():
    """Automatically detect location using IP-based geolocation"""
    print("🌍 Detecting location automatically...")
    
    services = [
        {
            'url': 'http://ip-api.com/json/',
            'parser': lambda r: {
                'latitude': r.get('lat', 0.0),
                'longitude': r.get('lon', 0.0),
                'address': f"{r.get('city', 'Unknown')}, {r.get('regionName', '')}, {r.get('country', '')}"
            }
        },
        {
            'url': 'https://ipapi.co/json/',
            'parser': lambda r: {
                'latitude': r.get('latitude', 0.0),
                'longitude': r.get('longitude', 0.0),
                'address': f"{r.get('city', 'Unknown')}, {r.get('region', '')}, {r.get('country_name', '')}"
            }
        }
    ]
    
    for service in services:
        try:
            response = requests.get(service['url'], timeout=5)
            if response.status_code == 200:
                data = response.json()
                location = service['parser'](data)
                print(f"✅ Location: {location['address']}")
                return location
        except:
            continue
    
    return {'latitude': 0.0, 'longitude': 0.0, 'address': 'Unknown'}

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
            except (RuntimeError, OverflowError):
                if attempt < 2:
                    await asyncio.sleep(2)
                else:
                    if self.last_temp and self.last_humidity:
                        return self.last_temp, self.last_humidity
        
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
    print("=" * 80)
    print("🌾 AgroSphere AI - Complete Integration with TerraVitals Engine")
    print("=" * 80)
    print(f"Flask Backend: {FLASK_BACKEND_URL}")
    print(f"TerraVitals Engine: {TERRAVITALS_URL}")
    print(f"Crop: {CROP_TYPE.upper()} | Field Size: {FIELD_SIZE_ACRES} acres")
    print(f"Send Interval: {SEND_INTERVAL}s")
    print("=" * 80)
    print()
    
    # Get location
    location = get_auto_location()
    print()
    
    # Initialize sensors
    dht = DHT11Sensor(DHT11_PIN)
    soil = SoilMoistureSensor(SOIL_MOISTURE_PIN)
    npk_sim = NPKSimulator()
    
    flask_success = 0
    flask_errors = 0
    terra_success = 0
    terra_errors = 0
    
    try:
        while True:
            # Read all sensors
            temp, humidity = await dht.read()
            moisture = await soil.read()
            npk_data = npk_sim.read()
            
            if temp and humidity and moisture is not None:
                timestamp = datetime.now().isoformat()
                
                # ============================================================
                # 1. SEND TO FLASK BACKEND (Dashboard)
                # ============================================================
                flask_payload = {
                    "timestamp": timestamp,
                    "node_id": "agrosphere_edge_001",
                    "location": location,
                    "temperature_celsius": round(temp, 2),
                    "humidity_percent": round(humidity, 2),
                    "soil_moisture_percent": round(moisture, 2),
                    "npk": {
                        "nitrogen_mg_kg": npk_data["nitrogen_mg_kg"],
                        "phosphorus_mg_kg": npk_data["phosphorus_mg_kg"],
                        "potassium_mg_kg": npk_data["potassium_mg_kg"]
                    },
                    "ph": npk_data["ph"],
                    "market_warning": temp > 35 or moisture < 20,
                    "status": "CRITICAL" if (temp > 35 or moisture < 20) else "NORMAL"
                }
                
                print("📊 Sensor Data:")
                print(json.dumps(flask_payload, indent=2))
                
                try:
                    response = requests.post(FLASK_BACKEND_URL, json=flask_payload, timeout=5)
                    if response.status_code == 200:
                        flask_success += 1
                        print(f"✅ Flask Backend | Success: {flask_success} | Errors: {flask_errors}")
                    else:
                        flask_errors += 1
                        print(f"❌ Flask error {response.status_code}")
                except Exception as e:
                    flask_errors += 1
                    print(f"❌ Flask failed: {e}")
                
                # ============================================================
                # 2. SEND TO TERRAVITALS ENGINE (AI Analysis)
                # ============================================================
                terra_payload = {
                    "sensor_data": {
                        "temperature_celsius": round(temp, 2),
                        "humidity_percent": round(humidity, 2),
                        "soil_moisture_percent": round(moisture, 2),
                        "npk": {
                            "nitrogen_mg_kg": npk_data["nitrogen_mg_kg"],
                            "phosphorus_mg_kg": npk_data["phosphorus_mg_kg"],
                            "potassium_mg_kg": npk_data["potassium_mg_kg"]
                        },
                        "ph": npk_data["ph"],
                        "location": location,
                        "timestamp": timestamp
                    },
                    "crop_type": CROP_TYPE,
                    "field_size_acres": FIELD_SIZE_ACRES
                }
                
                try:
                    response = requests.post(TERRAVITALS_URL, json=terra_payload, timeout=10)
                    if response.status_code == 200:
                        terra_success += 1
                        result = response.json()
                        
                        print(f"\n🤖 TerraVitals AI Analysis:")
                        print(f"   Health Score: {result['integrated_health_score']}/100")
                        print(f"   Limiting Factor: {result['limiting_factor']}")
                        print(f"   Fix Cost: ₹{result['estimated_fix_cost_total']}")
                        print(f"   Remedy: {result.get('farmer_friendly_remedy', 'N/A')}")
                        print(f"✅ TerraVitals | Success: {terra_success} | Errors: {terra_errors}")
                    else:
                        terra_errors += 1
                        print(f"❌ TerraVitals error {response.status_code}")
                except Exception as e:
                    terra_errors += 1
                    print(f"❌ TerraVitals failed: {e}")
                
                print("\n" + "=" * 80 + "\n")
            else:
                print("⚠️  Sensor read failed, retrying...")
            
            await asyncio.sleep(SEND_INTERVAL)
    
    except KeyboardInterrupt:
        print("\n🛑 Shutting down...")
    finally:
        dht.cleanup()
        soil.cleanup()
        print("✅ Cleanup complete")

if __name__ == "__main__":
    asyncio.run(main())
