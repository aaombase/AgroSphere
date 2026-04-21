# 🚀 Deployment Guide - Plant Disease Detection Service

## 📋 Pre-Deployment Checklist

- [ ] Python 3.10+ installed
- [ ] Docker installed (for containerized deployment)
- [ ] Pretrained `.dlpk` model file downloaded
- [ ] Sufficient system resources (2GB+ RAM, 500MB+ disk)
- [ ] Network access for API requests

---

## 🔧 Local Development Setup

### Step 1: Clone/Download Project

```bash
cd plant-disease-service
```

### Step 2: Create Virtual Environment

```bash
python -m venv venv

# Activate
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate
```

### Step 3: Install Dependencies

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### Step 4: Download Model

Place the `.dlpk` model file in `models/` directory:

```
models/plant_leaf_disease_classification.dlpk
```

### Step 5: Configure Environment

```bash
cp .env.example .env
# Edit .env if needed
```

### Step 6: Run Service

```bash
# Development mode (with auto-reload)
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Production mode
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1
```

### Step 7: Test

```bash
# Open browser
http://localhost:8000/docs

# Or test with curl
curl http://localhost:8000/health
```

---

## 🐳 Docker Deployment

### Option 1: Docker Run

#### Build Image

```bash
docker build -t plant-disease-service:latest .
```

#### Run Container

```bash
docker run -d \
  --name plant-disease-api \
  -p 8000:8000 \
  -v $(pwd)/models:/app/models:ro \
  -e LOG_LEVEL=INFO \
  --restart unless-stopped \
  plant-disease-service:latest
```

#### Check Logs

```bash
docker logs -f plant-disease-api
```

#### Stop Container

```bash
docker stop plant-disease-api
docker rm plant-disease-api
```

### Option 2: Docker Compose

#### Start Service

```bash
docker-compose up -d
```

#### View Logs

```bash
docker-compose logs -f
```

#### Stop Service

```bash
docker-compose down
```

#### Rebuild After Changes

```bash
docker-compose up -d --build
```

---

## ☁️ Cloud Deployment

### AWS EC2

#### 1. Launch EC2 Instance

- **Instance Type**: t3.medium or larger (2GB+ RAM)
- **OS**: Ubuntu 22.04 LTS
- **Storage**: 20GB+ EBS
- **Security Group**: Allow inbound on port 8000

#### 2. Connect and Setup

```bash
# SSH into instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

#### 3. Deploy Application

```bash
# Clone repository
git clone your-repo-url
cd plant-disease-service

# Upload model file (use scp or S3)
scp -i your-key.pem plant_leaf_disease_classification.dlpk ubuntu@your-ec2-ip:~/plant-disease-service/models/

# Start service
docker-compose up -d
```

#### 4. Configure Nginx (Optional)

```bash
sudo apt install nginx -y

# Create nginx config
sudo nano /etc/nginx/sites-available/plant-disease-api

# Add configuration:
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}

# Enable site
sudo ln -s /etc/nginx/sites-available/plant-disease-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Google Cloud Platform (GCP)

#### 1. Create VM Instance

```bash
gcloud compute instances create plant-disease-vm \
  --machine-type=e2-medium \
  --image-family=ubuntu-2204-lts \
  --image-project=ubuntu-os-cloud \
  --boot-disk-size=20GB \
  --tags=http-server
```

#### 2. Configure Firewall

```bash
gcloud compute firewall-rules create allow-plant-disease-api \
  --allow=tcp:8000 \
  --target-tags=http-server
```

#### 3. Deploy (same as EC2 steps 2-3)

### Azure

#### 1. Create VM

```bash
az vm create \
  --resource-group your-rg \
  --name plant-disease-vm \
  --image UbuntuLTS \
  --size Standard_B2s \
  --admin-username azureuser \
  --generate-ssh-keys
```

#### 2. Open Port

```bash
az vm open-port --port 8000 --resource-group your-rg --name plant-disease-vm
```

#### 3. Deploy (same as EC2 steps 2-3)

---

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy Plant Disease Service

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v2

      - name: Build Docker Image
        run: docker build -t plant-disease-service:${{ github.sha }} .

      - name: Push to Registry
        run: |
          echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
          docker tag plant-disease-service:${{ github.sha }} your-registry/plant-disease-service:latest
          docker push your-registry/plant-disease-service:latest

      - name: Deploy to Server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /app/plant-disease-service
            docker-compose pull
            docker-compose up -d
```

---

## 📊 Monitoring

### Health Check Monitoring

#### Using cron (Linux)

```bash
# Add to crontab
*/5 * * * * curl -f http://localhost:8000/health || echo "Service down" | mail -s "Alert" admin@example.com
```

#### Using systemd (Linux)

Create `/etc/systemd/system/plant-disease-api.service`:

```ini
[Unit]
Description=Plant Disease Detection API
After=docker.service
Requires=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/app/plant-disease-service
ExecStart=/usr/local/bin/docker-compose up -d
ExecStop=/usr/local/bin/docker-compose down
TimeoutStartSec=0

[Install]
WantedBy=multi-user.target
```

Enable and start:

```bash
sudo systemctl enable plant-disease-api
sudo systemctl start plant-disease-api
```

### Logging

#### View Docker Logs

```bash
docker logs -f plant-disease-api --tail 100
```

#### Export Logs

```bash
docker logs plant-disease-api > logs.txt 2>&1
```

### Metrics (Optional)

Add Prometheus metrics:

```bash
pip install prometheus-fastapi-instrumentator
```

Update `main.py`:

```python
from prometheus_fastapi_instrumentator import Instrumentator

Instrumentator().instrument(app).expose(app)
```

---

## 🔐 Security Hardening

### 1. Use HTTPS

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com
```

### 2. Add Authentication

Update `main.py` to add API key authentication:

```python
from fastapi import Security, HTTPException
from fastapi.security import APIKeyHeader

API_KEY = "your-secret-key"
api_key_header = APIKeyHeader(name="X-API-Key")

def verify_api_key(api_key: str = Security(api_key_header)):
    if api_key != API_KEY:
        raise HTTPException(status_code=403, detail="Invalid API Key")
```

### 3. Rate Limiting

```bash
pip install slowapi
```

### 4. Firewall Rules

```bash
# Allow only specific IPs
sudo ufw allow from YOUR_IP to any port 8000
sudo ufw enable
```

---

## 🔄 Updates and Maintenance

### Update Model

```bash
# Stop service
docker-compose down

# Replace model file
cp new_model.dlpk models/plant_leaf_disease_classification.dlpk

# Start service
docker-compose up -d
```

### Update Code

```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose up -d --build
```

### Backup

```bash
# Backup model
tar -czf model-backup-$(date +%Y%m%d).tar.gz models/

# Backup configuration
tar -czf config-backup-$(date +%Y%m%d).tar.gz .env docker-compose.yml
```

---

## 🐛 Troubleshooting

### Service Won't Start

```bash
# Check logs
docker logs plant-disease-api

# Check if port is in use
sudo lsof -i :8000

# Check disk space
df -h
```

### Model Loading Fails

```bash
# Verify model file
ls -lh models/

# Check memory
free -h

# Increase timeout in .env
MODEL_LOAD_TIMEOUT=600
```

### High Memory Usage

```bash
# Limit Docker memory
docker update --memory="2g" plant-disease-api

# Or in docker-compose.yml
deploy:
  resources:
    limits:
      memory: 2G
```

---

## 📞 Support

For deployment issues:

1. Check logs: `docker logs plant-disease-api`
2. Verify model file exists and is valid
3. Ensure sufficient system resources
4. Check firewall and network settings

---

**Deployment Status**: Ready for Production ✅
