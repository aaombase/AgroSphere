#!/usr/bin/env python3
"""
Get GPS Location for Raspberry Pi
==================================
This script helps you get your current GPS coordinates to add to sensor data.
"""

import requests

def get_location_from_ip():
    """Get approximate location from IP address"""
    try:
        response = requests.get('http://ip-api.com/json/', timeout=5)
        data = response.json()
        
        if data['status'] == 'success':
            return {
                'latitude': data['lat'],
                'longitude': data['lon'],
                'city': data['city'],
                'region': data['regionName'],
                'country': data['country'],
                'address': f"{data['city']}, {data['regionName']}, {data['country']}"
            }
    except Exception as e:
        print(f"Error getting location: {e}")
    
    return None

def get_location_manual():
    """Get location manually from user input"""
    print("\n" + "="*50)
    print("Enter Your Location Details")
    print("="*50)
    
    print("\nYou can find your GPS coordinates from:")
    print("1. Google Maps: Right-click on location → Click coordinates")
    print("2. GPS device or smartphone")
    print()
    
    try:
        lat = float(input("Enter Latitude (e.g., 19.0760): "))
        lon = float(input("Enter Longitude (e.g., 72.8777): "))
        address = input("Enter Location Name (e.g., Mumbai, Maharashtra): ")
        
        return {
            'latitude': lat,
            'longitude': lon,
            'address': address
        }
    except ValueError:
        print("Invalid input. Please enter valid numbers for coordinates.")
        return None

if __name__ == "__main__":
    print("="*50)
    print("AgroSphere AI - Location Setup")
    print("="*50)
    
    print("\nChoose method to get location:")
    print("1. Automatic (from IP address - approximate)")
    print("2. Manual (enter GPS coordinates)")
    
    choice = input("\nEnter choice (1 or 2): ")
    
    location = None
    
    if choice == "1":
        print("\nGetting location from IP address...")
        location = get_location_from_ip()
    elif choice == "2":
        location = get_location_manual()
    else:
        print("Invalid choice!")
        exit(1)
    
    if location:
        print("\n" + "="*50)
        print("Location Found!")
        print("="*50)
        print(f"Latitude: {location['latitude']}")
        print(f"Longitude: {location['longitude']}")
        print(f"Address: {location['address']}")
        print()
        print("Add these to sensor_to_backend.py:")
        print("-"*50)
        print(f'"location": {{')
        print(f'    "latitude": {location["latitude"]},')
        print(f'    "longitude": {location["longitude"]},')
        print(f'    "address": "{location["address"]}"')
        print(f'}},')
        print("="*50)
    else:
        print("\nFailed to get location!")
