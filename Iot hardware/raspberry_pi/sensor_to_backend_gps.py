#!/usr/bin/env python3
"""
AgroSphere AI - Send Sensor Data with REAL GPS LOCATION
========================================================
Uses GPS module (NEO-6M/NEO-7M) for accurate location.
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

# GPS imports
try:
    import serial
    import pynmea2
    GPS_AVAILABLE = True
except ImportError:
    GPS_AVAILABLE = False
    print("⚠️  GPS libraries not installed. Install with:")
    print("   pip3 install pyserial pynmea2")

# ============================================================================
# CONFIGURE YOUR FRIEND'S BACKEND HERE
# ============================================================================
BACKEND_URL = "https://mamie-prognosticable-chadwick.ngrok-free.dev/api/sensor-data"

# ============================================================================
# CONFIGURATION
# ============================================================================
DHT11_PIN = board.D27
SOIL_MOISTURE_PIN = 17
SEND_INTERVAL = 2
WINDOW_SIZE = 5

# GPS Configuration
GPS_PORT = '/dev/ttyAMA0'  # or '/dev/ttyUSB0' if using USB GPS
GPS_BAUDRATE = 9600

# ============================================================================
# GPS LOCATION
# ==============================================