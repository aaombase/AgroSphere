# 🔗 Direct Model Sources & Download Links

## 🎯 Quick Links to Get Started

### 🌟 Recommended Sources (Free & Public)

---

## 1️⃣ ArcGIS Living Atlas (Primary Source)

### Direct Link

🔗 **https://livingatlas.arcgis.com/en/browse/#d=2&type=deep%20learning**

### What to Search

- "plant disease"
- "crop disease classification"
- "leaf disease detection"
- "agricultural deep learning"

### Steps

1. Click the link above
2. Use the search bar or browse Deep Learning category
3. Look for models with "Plant" or "Crop" in the title
4. Click on the model card
5. Click "Download" button
6. Save the `.dlpk` file

### Account Required

- Free ArcGIS public account
- Sign up at: https://www.arcgis.com/sharing/rest/oauth2/signup

---

## 2️⃣ Esri GitHub Repositories

### ArcGIS Python API Samples

🔗 **https://github.com/Esri/arcgis-python-api**

Navigate to:

- `samples/` → `deep_learning/` → `models/`

### Deep Learning Frameworks

🔗 **https://github.com/Esri/deep-learning-frameworks**

Look for pretrained models in:

- `pretrained_models/`
- `examples/`

---

## 3️⃣ Kaggle Datasets (Train Your Own)

### PlantVillage Dataset

🔗 **https://www.kaggle.com/datasets/emmarex/plantdisease**

- 54,000+ images
- 38 disease classes
- Ready for training

### Plant Pathology 2020

🔗 **https://www.kaggle.com/c/plant-pathology-2020-fgvc7**

- Apple leaf diseases
- Competition dataset
- High quality images

### How to Use

1. Download dataset
2. Train model using ArcGIS API
3. Export as `.dlpk`

---

## 4️⃣ Hugging Face Models

### Search Link

🔗 **https://huggingface.co/models?search=plant%20disease**

### Popular Models

- `nateraw/vit-base-plant-disease`
- `linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification`

### Note

These are PyTorch/TensorFlow models. You'll need to convert to `.dlpk`:

```python
from arcgis.learn import ImageClassifier

# Load from Hugging Face
model = ImageClassifier.from_model('path/to/model')

# Save as .dlpk
model.save('plant_disease_model')
```

---

## 5️⃣ TensorFlow Hub

### Search Link

🔗 **https://tfhub.dev/s?q=plant**

### Available Models

- Plant classification models
- Transfer learning models
- Mobile-optimized models

---

## 6️⃣ Pre-trained Model Repositories

### Model Zoo

🔗 **https://modelzoo.co/**

Search for:

- "plant disease"
- "crop classification"
- "agricultural AI"

### Papers with Code

🔗 **https://paperswithcode.com/task/plant-disease-classification**

- Research papers with models
- State-of-the-art implementations
- Downloadable weights

---

## 🎓 Training Your Own Model

### Using ArcGIS API for Python

```python
from arcgis.learn import ImageClassifier
from arcgis.gis import GIS

# 1. Prepare your data
data = ImageClassifier.prepare_data(
    path='path/to/plantvillage',
    batch_size=32
)

# 2. Create model
model = ImageClassifier(
    data,
    backbone='resnet50',
    pretrained_path='imagenet'
)

# 3. Train
model.fit(epochs=20, lr=0.001)

# 4. Save as .dlpk
model.save('plant_disease_model')
```

### Dataset Structure

```
plantvillage/
├── train/
│   ├── tomato_early_blight/
│   │   ├── image1.jpg
│   │   ├── image2.jpg
│   ├── tomato_healthy/
│   │   ├── image1.jpg
│   └── ...
└── valid/
    ├── tomato_early_blight/
    └── ...
```

---

## 🆓 Free Alternatives (No ArcGIS Required)

### Option A: Use PyTorch Model Directly

Modify the service to use PyTorch instead of ArcGIS:

```python
import torch
import torchvision.models as models

# Load pretrained ResNet50
model = models.resnet50(pretrained=True)

# Fine-tune on plant disease dataset
# Use in the service
```

### Option B: Use TensorFlow/Keras

```python
from tensorflow.keras.applications import ResNet50

model = ResNet50(weights='imagenet', classes=38)
# Fine-tune and use
```

---

## 📦 Model File Specifications

### What You Need

- **Format**: `.dlpk` or `.emd`
- **Size**: 80-200 MB (typical)
- **Architecture**: ResNet50, MobileNet, or similar
- **Input**: RGB images (224x224 or 256x256)
- **Output**: Disease class + confidence

### Supported Formats

1. `.dlpk` - Deep Learning Package (preferred)
2. `.emd` - Esri Model Definition
3. `.pth` - PyTorch (needs conversion)
4. `.h5` - Keras/TensorFlow (needs conversion)

---

## 🔍 Verification Checklist

After downloading:

```bash
# 1. Check file exists
ls -lh models/plant_leaf_disease_classification.dlpk

# 2. Check file size (should be > 50 MB)
du -h models/plant_leaf_disease_classification.dlpk

# 3. Check file type
file models/plant_leaf_disease_classification.dlpk

# 4. Try loading (if arcgis installed)
python -c "from arcgis.learn import ImageClassifier; m = ImageClassifier.from_model('models/plant_leaf_disease_classification.dlpk'); print('✅ Model loaded!')"
```

---

## 🚀 Quick Start After Download

### Option 1: Use Downloaded Model

```bash
# Place model in correct location
mv ~/Downloads/plant_disease_model.dlpk models/plant_leaf_disease_classification.dlpk

# Start service
docker-compose up -d

# Test
curl http://localhost:8000/health
```

### Option 2: Use Mock Model (Testing)

```bash
# Run the download helper
python download_model.py

# Choose option 3 (mock model)

# Start service
docker-compose up -d
```

---

## 📞 Getting Help

### Can't Find Model?

**Try these searches on Google**:

- "arcgis plant disease model download"
- "esri plant disease classification dlpk"
- "plant disease detection pretrained model"

### Need Custom Model?

**Contact**:

- Esri Support: support@esri.com
- ArcGIS Community: https://community.esri.com/
- GitHub Issues: https://github.com/Esri/arcgis-python-api/issues

### Alternative Approach

If you can't get the `.dlpk` model:

1. Use the mock model for testing
2. Train your own using PlantVillage dataset
3. Use PyTorch/TensorFlow models directly (modify service)

---

## 🎯 Recommended Path

### For Testing (Right Now)

```bash
# Use mock model
python download_model.py
# Choose option 3
```

### For Production (Later)

1. Create free ArcGIS account
2. Visit Living Atlas
3. Download actual model
4. Replace mock model

---

## 📚 Additional Resources

### Documentation

- **ArcGIS Learn**: https://developers.arcgis.com/python/guide/deep-learning/
- **Model Training**: https://developers.arcgis.com/python/guide/image-classification/

### Tutorials

- **YouTube**: "ArcGIS plant disease detection"
- **Esri Training**: https://www.esri.com/training/

### Datasets

- **PlantVillage**: https://www.kaggle.com/datasets/emmarex/plantdisease
- **Plant Pathology**: https://www.kaggle.com/c/plant-pathology-2020-fgvc7
- **iNaturalist**: https://www.inaturalist.org/

---

## ✅ Success Indicators

You're ready when:

- [ ] Model file exists in `models/` directory
- [ ] File size is reasonable (> 10 MB)
- [ ] File has `.dlpk` or `.emd` extension
- [ ] Service starts without errors
- [ ] Health check returns `model_loaded: true`

---

**Last Updated**: February 2026  
**Status**: Ready for Testing with Mock Model ✅
