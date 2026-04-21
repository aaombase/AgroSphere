# 🌿 Plant Disease Detection Service

Production-ready microservice for plant disease detection using a pretrained ArcGIS ResNet50-based model.

## 🎯 Features

- ✅ **Inference-only**: No training logic, uses pretrained `.dlpk` model
- ✅ **Fast API**: RESTful API with automatic documentation
- ✅ **Singleton Pattern**: Model loads once and stays in memory
- ✅ **Production Ready**: Error handling, logging, validation
- ✅ **Docker Support**: Containerized deployment
- ✅ **Health Checks**: Monitor service status
- ✅ **Async Support**: Non-blocking endpoints

## 📁 Project Structure

```
plant-disease-service/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application
│   ├── model_loader.py      # Singleton model loader
│   ├── predictor.py         # Prediction logic
│   ├── schemas.py           # Pydantic models
│   └── config.py            # Configuration
├── models/
│   └── plant_leaf_disease_classification.dlpk  # Pretrained model
├── requirements.txt         # Python dependencies
├── Dockerfile              # Docker configuration
├── .env.example            # Environment variables template
└── README.md               # This file
```

## 🚀 Quick Start

### Prerequisites

- Python 3.10+
- Pretrained `.dlpk` model file

### 1. Download the Model

Download the pretrained model from ArcGIS Living Atlas:

```bash
# Place the model file in the models/ directory
models/plant_leaf_disease_classification.dlpk
```

### 2. Install Dependencies

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Run the Service

```bash
# Run with uvicorn
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# Or run directly
python -m app.main
```

The service will be available at:

- API: http://localhost:8000
- Swagger Docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 🐳 Docker Deployment

### Build Docker Image

```bash
docker build -t plant-disease-service:latest .
```

### Run Container

```bash
docker run -d \
  --name plant-disease-api \
  -p 8000:8000 \
  -v $(pwd)/models:/app/models \
  plant-disease-service:latest
```

### Docker Compose (Optional)

Create `docker-compose.yml`:

```yaml
version: "3.8"

services:
  plant-disease-api:
    build: .
    ports:
      - "8000:8000"
    volumes:
      - ./models:/app/models
    environment:
      - LOG_LEVEL=INFO
      - MAX_FILE_SIZE=10485760
    restart: unless-stopped
```

Run with:

```bash
docker-compose up -d
```

## 📡 API Endpoints

### 1. Root Endpoint

```http
GET /
```

Response:

```json
{
  "service": "Plant Disease Detection API",
  "version": "1.0.0",
  "status": "running",
  "model_loaded": true,
  "endpoints": {
    "predict": "/predict",
    "health": "/health",
    "docs": "/docs"
  }
}
```

### 2. Health Check

```http
GET /health
```

Response:

```json
{
  "status": "healthy",
  "model_loaded": true,
  "version": "1.0.0"
}
```

### 3. Predict Disease

```http
POST /predict
Content-Type: multipart/form-data
```

Request:

- **file**: Image file (JPG, JPEG, or PNG)

Response:

```json
{
  "disease": "Tomato Early Blight",
  "confidence": 0.97,
  "status": "success"
}
```

## 🧪 Testing the API

### Using cURL

```bash
curl -X POST "http://localhost:8000/predict" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/leaf_image.jpg"
```

### Using Python

```python
import requests

url = "http://localhost:8000/predict"
files = {"file": open("leaf_image.jpg", "rb")}

response = requests.post(url, files=files)
print(response.json())
```

### Using Postman

1. Create a new POST request to `http://localhost:8000/predict`
2. Go to Body → form-data
3. Add key `file` with type `File`
4. Select your image file
5. Send request

## ⚙️ Configuration

Configuration is managed through environment variables. Copy `.env.example` to `.env` and modify:

```bash
# Model Configuration
MODEL_PATH=models/plant_leaf_disease_classification.dlpk
MODEL_LOAD_TIMEOUT=300

# File Upload Configuration
MAX_FILE_SIZE=10485760  # 10MB
ALLOWED_EXTENSIONS=.jpg,.jpeg,.png

# Server Configuration
HOST=0.0.0.0
PORT=8000
WORKERS=1

# Logging
LOG_LEVEL=INFO
```

## 🔒 Security Features

- ✅ File type validation (only JPG, JPEG, PNG)
- ✅ File size limits (default: 10MB)
- ✅ Filename sanitization
- ✅ No arbitrary file writes
- ✅ Temporary file cleanup
- ✅ CORS middleware configured

## 📊 Performance

- **Model Loading**: Once at startup (~30-60s)
- **Prediction Time**: ~100-500ms per image
- **Memory Usage**: ~2-4GB (model in memory)
- **Concurrent Requests**: Supported via async endpoints

## 🐛 Troubleshooting

### Model Not Found

```
FileNotFoundError: Model file not found
```

**Solution**: Ensure the `.dlpk` file is in the `models/` directory

### Import Error

```
ImportError: No module named 'arcgis'
```

**Solution**: Install dependencies: `pip install -r requirements.txt`

### Out of Memory

```
MemoryError: Unable to allocate memory
```

**Solution**: Increase Docker memory limit or use a machine with more RAM

### Slow Predictions

**Solution**:

- Ensure model is loaded (check `/health`)
- Reduce image size before upload
- Use GPU if available

## 📝 Logging

Logs include:

- Model loading status
- Prediction requests
- Errors and exceptions
- Response times

View logs:

```bash
# Docker
docker logs plant-disease-api

# Direct run
# Logs appear in console
```

## 🔄 Updates and Maintenance

### Update Model

1. Download new `.dlpk` model
2. Replace file in `models/` directory
3. Restart service

```bash
# Docker
docker restart plant-disease-api

# Direct run
# Stop and start the service
```

### Update Dependencies

```bash
pip install --upgrade -r requirements.txt
```

## 📚 API Documentation

Interactive API documentation is automatically generated:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🤝 Integration Examples

### React Native

```javascript
const uploadImage = async (imageUri) => {
  const formData = new FormData();
  formData.append("file", {
    uri: imageUri,
    type: "image/jpeg",
    name: "leaf.jpg",
  });

  const response = await fetch("http://your-server:8000/predict", {
    method: "POST",
    body: formData,
  });

  const result = await response.json();
  console.log(result.disease, result.confidence);
};
```

### Node.js

```javascript
const FormData = require("form-data");
const fs = require("fs");
const axios = require("axios");

const form = new FormData();
form.append("file", fs.createReadStream("leaf.jpg"));

axios
  .post("http://localhost:8000/predict", form, {
    headers: form.getHeaders(),
  })
  .then((response) => {
    console.log(response.data);
  })
  .catch((error) => {
    console.error(error);
  });
```

## 📄 License

This service uses the pretrained model from ArcGIS Living Atlas. Please refer to ArcGIS licensing terms for model usage.

## 🆘 Support

For issues or questions:

1. Check the troubleshooting section
2. Review logs for error messages
3. Ensure all dependencies are installed
4. Verify model file is present and valid

## 🎯 Production Checklist

Before deploying to production:

- [ ] Model file is present in `models/` directory
- [ ] Environment variables are configured
- [ ] File size limits are appropriate
- [ ] Logging level is set correctly
- [ ] Health check endpoint is accessible
- [ ] CORS settings match your frontend
- [ ] Docker container has sufficient resources
- [ ] Monitoring and alerting are set up
- [ ] Backup strategy for model file
- [ ] Load testing completed

---

**Version**: 1.0.0  
**Last Updated**: February 2026  
**Status**: Production Ready ✅
