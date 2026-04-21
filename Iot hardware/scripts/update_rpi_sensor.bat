@echo off
echo ========================================
echo  Update Raspberry Pi Sensor Script
echo ========================================
echo.
echo This will copy the updated sensor_to_backend.py to your Raspberry Pi
echo.
echo Raspberry Pi IP: 10.188.78.193
echo Target Path: /home/pi/agrosphere-iot/IoT hardware/
echo.
pause

echo.
echo Copying file to Raspberry Pi...
echo.

scp "..\raspberry_pi\sensor_to_backend.py" pi@10.188.78.193:"/home/pi/agrosphere-iot/IoT hardware/sensor_to_backend.py"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo  SUCCESS! File copied to Raspberry Pi
    echo ========================================
    echo.
    echo Next steps:
    echo 1. SSH to RPi: ssh pi@10.188.78.193
    echo 2. Go to folder: cd "agrosphere-iot/IoT hardware"
    echo 3. Edit location: nano sensor_to_backend.py
    echo 4. Update lines 121-124 with your GPS coordinates
    echo 5. Save: Ctrl+X, Y, Enter
    echo 6. Run: python3 sensor_to_backend.py
    echo.
) else (
    echo.
    echo ========================================
    echo  ERROR: Failed to copy file
    echo ========================================
    echo.
    echo Possible issues:
    echo 1. Raspberry Pi not connected
    echo 2. Wrong IP address
    echo 3. SSH not enabled on RPi
    echo.
    echo Try manually:
    echo 1. Connect to RPi: ssh pi@10.188.78.193
    echo 2. Copy the file content manually
    echo.
)

pause
