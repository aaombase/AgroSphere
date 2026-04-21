# ============================================================================
# AGROSPHERE QUICK START SCRIPT (PowerShell)
# ============================================================================
# Quick start script for Windows users
# ============================================================================

Write-Host ""
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  🚀 AGROSPHERE HACKATHON - QUICK START" -ForegroundColor Cyan
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js not found. Please install Node.js first." -ForegroundColor Red
    exit 1
}

try {
    $pythonVersion = python --version
    Write-Host "✓ Python: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Python not found. Please install Python first." -ForegroundColor Red
    exit 1
}

Write-Host ""

# Check if virtual environments exist
Write-Host "Checking virtual environments..." -ForegroundColor Yellow

$venvs = @(
    "venv_gateway",
    "yield-engine\venv_yield_explainer",
    "climate-resilience-service\venv_climate"
)

$missingVenvs = @()
foreach ($venv in $venvs) {
    if (Test-Path "$venv\Scripts\python.exe") {
        Write-Host "✓ $venv exists" -ForegroundColor Green
    } else {
        Write-Host "✗ $venv not found" -ForegroundColor Red
        $missingVenvs += $venv
    }
}

if ($missingVenvs.Count -gt 0) {
    Write-Host ""
    Write-Host "Some virtual environments are missing." -ForegroundColor Yellow
    Write-Host "Would you like to set them up now? (Y/N)" -ForegroundColor Yellow
    $response = Read-Host
    
    if ($response -eq "Y" -or $response -eq "y") {
        Write-Host ""
        Write-Host "Setting up virtual environments..." -ForegroundColor Cyan
        node setup-venvs.js
        
        if ($LASTEXITCODE -ne 0) {
            Write-Host ""
            Write-Host "✗ Setup failed. Please check errors above." -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host ""
        Write-Host "Skipping setup. Some services may not start." -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host "  Starting all services..." -ForegroundColor Cyan
Write-Host "=" * 70 -ForegroundColor Cyan
Write-Host ""

# Start orchestrator
node orchestrator-advanced.js

# If orchestrator exits, show message
Write-Host ""
Write-Host "=" * 70 -ForegroundColor Yellow
Write-Host "  All services stopped" -ForegroundColor Yellow
Write-Host "=" * 70 -ForegroundColor Yellow
Write-Host ""
