# Agricultural Intelligence Platform - Docker Startup Script (PowerShell)
# This script builds and starts all services using Docker Compose

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  Agricultural Intelligence Platform" -ForegroundColor Cyan
Write-Host "  Docker Deployment" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is installed
try {
    docker --version | Out-Null
    Write-Host "✅ Docker is installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Error: Docker is not installed" -ForegroundColor Red
    Write-Host "Please install Docker Desktop from https://www.docker.com/products/docker-desktop"
    exit 1
}

# Check if Docker Compose is available
try {
    docker-compose --version | Out-Null
    Write-Host "✅ Docker Compose is available" -ForegroundColor Green
} catch {
    Write-Host "❌ Error: Docker Compose is not installed" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Check if .env file exists
if (-not (Test-Path .env)) {
    Write-Host "⚠️  Warning: .env file not found" -ForegroundColor Yellow
    if (Test-Path .env.example) {
        Write-Host "Creating .env from .env.example..."
        Copy-Item .env.example .env
        Write-Host "✅ Created .env file" -ForegroundColor Green
        Write-Host "⚠️  Please edit .env and add your API keys before continuing" -ForegroundColor Yellow
        exit 1
    } else {
        Write-Host "❌ Error: .env.example not found" -ForegroundColor Red
        exit 1
    }
}

Write-Host "✅ Environment file found" -ForegroundColor Green
Write-Host ""

# Check if Docker daemon is running
try {
    docker info | Out-Null
    Write-Host "✅ Docker daemon is running" -ForegroundColor Green
} catch {
    Write-Host "❌ Error: Docker daemon is not running" -ForegroundColor Red
    Write-Host "Please start Docker Desktop"
    exit 1
}

Write-Host ""

# Stop any existing containers
Write-Host "🛑 Stopping existing containers..." -ForegroundColor Yellow
docker-compose down

Write-Host ""
Write-Host "🔨 Building Docker images..." -ForegroundColor Cyan
Write-Host "This may take several minutes on first run..." -ForegroundColor Yellow
Write-Host ""

# Build images
docker-compose build

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "❌ Build failed" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ Build completed successfully" -ForegroundColor Green
Write-Host ""

# Start services
Write-Host "🚀 Starting services..." -ForegroundColor Cyan
docker-compose up -d

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "❌ Failed to start services" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ All services started successfully!" -ForegroundColor Green
Write-Host ""

# Wait for services to be healthy
Write-Host "⏳ Waiting for services to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check service status
Write-Host ""
Write-Host "📊 Service Status:" -ForegroundColor Cyan
docker-compose ps

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  🎉 Deployment Complete!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Services are now running:" -ForegroundColor White
Write-Host ""
Write-Host "  🌐 Unified API Gateway:    http://localhost:9000" -ForegroundColor White
Write-Host "  📚 API Documentation:      http://localhost:9000/docs" -ForegroundColor White
Write-Host "  🏥 Health Check:           http://localhost:9000/health" -ForegroundColor White
Write-Host ""
Write-Host "Individual Services:" -ForegroundColor White
Write-Host "  • TerraVitals Engine:      http://localhost:8000" -ForegroundColor Gray
Write-Host "  • Climate Resilience:      http://localhost:8001" -ForegroundColor Gray
Write-Host "  • Yield Explainer:         http://localhost:8003" -ForegroundColor Gray
Write-Host "  • Plant Disease:           http://localhost:8004" -ForegroundColor Gray
Write-Host "  • Demand-Supply:           http://localhost:8005" -ForegroundColor Gray
Write-Host ""
Write-Host "Useful Commands:" -ForegroundColor Yellow
Write-Host "  • View logs:               docker-compose logs -f" -ForegroundColor Gray
Write-Host "  • Stop services:           docker-compose down" -ForegroundColor Gray
Write-Host "  • Restart services:        docker-compose restart" -ForegroundColor Gray
Write-Host "  • View status:             docker-compose ps" -ForegroundColor Gray
Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
