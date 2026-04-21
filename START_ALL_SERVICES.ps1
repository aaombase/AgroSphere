# 🌾 AgroSphere AI - Complete System Startup Script
# This script starts all services in the correct order

Write-Host ""
Write-Host "🌾 AgroSphere AI - System Startup" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""

# Check if MongoDB is running
Write-Host "Step 1: Checking MongoDB..." -ForegroundColor Cyan
try {
    $mongoTest = Test-NetConnection -ComputerName localhost -Port 27017 -WarningAction SilentlyContinue -ErrorAction Stop
    if ($mongoTest.TcpTestSucceeded) {
        Write-Host "✅ MongoDB is running on port 27017" -ForegroundColor Green
    } else {
        Write-Host "❌ MongoDB is NOT running!" -ForegroundColor Red
        Write-Host "   Please start MongoDB first:" -ForegroundColor Yellow
        Write-Host "   - Windows: net start MongoDB" -ForegroundColor Gray
        Write-Host "   - Or run: mongod --dbpath C:\data\db" -ForegroundColor Gray
        exit 1
    }
} catch {
    Write-Host "❌ MongoDB is NOT accessible!" -ForegroundColor Red
    Write-Host "   Please start MongoDB first" -ForegroundColor Yellow
    exit 1
}
Write-Host ""

# Start FastAPI AI Service (Port 8000)
Write-Host "Step 2: Starting FastAPI AI Service (Port 8000)..." -ForegroundColor Cyan
Write-Host "   This service provides:" -ForegroundColor Gray
Write-Host "   - Price Forecasting" -ForegroundColor Gray
Write-Host "   - Selling Engine" -ForegroundColor Gray
Write-Host "   - Mandi Intelligence" -ForegroundColor Gray
Write-Host "   - RAG AI Assistant" -ForegroundColor Gray
Write-Host ""
Write-Host "   Opening new terminal window..." -ForegroundColor Yellow
Write-Host "   Command: python -m uvicorn api.main:app --reload --port 8000" -ForegroundColor Gray
Write-Host ""

Start-Process powershell -ArgumentList "-NoExit", "-Command", `
    "Write-Host '🤖 FastAPI AI Service (Port 8000)' -ForegroundColor Cyan; " +
    "Write-Host '═══════════════════════════════════════' -ForegroundColor Cyan; " +
    "Write-Host ''; " +
    ".\venv\Scripts\activate; " +
    "python -m uvicorn api.main:app --reload --port 8000"

Write-Host "⏳ Waiting 5 seconds for FastAPI to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Verify FastAPI is running
try {
    $aiHealth = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/health" -TimeoutSec 5
    Write-Host "✅ FastAPI AI Service is running!" -ForegroundColor Green
    Write-Host "   Status: $($aiHealth.status)" -ForegroundColor Gray
    Write-Host "   Version: $($aiHealth.version)" -ForegroundColor Gray
} catch {
    Write-Host "⚠️ FastAPI may still be starting..." -ForegroundColor Yellow
    Write-Host "   Check the terminal window for status" -ForegroundColor Gray
}
Write-Host ""

# Start Demand-Supply Service (Port 8001) - Optional
Write-Host "Step 3: Starting Demand-Supply Service (Port 8001) - Optional..." -ForegroundColor Cyan
Write-Host "   This service provides:" -ForegroundColor Gray
Write-Host "   - LSTM Supply-Demand Predictions" -ForegroundColor Gray
Write-Host "   - 5 Crop Models (Onion, Tomato, Potato, Wheat, Rice)" -ForegroundColor Gray
Write-Host ""

$startDemand = Read-Host "   Start Demand-Supply Service? (y/n)"
if ($startDemand -eq "y" -or $startDemand -eq "Y") {
    Write-Host "   Opening new terminal window..." -ForegroundColor Yellow
    Write-Host "   Command: cd demand_supply_service && python main.py" -ForegroundColor Gray
    Write-Host ""

    Start-Process powershell -ArgumentList "-NoExit", "-Command", `
        "Write-Host '📈 Demand-Supply Service (Port 8001)' -ForegroundColor Cyan; " +
        "Write-Host '═══════════════════════════════════════' -ForegroundColor Cyan; " +
        "Write-Host ''; " +
        "cd demand_supply_service; " +
        ".\venv_demand\Scripts\activate; " +
        "python main.py"

    Write-Host "⏳ Waiting 5 seconds for Demand-Supply service to start..." -ForegroundColor Yellow
    Start-Sleep -Seconds 5

    try {
        $demandHealth = Invoke-RestMethod -Uri "http://localhost:8001/" -TimeoutSec 5
        Write-Host "✅ Demand-Supply Service is running!" -ForegroundColor Green
    } catch {
        Write-Host "⚠️ Demand-Supply service may still be starting..." -ForegroundColor Yellow
    }
} else {
    Write-Host "⏭️ Skipping Demand-Supply Service" -ForegroundColor Gray
}
Write-Host ""

# Start Node.js Backend (Port 5000)
Write-Host "Step 4: Starting Node.js Backend (Port 5000)..." -ForegroundColor Cyan
Write-Host "   This is the main orchestration layer:" -ForegroundColor Gray
Write-Host "   - JWT Authentication" -ForegroundColor Gray
Write-Host "   - Farm & Sensor Management" -ForegroundColor Gray
Write-Host "   - AI Services Orchestration" -ForegroundColor Gray
Write-Host "   - Unified Intelligence Endpoint" -ForegroundColor Gray
Write-Host ""
Write-Host "   Opening new terminal window..." -ForegroundColor Yellow
Write-Host "   Command: cd backend && npm start" -ForegroundColor Gray
Write-Host ""

Start-Process powershell -ArgumentList "-NoExit", "-Command", `
    "Write-Host '🧠 Node.js Backend (Port 5000)' -ForegroundColor Cyan; " +
    "Write-Host '═══════════════════════════════════════' -ForegroundColor Cyan; " +
    "Write-Host ''; " +
    "cd backend; " +
    "npm start"

Write-Host "⏳ Waiting 5 seconds for Node.js backend to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Verify Backend is running
try {
    $backendHealth = Invoke-RestMethod -Uri "http://localhost:5000/health" -TimeoutSec 5
    Write-Host "✅ Node.js Backend is running!" -ForegroundColor Green
    Write-Host "   Status: $($backendHealth.status)" -ForegroundColor Gray
} catch {
    Write-Host "⚠️ Backend may still be starting..." -ForegroundColor Yellow
    Write-Host "   Check the terminal window for status" -ForegroundColor Gray
}
Write-Host ""

# Summary
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host "🎉 AgroSphere AI System Started!" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "📊 Service Status:" -ForegroundColor Cyan
Write-Host "   ✅ MongoDB:              localhost:27017" -ForegroundColor Green
Write-Host "   ✅ FastAPI AI Service:   http://localhost:8000" -ForegroundColor Green
Write-Host "   ✅ Node.js Backend:      http://localhost:5000" -ForegroundColor Green
if ($startDemand -eq "y" -or $startDemand -eq "Y") {
    Write-Host "   ✅ Demand-Supply:        http://localhost:8001" -ForegroundColor Green
}
Write-Host ""
Write-Host "🔗 Quick Links:" -ForegroundColor Cyan
Write-Host "   📚 API Documentation:    http://localhost:8000/docs" -ForegroundColor Yellow
Write-Host "   🏥 FastAPI Health:       http://localhost:8000/api/v1/health" -ForegroundColor Yellow
Write-Host "   🏥 Backend Health:       http://localhost:5000/health" -ForegroundColor Yellow
Write-Host ""
Write-Host "📖 Next Steps:" -ForegroundColor Cyan
Write-Host "   1. Test the system:      .\test-integration.ps1" -ForegroundColor Gray
Write-Host "   2. Test backend:         cd backend && .\test-backend.ps1" -ForegroundColor Gray
Write-Host "   3. Read documentation:   docs/README.md" -ForegroundColor Gray
Write-Host ""
Write-Host "💡 Tip: Keep all terminal windows open to monitor services" -ForegroundColor Yellow
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
