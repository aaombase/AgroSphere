"""
Configuration settings for Plant Disease Detection Service
"""
import os
from pathlib import Path

# Base directory
BASE_DIR = Path(__file__).resolve().parent.parent

# Model configuration
MODEL_PATH = os.getenv("MODEL_PATH", str(BASE_DIR / "models" / "PlantLeafDiseaseClassification.dlpk"))
MODEL_LOAD_TIMEOUT = int(os.getenv("MODEL_LOAD_TIMEOUT", "300"))  # seconds

# API configuration
API_TITLE = "Plant Disease Detection API"
API_VERSION = "1.0.0"
API_DESCRIPTION = """
Production-ready microservice for plant disease detection using pretrained ArcGIS ResNet50 model.

## Features
* Upload leaf images for disease detection
* Get disease name and confidence score
* Fast inference with pretrained model
* Health check endpoint
"""

# File upload configuration
MAX_FILE_SIZE = int(os.getenv("MAX_FILE_SIZE", str(10 * 1024 * 1024)))  # 10MB default
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png"}

# Server configuration
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", "8000"))
WORKERS = int(os.getenv("WORKERS", "1"))

# Logging configuration
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
