#!/usr/bin/env python3
"""
Get ACTUAL GPS Location from Windows Laptop
Uses Windows Location Services (requires permission)
"""

import asyncio
import json

try:
    import winsdk.windows.devices.geolocation as wdg
    WINDOWS_SDK_AVAILABLE = True
except ImportError:
    WINDOWS_SDK_AVAILABLE = False
    print("⚠️  Windows SDK not installed. Installing...")
    import subprocess
    subprocess.run(['pip', 'install', 'winsdk'], check=True)
    import winsdk.windows.devices.geolocation as wdg
    WINDOWS_SDK_AVAILABLE = True

import requests

def reverse_geocode(lat, lon):
    """Get address from coordinates"""
    url = f"https://nominatim.openstreetmap.org/reverse?lat={lat}&lon={lon}&format=json"
    headers = {'User-Agent': 'AgroSphere-IoT/1.0'}
    
    try:
        response = requests.get(url, headers=headers, timeout=5)
        if response.status_code == 200:
            data = response.json()
            address_parts = data.get('address', {})
            
            # Build readable address
            parts = []
            if 'village' in address_parts:
                parts.append(address_parts['village'])
            elif 'town' in address_parts:
                parts.append(address_parts['town'])
            elif 'city' in address_parts:
                parts.append(address_parts['city'])
            
            if 'state' in address_parts:
                parts.append(address_parts['state'])
            
            if 'country' in address_parts:
                parts.append(address_parts['country'])
            
            return ', '.join(parts) if parts else data.get('display_name', 'Unknown')
    except Exception as e:
        print(f"Reverse geocoding error: {e}")
    
    return "Unknown Location"

async def get_windows_location():
    """
    Get actual GPS location from Windows Location Services
    This uses your laptop's GPS/WiFi/Cell tower positioning
    """
    print("=" * 70)
    print("Getting ACTUAL GPS Location from Windows")
    print("=" * 70)
    print()
    print("📍 Requesting location permission from Windows...")
    print("   (A Windows popup may appear - please ALLOW location access)")
    print()
    
    try:
        # Request location access
        locator = wdg.Geolocator()
        
        # Check if location is enabled
        access_status = await wdg.Geolocator.request_access_async()
        
        if access_status == wdg.GeolocationAccessStatus.ALLOWED:
            print("✅ Location permission granted!")
            print()
            print("📡 Getting your current position...")
            
            # Get current position
            pos = await locator.get_geoposition_async()
            
            # Extract coordinates
            latitude = pos.coordinate.point.position.latitude
            longitude = pos.coordinate.point.position.longitude
            accuracy = pos.coordinate.accuracy
            
            print(f"✅ Location found!")
            print(f"   Latitude: {latitude}")
            print(f"   Longitude: {longitude}")
            print(f"   Accuracy: ~{accuracy:.0f} meters")
            print()
            
            # Get address
            print("🗺️  Getting address...")
            address = reverse_geocode(latitude, longitude)
            print(f"   Address: {address}")
            print()
            
            return {
                'latitude': round(latitude, 6),
                'longitude': round(longitude, 6),
                'address': address,
                'accuracy': round(accuracy, 0)
            }
        
        elif access_status == wdg.GeolocationAccessStatus.DENIED:
            print("❌ Location permission denied!")
            print()
            print("To enable location:")
            print("1. Open Windows Settings")
            print("2. Go to Privacy & Security > Location")
            print("3. Turn ON 'Location services'")
            print("4. Turn ON 'Let apps access your location'")
            print("5. Run this script again")
            print()
            return None
        
        else:
            print("❌ Location access not available")
            return None
    
    except Exception as e:
        print(f"❌ Error: {e}")
        print()
        print("Possible issues:")
        print("1. Location services disabled in Windows")
        print("2. No GPS/WiFi available")
        print("3. Windows SDK not properly installed")
        print()
        return None

async def main():
    print()
    print("🌍 AgroSphere AI - Windows GPS Location Detector")
    print()
    
    location = await get_windows_location()
    
    if location:
        print("=" * 70)
        print("✅ SUCCESS! Your actual location:")
        print("=" * 70)
        print(json.dumps(location, indent=2))
        print()
        
        # Save to file
        with open('current_location.json', 'w') as f:
            json.dump(location, f, indent=2)
        
        print("✅ Location saved to: current_location.json")
        print()
        print("=" * 70)
        print("Copy these values to your sensor script:")
        print("=" * 70)
        print(f'    "latitude": {location["latitude"]},')
        print(f'    "longitude": {location["longitude"]},')
        print(f'    "address": "{location["address"]}"')
        print()
        
        # Create updated sensor file
        print("🔧 Creating updated sensor script...")
        create_sensor_script(location)
        print("✅ Created: raspberry_pi/sensor_with_live_location.py")
        print()
        print("📤 Next step: Copy to Raspberry Pi")
        print("   cd \"Iot hardware\\raspberry_pi\"")
        print("   scp sensor_with_live_location.py pi@10.188.78.193:~/agrosphere-iot/sensor_to_backend.py")
        print()
    else:
        print("=" * 70)
        print("❌ Could not get location")
        print("=" * 70)
        print()
        print("Alternative: Enter location manually")
        print("1. Open Google Maps: https://maps.google.com")
        print("2. Find Lonavala location")
        print("3. Right-click and copy coordinates")
        print("4. Update sensor script manually")
        print()

def create_sensor_script(location):
    """Create sensor script with detected location"""
    script_content = f'''#!/usr/bin/env python3
"""
AgroSphere AI - Send Sensor Data with LIVE LOCATION
====================================================
Location: {location['address']}
Coordinates: ({location['latitude']}, {location['longitude']})
Auto-detected from Windows GPS
"""

import asyncio
import json
from collections import deque
from datetime import datetime
from typing import Optional, Tuple
import requests

import board
import adafruit_dht
import RPi.GPIO as GPIO

# ============================================================================
# CONFIGURE YOUR FRIEND'S BACKEND HERE
# ============================================================================
BACKEND_URL = "https://mamie-prognosticable-chadwick.ngrok-free.dev/api/sensor-data"

# ============================================================================
# LIVE LOCATION (Auto-detected from Windows GPS)
# ============================================================================
LIVE_LOCATION = {{
    "latitude": {location['latitude']},
    "longitude": {location['longitude']},
    "address": "{location['address']}"
}}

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
# MAIN
# ============================================================================
async def main():
    print("=" * 70)
    print("AgroSphere AI - Real-Time Backend Integration")
    print("WITH LIVE GPS LOCATION")
    print("=" * 70)
    print(f"Backend URL: {{BACKEND_URL}}")
    print(f"Send Interval: {{SEND_INTERVAL}}s")
    print("=" * 70)
    print(f"📍 Location: {{LIVE_LOCATION['address']}}")
    print(f"   Coordinates: ({{LIVE_LOCATION['latitude']}}, {{LIVE_LOCATION['longitude']}})")
    print("=" * 70)
    print()
    
    dht = DHT11Sensor(DHT11_PIN)
    soil = SoilMoistureSensor(SOIL_MOISTURE_PIN)
    
    success_count = 0
    error_count = 0
    sensor_error_count = 0
    
    try:
        while True:
            # Read sensors
            temp, humidity = await dht.read()
            moisture = await soil.read()
            
            if temp and humidity and moisture is not None:
                # Prepare data with LIVE GPS location
                data = {{
                    "timestamp": datetime.now().isoformat(),
                    "node_id": "agrosphere_edge_001",
                    "location": LIVE_LOCATION,  # Live GPS location
                    "temperature_celsius": round(temp, 2),
                    "humidity_percent": round(humidity, 2),
                    "soil_moisture_percent": round(moisture, 2),
                    "market_warning": temp > 35 or moisture < 20,
                    "status": "CRITICAL" if (temp > 35 or moisture < 20) else "NORMAL"
                }}
                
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
                        print(f"✅ Sent to backend | Success: {{success_count}} | Errors: {{error_count}}")
                    else:
                        error_count += 1
                        print(f"❌ Backend error {{response.status_code}} | Success: {{success_count}} | Errors: {{error_count}}")
                
                except requests.exceptions.RequestException as e:
                    error_count += 1
                    print(f"❌ Connection failed: {{e}}")
                    print(f"   Success: {{success_count}} | Errors: {{error_count}}")
                
                print()
            else:
                sensor_error_count += 1
                print(f"⚠️  Sensor read failed (attempt {{sensor_error_count}}), retrying...")
            
            await asyncio.sleep(SEND_INTERVAL)
    
    except KeyboardInterrupt:
        print("\\n🛑 Shutting down...")
    finally:
        dht.cleanup()
        soil.cleanup()
        print("✅ Cleanup complete")

if __name__ == "__main__":
    asyncio.run(main())
'''
    
    with open('Iot hardware/raspberry_pi/sensor_with_live_location.py', 'w') as f:
        f.write(script_content)

if __name__ == "__main__":
    asyncio.run(main())
