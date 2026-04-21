#!/bin/bash

# Agricultural Intelligence Platform - Docker Startup Script
# This script builds and starts all services using Docker Compose

echo "=========================================="
echo "  Agricultural Intelligence Platform"
echo "  Docker Deployment"
echo "=========================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Error: Docker is not installed"
    echo "Please install Docker Desktop from https://www.docker.com/products/docker-desktop"
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Error: Docker Compose is not installed"
    exit 1
fi

echo "✅ Docker is installed"
echo "✅ Docker Compose is available"
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  Warning: .env file not found"
    echo "Creating .env from .env.example..."
    if [ -f .env.example ]; then
        cp .env.example .env
        echo "✅ Created .env file"
        echo "⚠️  Please edit .env and add your API keys before continuing"
        exit 1
    else
        echo "❌ Error: .env.example not found"
        exit 1
    fi
fi

echo "✅ Environment file found"
echo ""

# Check if Docker daemon is running
if ! docker info &> /dev/null; then
    echo "❌ Error: Docker daemon is not running"
    echo "Please start Docker Desktop"
    exit 1
fi

echo "✅ Docker daemon is running"
echo ""

# Stop any existing containers
echo "🛑 Stopping existing containers..."
docker-compose down

echo ""
echo "🔨 Building Docker images..."
echo "This may take several minutes on first run..."
echo ""

# Build images
docker-compose build

if [ $? -ne 0 ]; then
    echo ""
    echo "❌ Build failed"
    exit 1
fi

echo ""
echo "✅ Build completed successfully"
echo ""

# Start services
echo "🚀 Starting services..."
docker-compose up -d

if [ $? -ne 0 ]; then
    echo ""
    echo "❌ Failed to start services"
    exit 1
fi

echo ""
echo "✅ All services started successfully!"
echo ""

# Wait for services to be healthy
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check service status
echo ""
echo "📊 Service Status:"
docker-compose ps

echo ""
echo "=========================================="
echo "  🎉 Deployment Complete!"
echo "=========================================="
echo ""
echo "Services are now running:"
echo ""
echo "  🌐 Unified API Gateway:    http://localhost:9000"
echo "  📚 API Documentation:      http://localhost:9000/docs"
echo "  🏥 Health Check:           http://localhost:9000/health"
echo ""
echo "Individual Services:"
echo "  • TerraVitals Engine:      http://localhost:8000"
echo "  • Climate Resilience:      http://localhost:8001"
echo "  • Yield Explainer:         http://localhost:8003"
echo "  • Plant Disease:           http://localhost:8004"
echo "  • Demand-Supply:           http://localhost:8005"
echo ""
echo "Useful Commands:"
echo "  • View logs:               docker-compose logs -f"
echo "  • Stop services:           docker-compose down"
echo "  • Restart services:        docker-compose restart"
echo "  • View status:             docker-compose ps"
echo ""
echo "=========================================="
