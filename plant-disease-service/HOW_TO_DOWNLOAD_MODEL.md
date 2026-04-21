# 📥 How to Download the Actual .dlpk Model File

## 🎯 Overview

The Plant Disease Detection service requires a pretrained `.dlpk` (Deep Learning Package) model file. Here are several ways to obtain it.

---

## 🌐 Option 1: ArcGIS Living Atlas (Recommended)

### Step 1: Visit ArcGIS Living Atlas

Go to: https://livingatlas.arcgis.com/

### Step 2: Search for Plant Disease Model

- In the search bar, type: **"Plant Disease Classification"** or **"Plant Leaf Disease"**
- Filter by: **Deep Learning Models**

### Step 3: Download the Model

1. Click on the model card
2. Look for **"Download"** or **"Get Model"** button
3. You may need to sign in with an ArcGIS account (free account works)
4. Download the `.dlpk` file (typically 80-200 MB)

### Step 4: Place the Model

```bash
# Move the downloaded file to your project
mv ~/Downloads/plant_leaf_disease_classification.dlpk plant-disease-service/models/
```

---

## 🔬 Option 2: ArcGIS Hub

### Step 1: Visit ArcGIS Hub

Go to: https://hub.arcgis.com/

### Step 2: Search for Models

Search terms to try:

- "plant disease detection model"
- "crop disease classification"
- "leaf disease deep learning"

### Step 3: Download

- Browse available models
- Download the `.dlpk` file
- Place in `models/` directory

---

## 🎓 Option 3: Esri GitHub Repository

### Step 1: Visit Esri's GitHub

Go to: https://github.com/Esri

### Step 2: Search for Deep Learning Models

Look for repositories like:

- `arcgis-python-api`
- `deep-learning-frameworks`
- Sample models and notebooks

### Step 3: Check for Pretrained Models

- Look in the `models/` or `pretrained/` directories
- Download `.dlpk` or `.emd` files

---

## 🤖 Option 4: Direct Download Links

### Popular Plant Disease Models

#### 1. Plant Village Dataset Model

If available through ArcGIS, this model is trained on the PlantVillage dataset with 38 disease classes.

**Typical diseases covered**:

- Tomato: Early Blight, Late Blight, Leaf Mold, Septoria, etc.
- Potato: Early Blight, Late Blight
- Pepper: Bacterial Spot
- Apple: Scab, Black Rot, Cedar Rust
- Grape: Black Rot, Esca, Leaf Blight
- And more...

#### 2. Custom ArcGIS Models

Check these resources:

- **ArcGIS Learn Gallery**: https://learn.arcgis.com/
- **Esri Training**: https://www.esri.com/training/

---

## 🛠️ Option 5: Create Your Own (Advanced)

If you can't find a pretrained model, you can create one using ArcGIS:

### Requirements

- ArcGIS Pro or ArcGIS API for Python
- Training dataset (e.g., PlantVillage dataset)
- GPU recommended

### Steps

```python
from arcgis.learn import ImageClassifier
from arcgis.gis import GIS

# Connect to ArcGIS
gis = GIS("home")

# Prepare data
data = ImageClassifier.prepare_data(path='training_data')

# Train model
model = ImageClassifier(data, backbone='resnet50')
model.fit(epochs=10)

# Export as .dlpk
model.save('plant_disease_model')
```

---

## 📦 Alternative: Use Pre-converted Models

### From PyTorch/TensorFlow to .dlpk

If you have a PyTorch or TensorFlow model, you can convert it:

```python
from arcgis.learn import ImageClassifier

# Load your PyTorch model
model = ImageClassifier.from_model('path/to/pytorch_model.pth')

# Save as .dlpk
model.save('plant_disease_model')
```

---

## 🔍 Verification After Download

### Check the Model File

```bash
# Check file exists
ls -lh models/plant_leaf_disease_classification.dlpk

# Check file size (should be 80-200 MB typically)
du -h models/plant_leaf_disease_classification.dlpk
```

### Test the Model

```python
from arcgis.learn import ImageClassifier

# Try loading the model
model = ImageClassifier.from_model('models/plant_leaf_disease_classification.dlpk')
print("✅ Model loaded successfully!")
```

---

## 🆓 Free Alternatives (If ArcGIS Models Not Available)

### Option A: Use Hugging Face Models

Visit: https://huggingface.co/models

Search for:

- "plant disease"
- "crop disease"
- "leaf classification"

Download and convert to `.dlpk` format.

### Option B: Use TensorFlow Hub

Visit: https://tfhub.dev/

Search for plant disease models and convert.

### Option C: Use Pre-trained ResNet50

```python
import torch
import torchvision.models as models

# Download pretrained ResNet50
model = models.resnet50(pretrained=True)

# Fine-tune on plant disease dataset
# Then convert to .dlpk format
```

---

## 📝 Model Requirements

For the service to work, the model must:

✅ Be in `.dlpk` format  
✅ Be compatible with `arcgis.learn.ImageClassifier`  
✅ Accept RGB images as input  
✅ Output disease class name and confidence  
✅ Be trained on plant disease images

---

## 🔐 Account Requirements

### Free ArcGIS Account

To download from ArcGIS Living Atlas:

1. Go to: https://www.arcgis.com/
2. Click **"Sign Up"**
3. Create a free public account
4. Use this account to access Living Atlas

**Note**: Free accounts have access to most public models.

---

## 💾 Storage Requirements

Before downloading:

- **Disk Space**: Ensure 500 MB - 1 GB free space
- **Download Speed**: Model files are 80-200 MB
- **RAM**: 2-4 GB for model loading

---

## 🚨 Troubleshooting

### Issue: Can't Find Model on Living Atlas

**Solution**: Try these search terms:

- "plant disease"
- "crop classification"
- "leaf disease detection"
- "agricultural AI"

### Issue: Download Requires License

**Solution**:

- Check if model is public
- Try with free ArcGIS account
- Look for alternative models

### Issue: Model Format Not .dlpk

**Solution**:

- Check if it's `.emd` format (also works)
- Convert using ArcGIS API for Python
- Look for `.dlpk` version

### Issue: Model Too Large

**Solution**:

- Use compressed version if available
- Check for "lite" or "mobile" versions
- Ensure sufficient disk space

---

## 📞 Getting Help

### ArcGIS Community

- Forum: https://community.esri.com/
- Ask about plant disease models
- Search existing discussions

### Esri Support

- Email: support@esri.com
- Mention you need plant disease detection model

### GitHub Issues

- Check Esri's GitHub repositories
- Open an issue if model links are broken

---

## 🎯 Quick Start After Download

Once you have the model:

```bash
# 1. Place model in correct location
mv plant_leaf_disease_classification.dlpk plant-disease-service/models/

# 2. Verify it's there
ls plant-disease-service/models/

# 3. Start the service
cd plant-disease-service
docker-compose up -d

# 4. Test
curl http://localhost:8000/health
```

---

## 📚 Additional Resources

### Documentation

- **ArcGIS Learn**: https://developers.arcgis.com/python/guide/deep-learning/
- **Model Zoo**: https://github.com/Esri/arcgis-python-api/tree/master/samples

### Datasets for Training

- **PlantVillage**: https://www.kaggle.com/datasets/emmarex/plantdisease
- **Plant Pathology**: https://www.kaggle.com/c/plant-pathology-2020-fgvc7

### Tutorials

- **ArcGIS Notebooks**: https://learn.arcgis.com/en/gallery/
- **YouTube**: Search "ArcGIS plant disease detection"

---

## ✅ Checklist

Before proceeding:

- [ ] Downloaded `.dlpk` model file
- [ ] Verified file size (80-200 MB typical)
- [ ] Placed in `models/` directory
- [ ] Renamed to `plant_leaf_disease_classification.dlpk` (or updated config)
- [ ] Verified file permissions (readable)
- [ ] Tested model loads (optional)

---

## 🎉 Success!

Once you have the model file in place:

```bash
models/plant_leaf_disease_classification.dlpk
```

You're ready to run the service! Follow the [QUICK_START.md](QUICK_START.md) guide.

---

**Need Help?**

- Check the [README.md](README.md) for troubleshooting
- Review [models/README.md](models/README.md) for model requirements
- Open an issue if you're stuck

**Last Updated**: February 2026
