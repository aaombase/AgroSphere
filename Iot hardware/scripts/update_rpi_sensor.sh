#!/bin/bash
# Update sensor_to_backend.py on Raspberry Pi with location field

echo "=========================================="
echo "Updating sensor_to_backend.py on RPi"
echo "=========================================="
echo ""

# Check if we can connect
echo "Testing connection to Raspberry Pi..."
if ! ping -c 1 10.64.34.193 &> /dev/null; then
    echo "❌ Cannot reach Raspberry Pi at 10.64.34.193"
    echo "   Please check:"
    echo "   1. Is RPi powered on?"
    echo "   2. Is it connected to WiFi?"
    echo "   3. Is the IP address correct?"
    exit 1
fi

echo "✅ Raspberry Pi is reachable"
echo ""

#