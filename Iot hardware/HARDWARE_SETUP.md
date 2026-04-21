# 🔧 AgroSphere Hardware Setup Guide

## Complete Hardware Assembly Instructions

---

## 📦 Required Components

### Essential Components:

| Component | Specification | Quantity | Approx. Cost (₹) |
|-----------|--------------|----------|------------------|
| Raspberry Pi | 3B+/4/Zero W | 1 | 2,500-4,500 |
| DHT11 Sensor | Temperature/Humidity | 1 | 150-200 |
| Soil Moisture Sensor | Analog/Digital | 1 | 100-150 |
| Jumper Wires | Male-Female | 10 | 50-100 |
| Breadboard | 400 points | 1 | 100-150 |
| Power Supply | 5V 2.5A | 1 | 300-500 |
| MicroSD Card | 16GB+ Class 10 | 1 | 300-500 |

### Optional Components:

| Component | Purpose | Cost (₹) |
|-----------|---------|----------|
| NPK Sensor | Real NPK measurement | 3,000-5,000 |
| pH Sensor | Real pH measurement | 1,500-2,500 |
| Case | Protection | 200-500 |
| Heat Sinks | Cooling | 100-200 |

**Total Cost (Essential):** ₹3,500-6,100
**Total Cost (With Optional):** ₹8,300-14,300

---

## 🔌 Wiring Diagram

### DHT11 Temperature/Humidity Sensor

```
DHT11 Sensor (Front View):
┌─────────────┐
│   DHT11     │
│  ┌───────┐  │
│  │  ▓▓▓  │  │
│  │  ▓▓▓  │  │
│  └───────┘  │
│   │ │ │ │   │
└───┼─┼─┼─┼───┘
    1 2 3 4

Pin 1: VCC (3.3V or 5V)
Pin 2: DATA (Signal)
Pin 3: Not Connected
Pin 4: GND (Ground)
```

**Connections:**
```
DHT11 Pin 1 (VCC)  → RPi Pin 1 (3.3V) or Pin 2 (5V)
DHT11 Pin 2 (DATA) → RPi Pin 13 (GPIO 27)
DHT11 Pin 3 (NC)   → Not connected
DHT11 Pin 4 (GND)  → RPi Pin 6 (GND)
```

### Soil Moisture Sensor

```
Soil Moisture Sensor:
┌──────────────────┐
│   Control Board  │
│  ┌────┐  ┌────┐  │
│  │VCC │  │ DO │  │
│  │GND │  │ AO │  │
│  └────┘  └────┘  │
└────────┬─────────┘
         │
    ┌────▼────┐
    │  Probe  │
    │ ▓▓▓▓▓▓▓ │ ← Insert in soil
    │ ▓▓▓▓▓▓▓ │
    └─────────┘
```

**Connections:**
```
Sensor VCC → RPi Pin 1 (3.3V)
Sensor GND → RPi Pin 9 (GND)
Sensor DO  → RPi Pin 11 (GPIO 17)
Sensor AO  → Not used (for analog reading)
```

### Complete Wiring Diagram

```
Raspberry Pi GPIO Pinout:
┌─────────────────────────────────────┐
│  3.3V  ●  ●  5V                     │ ← DHT11 VCC (optional)
│  GPIO2 ●  ●  5V                     │
│  GPIO3 ●  ●  GND                    │ ← DHT11 GND
│  GPIO4 ●  ●  GPIO14                 │
│  GND    ●  ●  GPIO15                │
│  GPIO17 ●  ●  GPIO18                │ ← Soil Moisture DO
│  GPIO27 ●  ●  GND                   │ ← DHT11 DATA
│  GPIO22 ●  ●  GPIO23                │
│  3.3V  ●  ●  GPIO24                 │ ← Soil Moisture VCC
│  GPIO10 ●  ●  GND                   │ ← Soil Moisture GND
│  ...                                │
└─────────────────────────────────────┘

Breadboard Layout:
┌────────────────────────────────────────┐
│  + Rail (3.3V)                         │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                        │
│  DHT11        Soil Moisture            │
│  ┌───┐       ┌───┐                    │
│  │ ▓ │       │ ▓ │                    │
│  └─┬─┘       └─┬─┘                    │
│    │           │                       │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  - Rail (GND)                          │
└────────────────────────────────────────┘
```

---

## 🔨 Step-by-Step Assembly

### Step 1: Prepare Raspberry Pi

1. **Flash Raspberry Pi OS:**
   ```bash
   # Download Raspberry Pi Imager
   # https://www.raspberrypi.com/software/
   
   # Flash to SD card:
   # - OS: Raspberry Pi OS Lite (64-bit)
   # - Enable SSH
   # - Set username/password
   # - Configure WiFi
   ```

2. **Boot and Update:**
   ```bash
   # SSH into RPi
   ssh pi@raspberrypi.local
   
   # Update system
   sudo apt-get update
   sudo apt-get upgrade -y
   ```

3. **Enable GPIO:**
   ```bash
   # Already enabled by default
   # Verify with:
   gpio readall
   ```

### Step 2: Connect DHT11 Sensor

1. **Identify DHT11 Pins:**
   - Look at sensor from front (grid side)
   - Pins numbered 1-4 from left to right

2. **Connect Wires:**
   ```
   DHT11 Pin 1 → RPi 3.3V (Pin 1)
   DHT11 Pin 2 → RPi GPIO 27 (Pin 13)
   DHT11 Pin 4 → RPi GND (Pin 6)
   ```

3. **Secure Connections:**
   - Use breadboard for stable connections
   - Ensure wires are firmly inserted
   - Double-check polarity (VCC/GND)

### Step 3: Connect Soil Moisture Sensor

1. **Identify Sensor Pins:**
   - Control board has 4 pins: VCC, GND, DO, AO
   - Probe connects to control board

2. **Connect Wires:**
   ```
   Sensor VCC → RPi 3.3V (Pin 1)
   Sensor GND → RPi GND (Pin 9)
   Sensor DO  → RPi GPIO 17 (Pin 11)
   ```

3. **Calibrate Sensor:**
   ```
   # Dry soil: DO = HIGH (1)
   # Wet soil: DO = LOW (0)
   # Adjust potentiometer on control board
   ```

### Step 4: Install Software

1. **Install Python Libraries:**
   ```bash
   # Update pip
   sudo pip3 install --upgrade pip
   
   # Install sensor libraries
   sudo pip3 install adafruit-circuitpython-dht
   sudo pip3 install RPi.GPIO
   sudo pip3 install requests
   
   # Install system dependencies
   sudo apt-get install libgpiod2 -y
   ```

2. **Test DHT11:**
   ```python
   # test_dht11.py
   import board
   import adafruit_dht
   import time
   
   dht = adafruit_dht.DHT11(board.D27)
   
   while True:
       try:
           temp = dht.temperature
           humidity = dht.humidity
           print(f"Temp: {temp}°C, Humidity: {humidity}%")
       except RuntimeError as e:
           print(f"Error: {e}")
       time.sleep(2)
   ```

3. **Test Soil Moisture:**
   ```python
   # test_moisture.py
   import RPi.GPIO as GPIO
   import time
   
   MOISTURE_PIN = 17
   GPIO.setmode(GPIO.BCM)
   GPIO.setup(MOISTURE_PIN, GPIO.IN)
   
   while True:
       moisture = GPIO.input(MOISTURE_PIN)
       status = "WET" if moisture == 0 else "DRY"
       print(f"Moisture: {status}")
       time.sleep(1)
   ```

### Step 5: Deploy Sensor Script

1. **Create Project Directory:**
   ```bash
   mkdir -p /home/pi/agrosphere-iot
   cd /home/pi/agrosphere-iot
   ```

2. **Copy Sensor Script:**
   ```bash
   # Copy from Windows PC to RPi
   # On Windows:
   scp sensor_with_ai_dashboard.py pi@raspberrypi.local:/home/pi/agrosphere-iot/
   
   # Or create file directly on RPi:
   nano sensor_with_ai_dashboard.py
   # Paste content, save (Ctrl+X, Y, Enter)
   ```

3. **Configure Script:**
   ```python
   # Edit configuration
   nano sensor_with_ai_dashboard.py
   
   # Update these values:
   NGROK_BASE_URL = "https://your-ngrok-url.ngrok-free.dev"
   TERRAVITALS_ENDPOINT = "http://your-pc-ip:8000/api/v1/terra-vitals/analyze"
   CROP_TYPE = "wheat"
   FIELD_SIZE_ACRES = 2.5
   ```

4. **Make Executable:**
   ```bash
   chmod +x sensor_with_ai_dashboard.py
   ```

### Step 6: Test Complete System

1. **Start Backend Services (Windows PC):**
   ```bash
   # Terminal 1: Flask Backend
   cd Backend
   python -m uvicorn app.main:app --host 0.0.0.0 --port 5000
   
   # Terminal 2: TerraVitals Engine
   cd terra-vitals-engine
   python main.py
   
   # Terminal 3: ngrok
   cd "Iot hardware"
   .\ngrok.exe http 5000
   ```

2. **Run Sensor Script (RPi):**
   ```bash
   python3 sensor_with_ai_dashboard.py
   ```

3. **Verify Output:**
   ```
   📊 Sensor Data:
      Temp: 31.0°C | Humidity: 27.2% | Moisture: 0.0%
   ✅ Flask Sensor | Success: 1 | Errors: 0
   
   🤖 TerraVitals AI Analysis:
      Health Score: 76/100
   ✅ TerraVitals | Success: 1 | Errors: 0
   ✅ Flask AI | Success: 1 | Errors: 0
   ```

---

## 🔍 Sensor Calibration

### DHT11 Calibration:

DHT11 is factory calibrated, but you can verify:

```python
# Compare with known temperature/humidity
# Typical accuracy:
# Temperature: ±2°C
# Humidity: ±5%
```

### Soil Moisture Calibration:

1. **Dry Calibration:**
   ```
   - Remove probe from soil
   - Let it dry completely
   - Adjust potentiometer until DO = HIGH
   ```

2. **Wet Calibration:**
   ```
   - Insert probe in very wet soil
   - Adjust potentiometer until DO = LOW
   ```

3. **Threshold Setting:**
   ```
   - Set threshold between dry and wet
   - Typical: 30-40% moisture
   ```

---

## 🐛 Troubleshooting

### DHT11 Issues:

**Problem:** "RuntimeError: DHT sensor not found"
```bash
# Solution 1: Check wiring
# Solution 2: Install libgpiod2
sudo apt-get install libgpiod2

# Solution 3: Try different GPIO pin
# Change in code: board.D27 → board.D22
```

**Problem:** Readings always None
```bash
# Solution: Add retry logic (already in script)
# Or increase delay between reads
```

### Soil Moisture Issues:

**Problem:** Always reads DRY
```bash
# Solution 1: Check wiring
# Solution 2: Calibrate potentiometer
# Solution 3: Insert probe deeper in soil
```

**Problem:** Always reads WET
```bash
# Solution: Adjust potentiometer clockwise
```

### Connection Issues:

**Problem:** "Connection refused" to Flask
```bash
# Solution 1: Check ngrok is running
# Solution 2: Verify ngrok URL in script
# Solution 3: Test URL in browser first
```

**Problem:** "Connection refused" to TerraVitals
```bash
# Solution 1: Check TerraVitals is running
# Solution 2: Verify PC IP address
# Solution 3: Check firewall settings
# Solution 4: Ensure same network
```

---

## 🔒 Safety Precautions

1. **Power:**
   - Use proper 5V 2.5A power supply
   - Don't exceed voltage ratings
   - Avoid short circuits

2. **Sensors:**
   - Don't submerge control boards in water
   - Only probe goes in soil
   - Keep connections dry

3. **GPIO:**
   - Don't connect 5V to 3.3V pins
   - Use current-limiting resistors if needed
   - Ground yourself before touching components

4. **Environment:**
   - Keep RPi in ventilated case
   - Protect from moisture
   - Avoid extreme temperatures

---

## 📊 Expected Readings

### Normal Ranges:

```
Temperature:    15-35°C (depends on location)
Humidity:       20-80% (depends on weather)
Soil Moisture:  0-100% (0=dry, 100=wet)
Nitrogen:       100-200 mg/kg (simulated)
Phosphorus:     40-80 mg/kg (simulated)
Potassium:      150-250 mg/kg (simulated)
pH:             6.0-7.5 (simulated)
```

### Typical Values (India):

```
Summer:
- Temperature: 30-40°C
- Humidity: 20-40%
- Soil Moisture: 10-30% (dry season)

Monsoon:
- Temperature: 25-30°C
- Humidity: 70-90%
- Soil Moisture: 60-90% (wet season)

Winter:
- Temperature: 15-25°C
- Humidity: 40-60%
- Soil Moisture: 30-50%
```

---

## 🚀 Auto-Start on Boot

To run sensor script automatically on RPi boot:

```bash
# Create systemd service
sudo nano /etc/systemd/system/agrosphere.service

# Add content:
[Unit]
Description=AgroSphere Sensor Service
After=network.target

[Service]
Type=simple
User=pi
WorkingDirectory=/home/pi/agrosphere-iot
ExecStart=/usr/bin/python3 /home/pi/agrosphere-iot/sensor_with_ai_dashboard.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target

# Enable service
sudo systemctl enable agrosphere.service
sudo systemctl start agrosphere.service

# Check status
sudo systemctl status agrosphere.service

# View logs
sudo journalctl -u agrosphere.service -f
```

---

## 📈 Performance Optimization

### Reduce CPU Usage:
```python
# Increase send interval
SEND_INTERVAL = 10  # Instead of 2 seconds
```

### Reduce Network Usage:
```python
# Send only when values change significantly
if abs(new_temp - old_temp) > 0.5:
    send_data()
```

### Improve Reliability:
```python
# Add exponential backoff on errors
retry_delay = 1
for attempt in range(5):
    try:
        send_data()
        break
    except:
        time.sleep(retry_delay)
        retry_delay *= 2
```

---

## 🎯 Next Steps

1. ✅ Hardware assembled
2. ✅ Software installed
3. ✅ Sensors calibrated
4. ✅ System tested
5. ⏭️ Deploy in field
6. ⏭️ Monitor dashboard
7. ⏭️ Act on AI recommendations

---

**Hardware Setup Complete! Your AgroSphere IoT system is ready!** 🔴✅
