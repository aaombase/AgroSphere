#!/usr/bin/env python3
"""
AgroSphere AI - IoT Data Receiver Backend
==========================================
Simple Flask server to receive real-time sensor data from Raspberry Pi.
Run this on your Windows machine or any server.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
from collections import deque
import json

app = Flask(__name__)
CORS(app)  # Allow cross-origin requests

# Store latest sensor data in memory
latest_data = {}
# Use deque with maxlen for automatic memory management
data_history = deque(maxlen=100)  # Automatically removes oldest when full

@app.route('/api/sensor-data', methods=['POST'])
def receive_sensor_data():
    """Receive sensor data from Raspberry Pi"""
    try:
        data = request.get_json()
        
        # Store latest data
        global latest_data
        latest_data = data
        
        # Add to history (deque automatically removes oldest when full)
        data_history.append(data)
        
        # Print to console
        print("=" * 70)
        print(f"📡 Received at {datetime.now().strftime('%H:%M:%S')}")
        print(json.dumps(data, indent=2))
        
        # Check for warnings
        if data.get('market_warning'):
            print("⚠️  MARKET WARNING DETECTED!")
            print(f"   Status: {data.get('status')}")
        
        print("=" * 70)
        print()
        
        return jsonify({
            "status": "success",
            "message": "Data received",
            "timestamp": datetime.now().isoformat()
        }), 200
    
    except Exception as e:
        print(f"❌ Error: {e}")
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 400


@app.route('/api/sensor-data', methods=['GET'])
def get_latest_data():
    """Get latest sensor data"""
    if latest_data:
        return jsonify(latest_data), 200
    else:
        return jsonify({
            "status": "no_data",
            "message": "No data received yet"
        }), 404


@app.route('/api/sensor-history', methods=['GET'])
def get_history():
    """Get sensor data history"""
    return jsonify({
        "count": len(data_history),
        "data": list(data_history)  # Convert deque to list for JSON
    }), 200


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "service": "AgroSphere IoT Receiver",
        "timestamp": datetime.now().isoformat(),
        "data_received": len(data_history)
    }), 200


@app.route('/')
def index():
    """Simple dashboard"""
    html = """
    <!DOCTYPE html>
    <html>
    <head>
        <title>AgroSphere AI - IoT Dashboard</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                max-width: 1400px;
                margin: 50px auto;
                padding: 20px;
                background: #f5f5f5;
            }
            .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 30px;
                border-radius: 10px;
                text-align: center;
            }
            .card {
                background: white;
                padding: 20px;
                margin: 20px 0;
                border-radius: 10px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .sensor-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 15px;
                margin: 20px 0;
            }
            .sensor-box {
                background: #f9f9f9;
                padding: 15px;
                border-radius: 8px;
                text-align: center;
                border: 2px solid #e0e0e0;
            }
            .sensor-label {
                font-size: 0.9em;
                color: #666;
                margin-bottom: 5px;
            }
            .value {
                font-size: 2em;
                font-weight: bold;
                color: #667eea;
            }
            .small-value {
                font-size: 1.5em;
                font-weight: bold;
                color: #667eea;
            }
            .warning {
                background: #fee;
                border-left: 4px solid #f00;
                padding: 15px;
                margin: 10px 0;
            }
            .normal {
                background: #efe;
                border-left: 4px solid #0f0;
                padding: 15px;
                margin: 10px 0;
            }
            .excellent {
                background: #e8f5e9;
                border-left: 4px solid #4caf50;
                padding: 15px;
                margin: 10px 0;
            }
            .good {
                background: #e3f2fd;
                border-left: 4px solid #2196f3;
                padding: 15px;
                margin: 10px 0;
            }
            .fair {
                background: #fff3e0;
                border-left: 4px solid #ff9800;
                padding: 15px;
                margin: 10px 0;
            }
            .poor {
                background: #ffebee;
                border-left: 4px solid #f44336;
                padding: 15px;
                margin: 10px 0;
            }
            pre {
                background: #f5f5f5;
                padding: 15px;
                border-radius: 5px;
                overflow-x: auto;
                font-size: 0.85em;
            }
            .recommendations {
                margin-top: 10px;
            }
            .recommendations li {
                margin: 5px 0;
            }
        </style>
        <script>
            function refreshData() {
                fetch('/api/sensor-data')
                    .then(r => r.json())
                    .then(data => {
                        document.getElementById('data').textContent = JSON.stringify(data, null, 2);
                        
                        // Basic sensors
                        document.getElementById('temp').textContent = data.temperature_celsius + '°C';
                        document.getElementById('humidity').textContent = data.humidity_percent + '%';
                        document.getElementById('moisture').textContent = data.soil_moisture_percent + '%';
                        
                        // NPK values
                        if (data.npk) {
                            document.getElementById('nitrogen').textContent = data.npk.nitrogen_mg_kg + ' mg/kg';
                            document.getElementById('phosphorus').textContent = data.npk.phosphorus_mg_kg + ' mg/kg';
                            document.getElementById('potassium').textContent = data.npk.potassium_mg_kg + ' mg/kg';
                        }
                        
                        // pH value
                        if (data.ph) {
                            document.getElementById('ph').textContent = data.ph;
                        }
                        
                        // Location
                        if (data.location) {
                            const loc = data.location;
                            document.getElementById('location').textContent = 
                                `${loc.address} (${loc.latitude}, ${loc.longitude})`;
                        }
                        
                        // Soil health
                        if (data.soil_health) {
                            const health = data.soil_health;
                            const healthDiv = document.getElementById('soil-health');
                            healthDiv.textContent = 'Soil Health: ' + health.status;
                            healthDiv.className = health.status.toLowerCase();
                            
                            // Recommendations
                            const recDiv = document.getElementById('recommendations');
                            if (health.recommendations && health.recommendations.length > 0) {
                                recDiv.innerHTML = '<strong>Recommendations:</strong><ul class="recommendations">' +
                                    health.recommendations.map(r => '<li>' + r + '</li>').join('') +
                                    '</ul>';
                            } else {
                                recDiv.innerHTML = '<strong>✅ All parameters optimal!</strong>';
                            }
                        }
                        
                        // Status
                        document.getElementById('status').textContent = data.status;
                        document.getElementById('status').className = data.market_warning ? 'warning' : 'normal';
                    })
                    .catch(e => {
                        document.getElementById('data').textContent = 'No data received yet';
                    });
            }
            
            setInterval(refreshData, 2000);
            refreshData();
        </script>
    </head>
    <body>
        <div class="header">
            <h1>🌾 AgroSphere AI</h1>
            <p>Real-Time IoT Data Receiver</p>
        </div>
        
        <div class="card">
            <h2>📍 Location</h2>
            <p><strong>Location:</strong> <span id="location">--</span></p>
        </div>
        
        <div class="card">
            <h2>🌡️ Environmental Sensors</h2>
            <div class="sensor-grid">
                <div class="sensor-box">
                    <div class="sensor-label">🌡️ Temperature</div>
                    <div class="value" id="temp">--</div>
                </div>
                <div class="sensor-box">
                    <div class="sensor-label">💧 Humidity</div>
                    <div class="value" id="humidity">--</div>
                </div>
                <div class="sensor-box">
                    <div class="sensor-label">🌱 Soil Moisture</div>
                    <div class="value" id="moisture">--</div>
                </div>
            </div>
        </div>
        
        <div class="card">
            <h2>🔬 NPK Nutrients</h2>
            <div class="sensor-grid">
                <div class="sensor-box">
                    <div class="sensor-label">🟢 Nitrogen (N)</div>
                    <div class="small-value" id="nitrogen">--</div>
                </div>
                <div class="sensor-box">
                    <div class="sensor-label">🟡 Phosphorus (P)</div>
                    <div class="small-value" id="phosphorus">--</div>
                </div>
                <div class="sensor-box">
                    <div class="sensor-label">🔵 Potassium (K)</div>
                    <div class="small-value" id="potassium">--</div>
                </div>
            </div>
        </div>
        
        <div class="card">
            <h2>🧪 Soil Chemistry</h2>
            <div class="sensor-grid">
                <div class="sensor-box">
                    <div class="sensor-label">🧪 pH Level</div>
                    <div class="value" id="ph">--</div>
                </div>
            </div>
        </div>
        
        <div class="card">
            <h2>🏥 Soil Health Analysis</h2>
            <div id="soil-health" class="normal">Loading...</div>
            <div id="recommendations"></div>
        </div>
        
        <div class="card">
            <h2>⚠️ System Status</h2>
            <div id="status" class="normal">Loading...</div>
        </div>
        
        <div class="card">
            <h2>Raw JSON Data</h2>
            <pre id="data">Waiting for data...</pre>
        </div>
    </body>
    </html>
    """
    return html


if __name__ == '__main__':
    print("=" * 70)
    print("🚀 AgroSphere AI - IoT Data Receiver")
    print("=" * 70)
    print("Server starting on http://0.0.0.0:5000")
    print("Dashboard: http://localhost:5000")
    print("API Endpoint: http://localhost:5000/api/sensor-data")
    print("=" * 70)
    print()
    
    app.run(host='0.0.0.0', port=5000, debug=True)
