# Start Unified API Gateway and Required Services
# PowerShell script to start all services in order

Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  Starting Unified Agricultural Intelligence API Gateway" -ForegroundColor Cyan
Write-Host "============================================================`n" -ForegroundColor Cyan

# Function to start a service in a new window
function Start-Service {
    param(
        [string]$Name,
        [string]$Command,
        [string]$WorkingDir = "."
    )
    
    Write-Host "Starting $Name..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$WorkingDir'; $Command" -WindowStyle Normal
    Start-Sleep -Seconds 2
}

# 1. Start TerraVitals Engine (Port 8000)
Write-Host "`n[1/4] TerraVitals Engine" -ForegroundColor Green
Start-Service -Name "TerraVitals" -Command "python main.py" -WorkingDir "terra-vitals-engine"

# 2. Start Climate Resilience Service (Port 8001)
Write-Host "`n[2/4] Climate Resilience Service" -ForegroundColor Green
Start-Service -Name "Climate Resilience" -Command "python -m app.main" -WorkingDir "climate-resilience-service"

# 3. Start Yield Explainer Service (Port 8003)
Write-Host "`n[3/4] Yield Explainer Service" -ForegroundColor Green
Start-Service -Name "Yield Explainer" -Command ".\venv_yield_explainer\Scripts\python.exe yield_explainer_service.py" -WorkingDir "yield-engine"

# Wait for services to initialize
Write-Host "`nWaiting for services to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# 4. Start Unified API Gateway (Port 9000)
Write-Host "`n[4/4] Unified API Gateway" -ForegroundColor Green
Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  All services starting..." -ForegroundColor Cyan
Write-Host "============================================================`n" -ForegroundColor Cyan

Write-Host "Service URLs:" -ForegroundColor White
Write-Host "  • TerraVitals:         http://localhost:8000" -ForegroundColor Gray
Write-Host "  • Climate Resilience:  http://localhost:8001" -ForegroundColor Gray
Write-Host "  • Yield Explainer:     http://localhost:8003" -ForegroundColor Gray
Write-Host "  • Unified Gateway:     http://localhost:9000" -ForegroundColor Yellow
Write-Host "`n  📚 API Docs:           http://localhost:9000/docs`n" -ForegroundColor Cyan

Write-Host "Starting Unified Gateway..." -ForegroundColor Yellow
python unified_api_gateway.py
