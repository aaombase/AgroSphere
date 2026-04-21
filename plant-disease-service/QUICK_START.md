# ⚡ Quick Start Guide - Plant Disease Detection Service

## 🎯 Get Running in 5 Minutes

### Prerequisites

- Python 3.10+ OR Docker
- Pretrained `.dlpk` model file

---

## 🚀 Option 1: Docker (Recommended)

### Step 1: Get the Model

Download the pretrained model and place it in `models/` directory:

```
models/plant_leaf_disease_classification.dlpk
```

### Step 2: Run with Docker Compose

```bash
docker-compose up -d
```

### Step 3: Test

```bash
curl http://localhost:8000/health
```

**Done!** 🎉 Service is running at http://localhost:8000

---

## 🐍 Option 2: Python (Local)

### Step 1: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 2: Get the Model

Place model in `models/` directory

### Step 3: Run Service

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

**Done!** 🎉 Service is running at http://localhost:8000

---

## 🧪 Test the API

### 1. Check Health

```bash
curl http://localhost:8000/health
```

Expected response:

```json
{
  "status": "healthy",
  "model_loaded": true,
  "version": "1.0.0"
}
```

### 2. Predict Disease

```bash
curl -X POST "http://localhost:8000/predict" \
  -F "file=@path/to/leaf_image.jpg"
```

Expected response:

```json
{
  "disease": "Tomato Early Blight",
  "confidence": 0.97,
  "status": "success"
}
```

### 3. View API Docs

Open in browser: http://localhost:8000/docs

---

## 📱 Test with Python

```python
import requests

# Test health
response = requests.get('http://localhost:8000/health')
print(response.json())

# Test prediction
with open('leaf_image.jpg', 'rb') as f:
    files = {'file': f}
    response = requests.post('http://localhost:8000/predict', files=files)
    print(response.json())
```

---

## 🔧 Common Issues

### Issue: Model Not Found

```
FileNotFoundError: Model file not found
```

**Solution**: Ensure `.dlpk` file is in `models/` directory

### Issue: Port Already in Use

```
Error: Address already in use
```

**Solution**: Change port in `.env` or stop other service on port 8000

### Issue: Out of Memory

```
MemoryError: Unable to allocate memory
```

**Solution**: Ensure at least 2GB RAM available

---

## 📚 Next Steps

1. ✅ Service is running
2. ⏭️ Read [README.md](README.md) for detailed usage
3. ⏭️ Read [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment
4. ⏭️ Integrate with your application

---

## 🎯 Integration Example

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

### cURL

```bash
curl -X POST "http://localhost:8000/predict" \
  -H "accept: application/json" \
  -F "file=@leaf.jpg"
```

### Python

```python
import requests

files = {'file': open('leaf.jpg', 'rb')}
response = requests.post('http://localhost:8000/predict', files=files)
print(response.json())
```

---

**That's it!** Your Plant Disease Detection Service is ready to use! 🌿

For more details, see:

- [README.md](README.md) - Complete documentation
- [DEPLOYMENT.md](DEPLOYMENT.md) - Production deployment
- [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Project overview
