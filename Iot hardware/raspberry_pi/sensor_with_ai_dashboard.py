#!/usr/bin/env python3
"""
AgroSphere AI - Complete Integration with AI Dashboard
=======================================================
Sends sensor data to Flask Backend AND TerraVitals analysis results
Your friend can see BOTH sensor data AND AI analysis on the web dashboard!
"""

import asyncio
import json
import random
from collections import deque
from datetime import datetime
import requests

import board
import adafruit_dht
import RPi.GPIO as GPIO

# ============================================================================
# CONFIGURATION
# ============================================================================
# Your ngrok URL (same for both services)
NGROK_BASE_URL = "https://mamie-prognosticable-chadwick.ngrok-free.dev"

# Endpoints
FLASK_SENSOR_ENDPOINT = f"{NGROK_BASE_URL}/api/sensor-data"
FLASK_AI_ENDPOINT = f"{NGROK_BASE_URL}/api/terravitals-analysis"
TERRAVITALS_ENDPOINT = "http://10.188.78.193:8000/api/v1/terra-vitals/analyze"

DHT11_PIN = board.D27
SOIL_MOISTURE_PIN = 17
SEND_INTERVAL = 5  # seconds
WINDOW_SIZE = 5

# Crop configuration
CROP_TYPE = "wheat"  # wheat, rice, maize, tomato, onion
FIELD_SIZE_ACRES = 2.5

# ============================================================================
# NPK AND PH SIMULATION
# ============================================================================
class NPKSimulator:
    """Simulates NPK and pH sensors with realistic variations"""
    
    def __init__(self):
        self.base_n = 145.0
        self.base_p = 55.0
        self.base_k = 200.0
        self.base_ph = 6.7
        
        self.n_filter = MovingAverage(WINDOW_SIZE)
        self.p_filter = MovingAverage(WINDOW_SIZE)
        self.k_filter = MovingAverage(WINDOW_SIZE)
        self.ph_filter = MovingAverage(WINDOW_SIZE)
        
        for _ in range(WINDOW_SIZE):
            self.n_filter.add(self.base_n)
            self.p_filter.add(self.base_p)
            self.k_filter.add(self.base_k)
            self.ph_filter.add(self.base_ph)
    
    def read(self):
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
# AUTO LOCATION
# ============================================================================
def get_auto_location():
    print("🌍 Detecting location...")
    
    try:
        response = requests.get('http://ip-api.com/json/', timeout=5)
        if response.status_code == 200:
            data = response.json()
            location = {
                'latitude': data.get('lat', 0.0),
                'longitude': data.get('lon', 0.0),
                'address': f"{data.get('city', 'Unknown')}, {data.get('regionName', '')}, {data.get('country', '')}"
            }
            print(f"✅ Location: {location['address']}")
            return location
    except:
        pass
    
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
    print("🌾 AgroSphere AI - Complete Integration with AI Dashboard")
    print("=" * 80)
    print(f"Flask Sensor: {FLASK_SENSOR_ENDPOINT}")
    print(f"Flask AI: {FLASK_AI_ENDPOINT}")
    print(f"TerraVitals: {TERRAVITALS_ENDPOINT}")
    print(f"Crop: {CROP_TYPE.upper()} | Field Size: {FIELD_SIZE_ACRES} acres")
    print("=" * 80)
    print()
    
    location = get_auto_location()
    print()
    
    dht = DHT11Sensor(DHT11_PIN)
    soil = SoilMoistureSensor(SOIL_MOISTURE_PIN)
    npk_sim = NPKSimulator()
    
    flask_sensor_success = 0
    flask_sensor_errors = 0
    flask_ai_success = 0
    flask_ai_errors = 0
    terra_success = 0
    terra_errors = 0
    
    try:
        while True:
            temp, humidity = await dht.read()
            moisture = await soil.read()
            npk_data = npk_sim.read()
            
            if temp and humidity and moisture is not None:
                timestamp = datetime.now().isoformat()
                
                # ============================================================
                # 1. SEND SENSOR DATA TO FLASK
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
                print(f"   Temp: {round(temp, 1)}°C | Humidity: {round(humidity, 1)}% | Moisture: {round(moisture, 1)}%")
                print(f"   N: {npk_data['nitrogen_mg_kg']} | P: {npk_data['phosphorus_mg_kg']} | K: {npk_data['potassium_mg_kg']} | pH: {npk_data['ph']}")
                
                try:
                    response = requests.post(FLASK_SENSOR_ENDPOINT, json=flask_payload, timeout=5)
                    if response.status_code == 200:
                        flask_sensor_success += 1
                        print(f"✅ Flask Sensor | Success: {flask_sensor_success} | Errors: {flask_sensor_errors}")
                    else:
                        flask_sensor_errors += 1
                        print(f"❌ Flask Sensor error {response.status_code}")
                except Exception as e:
                    flask_sensor_errors += 1
                    print(f"❌ Flask Sensor failed: {str(e)[:50]}")
                
                # ============================================================
                # 2. GET AI ANALYSIS FROM TERRAVITALS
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
                    response = requests.post(TERRAVITALS_ENDPOINT, json=terra_payload, timeout=10)
                    if response.status_code == 200:
                        terra_success += 1
                        ai_result = response.json()
                        
                        print(f"\n🤖 TerraVitals AI Analysis:")
                        print(f"   Health Score: {ai_result['integrated_health_score']}/100")
                        print(f"   Limiting Factor: {ai_result['limiting_factor']}")
                        print(f"   Fix Cost: ₹{ai_result['estimated_fix_cost_total']}")
                        
                        remedy = ai_result.get('farmer_friendly_remedy', '')
                        if remedy and remedy != 'Consult local agronomist':
                            print(f"   💡 Remedy: {remedy[:80]}...")
                        
                        print(f"✅ TerraVitals | Success: {terra_success} | Errors: {terra_errors}")
                        
                        # ============================================================
                        # 3. FORWARD AI ANALYSIS TO FLASK (for web dashboard)
                        # ============================================================
                        try:
                            response = requests.post(FLASK_AI_ENDPOINT, json=ai_result, timeout=5)
                            if response.status_code == 200:
                                flask_ai_success += 1
                                print(f"✅ Flask AI | Success: {flask_ai_success} | Errors: {flask_ai_errors}")
                            else:
                                flask_ai_errors += 1
                                print(f"❌ Flask AI error {response.status_code}")
                        except Exception as e:
                            flask_ai_errors += 1
                            print(f"❌ Flask AI failed: {str(e)[:50]}")
                        
                    else:
                        terra_errors += 1
                        print(f"❌ TerraVitals error {response.status_code}")
                except Exception as e:
                    terra_errors += 1
                    print(f"❌ TerraVitals failed: {str(e)[:50]}")
                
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
