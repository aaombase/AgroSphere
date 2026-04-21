# Models Directory

## Required Model File

Place the pretrained ArcGIS Plant Leaf Disease Classification model here:

```
plant_leaf_disease_classification.dlpk
```

## How to Obtain the Model

### Option 1: ArcGIS Living Atlas

1. Visit [ArcGIS Living Atlas](https://livingatlas.arcgis.com/)
2. Search for "Plant Leaf Disease Classification"
3. Download the `.dlpk` model file
4. Place it in this directory

### Option 2: ArcGIS Hub

1. Visit [ArcGIS Hub](https://hub.arcgis.com/)
2. Search for plant disease detection models
3. Download the pretrained model
4. Place it in this directory

### Option 3: Custom Model

If you have a custom trained model:

1. Ensure it's in `.dlpk` format
2. Ensure it's compatible with `arcgis.learn.ImageClassifier`
3. Place it in this directory
4. Update `MODEL_PATH` in `.env` if using a different filename

## Model Requirements

- **Format**: `.dlpk` (Deep Learning Package)
- **Framework**: ArcGIS compatible (PyTorch-based)
- **Architecture**: ResNet50 or compatible
- **Task**: Image Classification
- **Input**: RGB images (leaf photos)
- **Output**: Disease class name and confidence score

## Supported Diseases

The pretrained model typically supports detection of:

- Tomato Early Blight
- Tomato Late Blight
- Tomato Leaf Mold
- Tomato Septoria Leaf Spot
- Tomato Spider Mites
- Tomato Target Spot
- Tomato Yellow Leaf Curl Virus
- Tomato Mosaic Virus
- Tomato Healthy
- And many more plant diseases

(Exact classes depend on the specific model version)

## Model Size

Typical model size: 80-200 MB

Ensure you have sufficient disk space and memory:

- **Disk**: 500 MB free space
- **RAM**: 2-4 GB for model loading and inference

## Troubleshooting

### Model Not Found

```
FileNotFoundError: Model file not found
```

**Solution**: Ensure the `.dlpk` file is in this directory

### Invalid Model Format

```
ValueError: Invalid model file format
```

**Solution**: Ensure the file is a valid `.dlpk` file from ArcGIS

### Model Loading Timeout

```
TimeoutError: Model loading exceeded timeout
```

**Solution**: Increase `MODEL_LOAD_TIMEOUT` in `.env` or use a faster machine

---

**Note**: The model file is not included in the repository due to its large size. You must download it separately.
