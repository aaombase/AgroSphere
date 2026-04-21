#!/usr/bin/env python3
"""
AgroSphere AI - Complete Sensor System with SIMULATED NPK & pH
===============================================================
Real sensors: DHT11 (temp/humidity), Soil Moisture
Simulated sensors: NPK (Nitrogen, Phosphorus, Potassium), pH
Location: Lonavala, Maharashtra, India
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
# CONFIGURATION
# ============================================================================
BACKEND_URL = "https://mamie-prognosticable-chadwick.ngrok-free.dev/api/sensor-data"

LIVE_LOCATION = {
    "latitude": 18.7537,
    "longitude": 73.4076,
    "address": "Lonavala, Maharashtra, India"
}

DHT11_PIN = board.D27
SOIL_MOISTURE_PIN = 17
SEND_INTERVAL = 2
WINDOW_SIZE = 5

# ============================================================================
# NPK & pH SIMULATION PARAMETERS (Realistic Agricultural Values)
# ============================================================================
# NPK values in mg/kg (typical range for agricultural soil)
NPK_RANGES = {
    'nitrogen': {'min': 20, 'max': 300, 'optimal': 150},      # N
    'phosphorus': {'min': 10, 'max': 100, 'optimal': 50},     # P
    'potassium': {'min': 50, 'max': 400, 'optimal': 200}      # K
}

# pH range (typical for agricultural soil)
PH_RANGE = {'min': 5.5, 'max': 8.0, 'optimal': 6.5}

# ============================================================================
# SIMULATED SENSOR CLASSES
# ============================================================================
class NPKSensor:
    """
    Simulates NPK sensor with realistic variations
    Based on typical agricultural soil patterns
    """
    def __init__(self):
        # Initialize with random but realistic base values
        self.nitrogen_base = random.uniform(100, 200)
        self.phosphorus_base = random.uniform(30, 70)
        self.potassium_base = random.uniform(150, 250)
        
        # Filters for smooth variations
        self.n_filter = MovingAverage(WINDOW_SIZE)
        self.p_filter = MovingAverage(WINDOW_SIZE)
        self.k_filter = MovingAverage(WINDOW_SIZE)
        
        # Initialize filters with base values
        for _ in range(WINDOW_SIZE):
            self.n_filter.add(self.nitrogen_base)
            self.p_filter.add(self.phosphorus_base)
            self.k_filter.add(self.potassium_base)
    
    async def read(self):
        """
        Generate realistic NPK values with small variations
        Simulates natural soil nutrient fluctuations
        """
        # Add small random variations (±5%)
        n_variation = random.uniform(-0.05, 0.05) * self.nitrogen_base
        p_variation = random.uniform(-0.05, 0.05) * self.phosphorus_base
        k_variation = random.uniform(-0.05, 0.05) * self.potassium_base
        
        nitrogen = self.n_filter.add(self.nitrogen_base + n_variation)
        phosphorus = self.p_filter.add(self.phosphorus_base + p_variation)
        potassium = self.k_filter.add(self.potassium_base + k_variation)
        
        # Ensure values stay within realistic ranges
        nitrogen = max(NPK_RANGES['nitrogen']['min'], 
                      min(NPK_RANGES['nitrogen']['max'], nitrogen))
        phosphorus = max(NPK_RANGES['phosphorus']['min'], 
                        min(NPK_RANGES['phosphorus']['max'], phosphorus))
        potassium = max(NPK_RANGES['potassium']['min'], 
                       min(NPK_RANGES['potassium']['max'], potassium))
        
        return {
            'nitrogen_mg_kg': round(nitrogen, 1),
            'phosphorus_mg_kg': round(phosphorus, 1),
            'potassium_mg_kg': round(potassium, 1)
        }

class pHSensor:
    """
    Simulates pH sensor with realistic variations
    Based on typical agricultural soil pH patterns
    """
    def __init__(self):
        # Initialize with random but realistic base pH
        self.ph_base = random.uniform(6.0, 7.0)
        self.filter = MovingAverage(WINDOW_SIZE)
        
        # Initialize filter
        for _ in range(WINDOW_SIZE):
            self.filter.add(self.ph_base)
    
    async def read(self):
        """
        Generate realistic pH values with small variations
        Simulates natural soil pH fluctuations
        """
        # Add small random variations (±0.2 pH units)
        ph_variation = random.uniform(-0.2, 0.2)
        ph = self.filter.add(self.ph_base + ph_variation)
        
        # Ensure pH stays within realistic range
        ph = max(PH_RANGE['min'], min(PH_RANGE['max'], ph))
        
        return round(ph, 2)

# ============================================================================
# EXISTING SENSOR CLASSES
# ============================================================================
class MovingAverage:
    def __init__(self, size=5):
        self.buffer = deque(maxlen=size)
    
    def add(self, value):
        self.buffer.append(value)
        return sum(self.buffer) / len(self.buffer)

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
            except (RuntimeError, OverflowError) as e:
                if attempt < 2:
                    await asyncio.sleep(2)
                else:
                    if self.last_temp is not None and self.last_humidity is not None:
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
# SOIL HEALTH ANALYSIS
# ============================================================================
def analyze_soil_health(npk, ph, moisture):
    """
    Analyze soil health based on NPK, pH, and moisture levels
    Returns health status and recommendations
    """
    issues = []
    recommendations = []
    
    # Check Nitrogen
    if npk['nitrogen_mg_kg'] < 100:
        issues.append("Low Nitrogen")
        recommendations.append("Apply nitrogen-rich fertilizer (urea/ammonium)")
    elif npk['nitrogen_mg_kg'] > 250:
        issues.append("High Nitrogen")
        recommendations.append("Reduce nitrogen fertilizer application")
    
    # Check Phosphorus
    if npk['phosphorus_mg_kg'] < 30:
        issues.append("Low Phosphorus")
        recommendations.append("Apply phosphate fertilizer (DAP/SSP)")
    elif npk['phosphorus_mg_kg'] > 80:
        issues.append("High Phosphorus")
        recommendations.append("Reduce phosphate application")
    
    # Check Potassium
    if npk['potassium_mg_kg'] < 150:
        issues.append("Low Potassium")
        recommendations.append("Apply potash fertilizer (MOP/SOP)")
    elif npk['potassium_mg_kg'] > 350:
        issues.append("High Potassium")
        recommendations.append("Reduce potash application")
    
    # Check pH
    if ph < 6.0:
        issues.append("Acidic Soil")
        recommendations.append("Apply lime to increase pH")
    elif ph > 7.5:
        issues.append("Alkaline Soil")
        recommendations.append("Apply sulfur to decrease pH")
    
    # Check Moisture
    if moisture < 20:
        issues.append("Low Moisture")
        recommendations.append("Increase irrigation")
    elif moisture > 80:
        issues.append("High Moisture")
        recommendations.append("Improve drainage")
    
    # Determine overall health
    if len(issues) == 0:
        health_status = "EXCELLENT"
    elif len(issues) <= 2:
        health_status = "GOOD"
    elif len(issues) <= 4:
        health_status = "FAIR"
    else:
        health_status = "POOR"
    
    return {
        'status': health_status,
        'issues': issues,
        'recommendations': recommendations
    }

# ============================================================================
# MAIN
# ============================================================================
async def main():
    print("=" * 70)
    print("AgroSphere AI - Complete Sensor System")
    print("WITH SIMULATED NPK & pH SENSORS")
    print("=" * 70)
    print(f"Backend URL: {BACKEND_URL}")
    print(f"Send Interval: {SEND_INTERVAL}s")
    print("=" * 70)
    print(f"📍 Location: {LIVE_LOCATION['address']}")
    print(f"   Coordinates: ({LIVE_LOCATION['latitude']}, {LIVE_LOCATION['longitude']})")
    print("=" * 70)
    print("Sensors:")
    print("  ✅ DHT11 (Temperature/Humidity) - REAL")
    print("  ✅ Soil Moisture - REAL")
    print("  🔮 NPK Sensor - SIMULATED (Realistic)")
    print("  🔮 pH Sensor - SIMULATED (Realistic)")
    print("=" * 70)
    print()
    
    # Initialize all sensors
    dht = DHT11Sensor(DHT11_PIN)
    soil = SoilMoistureSensor(SOIL_MOISTURE_PIN)
    npk = NPKSensor()
    ph_sensor = pHSensor()
    
    success_count = 0
    error_count = 0
    sensor_error_count = 0
    
    try:
        while True:
            # Read real sensors
            temp, humidity = await dht.read()
            moisture = await soil.read()
            
            # Read simulated sensors
            npk_values = await npk.read()
            ph_value = await ph_sensor.read()
            
            if temp and humidity and moisture is not None:
                # Analyze soil health
                soil_health = analyze_soil_health(npk_values, ph_value, moisture)
                
                # Prepare complete data
                data = {
                    "timestamp": datetime.now().isoformat(),
                    "node_id": "agrosphere_edge_001",
                    "location": LIVE_LOCATION,
                    
                    # Real sensor data
                    "temperature_celsius": round(temp, 2),
                    "humidity_percent": round(humidity, 2),
                    "soil_moisture_percent": round(moisture, 2),
                    
                    # Simulated sensor data
                    "npk": npk_values,
                    "ph": ph_value,
                    
                    # Soil health analysis
                    "soil_health": soil_health,
                    
                    # Warnings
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
            else:
                sensor_error_count += 1
                print(f"⚠️  Sensor read failed (attempt {sensor_error_count}), retrying...")
            
            await asyncio.sleep(SEND_INTERVAL)
    
    except KeyboardInterrupt:
        print("\n🛑 Shutting down...")
    finally:
        dht.cleanup()
        soil.cleanup()
        print("✅ Cleanup complete")

if __name__ == "__main__":
    asyncio.run(main())
