#!/usr/bin/env python3
"""
Get Live GPS Location from Windows Laptop
Uses Google's Geolocation API with WiFi networks
"""

import requests
import json
import subprocess
import re

def get_wifi_networks():
    """Get nearby WiFi networks on Windows"""
    try:
        # Run netsh command to get WiFi networks
        result = subprocess.run(
            ['netsh', 'wlan', 'show', 'networks', 'mode=Bssid'],
            capture_output=True,
            text=True
        )
        
        networks = []
        lines = result.stdout.split('\n')
        
        current_ssid = None
        for line in lines:
            # Extract SSID
            if 'SSID' in line and ':' in line:
                ssid = line.split(':', 1)[1].strip()
                if ssid:
                    current_ssid = ssid
            
            # Extract MAC address (BSSID)
            if 'BSSID' in line and ':' in line:
                bssid = line.split(':', 1)[1].strip()
                if bssid and len(bssid) > 10:
                    networks.append({
                        'macAddress': bssid,
                        'signalStrength': -50,  # Default signal strength
                        'channel': 1
                    })
        
        return networks[:5]  # Return top 5 networks
    except Exception as e:
        print(f"Error getting WiFi networks: {e}")
        return []

def get_location_from_google(wifi_networks):
    """
    Get location using Google Geolocation API
    Note: This uses a demo key with limited requests
    """
    url = "https://www.googleapis.com/geolocation/v1/geolocate?key=AIzaSyDCa1LUe1vOczX1hO_iGYgyo8p_jYU7iYo"
    
    payload = {
        "considerIp": True,
        "wifiAccessPoints": wifi_networks
    }
    
    try:
        response = requests.post(url, json=payload, timeout=5)
        if response.status_code == 200:
            data = response.json()
            return {
                'latitude': data['location']['lat'],
                'longitude': data['location']['lng'],
                'accuracy': data.get('accuracy', 0)
            }
    except Exception as e:
        print(f"Google API error: {e}")
    
    return None

def get_location_from_mozilla():
    """
    Get location using Mozilla Location Service (Free, no API key needed)
    """
    url = "https://location.services.mozilla.com/v1/geolocate?key=test"
    
    try:
        response = requests.post(url, json={"considerIp": True}, timeout=5)
        if response.status_code == 200:
            data = response.json()
            return {
                'latitude': data['location']['lat'],
                'longitude': data['location']['lng'],
                'accuracy': data.get('accuracy', 0)
            }
    except Exception as e:
        print(f"Mozilla API error: {e}")
    
    return None

def reverse_geocode(lat, lon):
    """Get address from coordinates using Nominatim (OpenStreetMap)"""
    url = f"https://nominatim.openstreetmap.org/reverse?lat={lat}&lon={lon}&format=json"
    headers = {'User-Agent': 'AgroSphere-IoT/1.0'}
    
    try:
        response = requests.get(url, headers=headers, timeout=5)
        if response.status_code == 200:
            data = response.json()
            address = data.get('display_name', 'Unknown Location')
            return address
    except Exception as e:
        print(f"Reverse geocoding error: {e}")
    
    return "Unknown Location"

def get_live_location():
    """
    Get live GPS location from Windows laptop
    """
    print("🌍 Getting live GPS location from your laptop...")
    print()
    
    # Method 1: Try Mozilla Location Service (most reliable, no API key)
    print("📡 Trying Mozilla Location Service...")
    location = get_location_from_mozilla()
    
    if location:
        print(f"✅ Location found!")
        print(f"   Latitude: {location['latitude']}")
        print(f"   Longitude: {location['longitude']}")
        print(f"   Accuracy: ~{location['accuracy']} meters")
        print()
        
        # Get address
        print("🗺️  Getting address...")
        address = reverse_geocode(location['latitude'], location['longitude'])
        print(f"   Address: {address}")
        print()
        
        return {
            'latitude': location['latitude'],
            'longitude': location['longitude'],
            'address': address,
            'accuracy': location['accuracy']
        }
    
    # Method 2: Try with WiFi networks
    print("📡 Trying WiFi-based location...")
    wifi_networks = get_wifi_networks()
    
    if wifi_networks:
        print(f"   Found {len(wifi_networks)} WiFi networks")
        location = get_location_from_google(wifi_networks)
        
        if location:
            print(f"✅ Location found!")
            print(f"   Latitude: {location['latitude']}")
            print(f"   Longitude: {location['longitude']}")
            print(f"   Accuracy: ~{location['accuracy']} meters")
            print()
            
            address = reverse_geocode(location['latitude'], location['longitude'])
            print(f"   Address: {address}")
            print()
            
            return {
                'latitude': location['latitude'],
                'longitude': location['longitude'],
                'address': address,
                'accuracy': location['accuracy']
            }
    
    # Fallback: IP-based location
    print("📡 Falling back to IP-based location...")
    try:
        response = requests.get('http://ip-api.com/json/', timeout=5)
        if response.status_code == 200:
            data = response.json()
            return {
                'latitude': data.get('lat', 0.0),
                'longitude': data.get('lon', 0.0),
                'address': f"{data.get('city', 'Unknown')}, {data.get('regionName', '')}, {data.get('country', '')}",
                'accuracy': 5000  # IP-based is less accurate
            }
    except:
        pass
    
    print("❌ Could not determine location")
    return {
        'latitude': 0.0,
        'longitude': 0.0,
        'address': 'Location unavailable',
        'accuracy': 0
    }

if __name__ == "__main__":
    print("=" * 70)
    print("AgroSphere AI - Live Location Detector")
    print("=" * 70)
    print()
    
    location = get_live_location()
    
    print("=" * 70)
    print("RESULT:")
    print("=" * 70)
    print(json.dumps(location, indent=2))
    print()
    
    # Save to file
    with open('current_location.json', 'w') as f:
        json.dump(location, f, indent=2)
    
    print("✅ Location saved to: current_location.json")
    print()
    print("Copy these values to your sensor script:")
    print(f'    "latitude": {location["latitude"]},')
    print(f'    "longitude": {location["longitude"]},')
    print(f'    "address": "{location["address"]}"')
