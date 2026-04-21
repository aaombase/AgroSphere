# 🎓 Train NDVI Model on Google Colab

**Complete guide to train the NDVI-enhanced model on Google Colab and bring it back**

---

## 🎯 Why Colab?

✅ **Free GPU/TPU** - Faster training  
✅ **Pre-installed libraries** - No dependency issues  
✅ **Cloud storage** - Easy file transfer  
✅ **Reproducible** - Share with team  
✅ **No local setup** - Works anywhere

---

## 📋 Step-by-Step Process

### **Step 1: Upload Files to Colab** (5 minutes)

**Option A: Upload from Local**

1. Go to [Google Colab](https://colab.research.google.com/)
2. Create new notebook
3. Upload these files:
   - `price_model_ndvi.py`
   - `price_model_advanced.py`
   - `sentinel_bridge.py`
   - All data files from `data/` folder

**Option B: Mount Google Drive** (Recommended)

1. Upload your project folder to Google Drive
2. In Colab, mount Drive:

```python
from google.colab import drive
drive.mount('/content/drive')
```

---

### **Step 2: Install Dependencies** (2 minutes)

```python
# In Colab cell 1
!pip install pandas numpy scikit-learn xgboost joblib -q
print("✅ Dependencies installed")
```

---

### **Step 3: Upload Data Files** (Method 1: Direct Upload)

```python
# In Colab cell 2
from google.colab import files
import os

# Create directories
!mkdir -p data/price_forecasting
!mkdir -p data/ndvi_historical
!mkdir -p models

print("📁 Upload your data files:")
print("1. Price data CSVs → data/price_forecasting/")
print("2. NDVI data CSVs → data/ndvi_historical/")
print("3. Weather data → data/")

# Upload files
uploaded = files.upload()
```

---

### **Step 3: Upload Data Files** (Method 2: From Drive)

```python
# In Colab cell 2
from google.colab import drive
drive.mount('/content/drive')

# Copy data from Drive
!cp -r /content/drive/MyDrive/HackTheFuture/data ./
!cp -r /content/drive/MyDrive/HackTheFuture/ai_service/*.py ./

print("✅ Files copied from Google Drive")
```

---

### **Step 4: Train the Model** (10-15 minutes)

```python
# In Colab cell 3
# Copy your price_model_ndvi.py code here or import it

from price_model_ndvi import NDVIEnhancedPriceModel

print("=" * 70)
print("TRAINING NDVI-ENHANCED MODEL ON COLAB")
print("=" * 70)

# Create model instance
model = NDVIEnhancedPriceModel(data_dir='data', model_dir='models')

# Train model
model.train_model(n_vegetables=10)

# Save model
model.save_model()

print("\n✅ Model training complete!")
print("📦 Model saved to: models/price_model_ndvi.pkl")
```

---

### **Step 5: Download Trained Model** (2 minutes)

**Option A: Direct Download**

```python
# In Colab cell 4
from google.colab import files
import zipfile

# Zip all model files
!zip -r trained_models.zip models/

# Download
files.download('trained_models.zip')

print("✅ Download started! Check your browser downloads.")
```

**Option B: Save to Google Drive**

```python
# In Colab cell 4
!cp -r models /content/drive/MyDrive/HackTheFuture/

print("✅ Models saved to Google Drive!")
```

---

### **Step 6: Bring Model Back to Local** (2 minutes)

**After downloading `trained_models.zip`**:

```bash
# On your local machine
cd C:\Users\karan salvi\Downloads\HackTheFuture

# Extract the zip
unzip trained_models.zip

# Or manually extract to ai_service/models/
```

**Files you should have**:

- `models/price_model_ndvi.pkl`
- `models/ndvi_feature_columns.pkl`
- `models/ndvi_commodity_encoder.pkl`
- `models/ndvi_market_encoder.pkl`
- `models/ndvi_season_encoder.pkl`
- `models/ndvi_grouped_data.pkl`
- `models/ndvi_weather_cache.pkl`
- `models/ndvi_top_commodities.pkl`

---

## 📓 Complete Colab Notebook

Here's the complete notebook code:

```python
# ============================================================================
# CELL 1: Setup
# ============================================================================
!pip install pandas numpy scikit-learn xgboost joblib -q

from google.colab import drive, files
import os
import sys

print("✅ Libraries installed")

# ============================================================================
# CELL 2: Mount Drive (or upload files)
# ============================================================================
# Option A: Mount Google Drive
drive.mount('/content/drive')
!cp -r /content/drive/MyDrive/HackTheFuture/data ./
!cp -r /content/drive/MyDrive/HackTheFuture/ai_service/*.py ./

# Option B: Upload files manually
# uploaded = files.upload()

print("✅ Files ready")

# ============================================================================
# CELL 3: Verify Data
# ============================================================================
!ls -lh data/price_forecasting/ | head -10
!ls -lh data/ndvi_historical/
!ls -lh data/*.csv

print("\n✅ Data files verified")

# ============================================================================
# CELL 4: Train Model
# ============================================================================
# Import the model class
exec(open('price_model_ndvi.py').read())

# Create and train model
model = NDVIEnhancedPriceModel(data_dir='data', model_dir='models')
model.train_model(n_vegetables=10)
model.save_model()

print("\n✅ Training complete!")

# ============================================================================
# CELL 5: Test Predictions
# ============================================================================
# Test the trained model
predictions = model.predict_next_90_days('Pune', 'Onion')

print(f"\n📊 Test Prediction:")
print(f"First price: ₹{predictions[0]['predicted_price']}")
print(f"Last price: ₹{predictions[-1]['predicted_price']}")
print(f"Total predictions: {len(predictions)}")

# ============================================================================
# CELL 6: Download Models
# ============================================================================
# Zip all model files
!zip -r trained_models.zip models/

# Download to local
files.download('trained_models.zip')

# Also save to Drive (backup)
!cp -r models /content/drive/MyDrive/HackTheFuture/

print("✅ Models downloaded and backed up to Drive!")
```

---

## 🎬 Quick Start (Copy-Paste Ready)

### **Minimal Colab Notebook** (If you already have data in Drive):

```python
# CELL 1: Setup
!pip install pandas numpy scikit-learn xgboost joblib -q
from google.colab import drive, files
drive.mount('/content/drive')

# CELL 2: Copy files
!cp -r /content/drive/MyDrive/HackTheFuture/data ./
!cp /content/drive/MyDrive/HackTheFuture/ai_service/price_model_*.py ./
!cp /content/drive/MyDrive/HackTheFuture/ai_service/sentinel_bridge.py ./
!mkdir -p models

# CELL 3: Train
exec(open('price_model_ndvi.py').read())
model = NDVIEnhancedPriceModel()
model.train_model(n_vegetables=10)
model.save_model()

# CELL 4: Download
!zip -r trained_models.zip models/
files.download('trained_models.zip')
!cp -r models /content/drive/MyDrive/HackTheFuture/
```

---

## 📦 What to Upload to Colab

### **Required Files**:

1. **Code**:
   - `price_model_ndvi.py`
   - `price_model_advanced.py`
   - `sentinel_bridge.py` (for fallback NDVI values)

2. **Data**:
   - `data/price_forecasting/*.csv` (all year files)
   - `data/ndvi_historical/*.csv` (if you have NDVI data)
   - `data/nasa_power_weather_2005_2024.csv`
   - `data/CROP_CALENDAR_COMPLETE.csv`
   - `data/India Agriculture Crop Production.csv`

### **Optional** (Model will use fallback if missing):

- `data/ndvi_historical/2025_ndvi.csv`

---

## 🔄 Workflow Summary

```
Local Machine                    Google Colab                    Local Machine
─────────────                    ────────────                    ─────────────

1. Upload data    ──────────>    2. Train model    ──────────>   5. Extract models
   to Drive                         (10-15 min)                     to models/

                                 3. Save to Drive               6. Test locally
                                    or Download
                                                                 7. Deploy to API
                                 4. Download .zip
```

---

## ✅ Advantages of Colab Training

| Aspect           | Local          | Colab            |
| ---------------- | -------------- | ---------------- |
| **Speed**        | Depends on CPU | Free GPU/TPU ⚡  |
| **Dependencies** | Manual install | Pre-installed ✅ |
| **Storage**      | Limited        | 15GB free ✅     |
| **Sharing**      | Hard           | Easy link 🔗     |
| **Cost**         | Free           | Free ✅          |

---

## 🐛 Troubleshooting

### **Issue**: "No module named 'price_model_advanced'"

**Solution**: Upload `price_model_advanced.py` to Colab

---

### **Issue**: "FileNotFoundError: data/price_forecasting/"

**Solution**:

```python
# Check if files exist
!ls -la data/price_forecasting/
# Upload missing files
```

---

### **Issue**: "NDVI data not found"

**Solution**: Model will use fallback values automatically. This is OK for testing!

---

### **Issue**: "Memory error during training"

**Solution**:

```python
# Reduce data size
model.train_model(n_vegetables=5)  # Instead of 10
```

---

## 📊 Expected Output

```
======================================================================
NDVI-ENHANCED PRICE FORECASTING MODEL TRAINING
(Weather + Season + Production + NDVI Features)
======================================================================

Loading Maharashtra data from 11 files...
Total Maharashtra records: 45,234

Loading NDVI data...
⚠️  NDVI directory not found: data/ndvi_historical
⚠️  Will use fallback NDVI values

Total training samples: 38,456
Total features: 21
  - Existing features: 16
  - NDVI features: 5

Training NDVI-enhanced model...

======================================================================
MODEL PERFORMANCE
======================================================================
MAE:  225.34 ₹
RMSE: 287.12 ₹
R² Score: 0.8412

======================================================================
COMPARISON WITH BASELINES
======================================================================
Baseline Model (16 features):  R² = 0.8255
Advanced Model (16 features):  R² = 0.8366
NDVI-Enhanced (21 features):   R² = 0.8412

✅ IMPROVEMENT: R² improved by 0.55% over advanced model!

======================================================================
NDVI-ENHANCED MODEL SAVED
======================================================================
Model: models/price_model_ndvi.pkl
Features: 21 (16 existing + 5 NDVI)
```

---

## 🎯 Next Steps After Training

1. **Download** `trained_models.zip` from Colab
2. **Extract** to `ai_service/models/` on local machine
3. **Test** predictions locally:
   ```python
   from price_model_ndvi import predict_next_90_days_ndvi
   predictions = predict_next_90_days_ndvi('Pune', 'Onion')
   print(predictions[0])
   ```
4. **Deploy** to FastAPI
5. **Integrate** with UI

---

## 📝 Summary

**Yes, you can absolutely train on Colab!**

**Steps**:

1. Upload data to Google Drive (one-time)
2. Run Colab notebook (10-15 min)
3. Download trained models
4. Extract to local `models/` folder
5. Use in your API

**Benefits**: Faster, easier, no local setup needed!

---

**Ready to start?**

1. Upload your `data/` folder to Google Drive
2. Create new Colab notebook
3. Copy-paste the "Quick Start" code above
4. Run and download!
