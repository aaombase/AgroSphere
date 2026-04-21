"""
FastAPI application for Plant Disease Detection Service
"""
import logging
import time
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, File, UploadFile, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import (
    API_TITLE, API_VERSION, API_DESCRIPTION,
    MODEL_PATH, MODEL_LOAD_TIMEOUT,
    MAX_FILE_SIZE, ALLOWED_EXTENSIONS,
    LOG_LEVEL
)
from app.schemas import PredictionResponse, ErrorResponse, HealthResponse
from app.model_loader import model_loader
from app.predictor import DiseasePredictor

# Configure logging
logging.basicConfig(
    level=getattr(logging, LOG_LEVEL),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title=API_TITLE,
    version=API_VERSION,
    description=API_DESCRIPTION,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global predictor instance
predictor: Optional[DiseasePredictor] = None


@app.on_event("startup")
async def startup_event():
    """Load model on startup"""
    global predictor
    
    logger.info("=" * 60)
    logger.info("Starting Plant Disease Detection Service")
    logger.info("=" * 60)
    
    try:
        # Load model
        logger.info(f"Loading model from: {MODEL_PATH}")
        model = model_loader.load_model(MODEL_PATH, MODEL_LOAD_TIMEOUT)
        
        # Initialize predictor
        predictor = DiseasePredictor(model)
        
        logger.info("✅ Service started successfully")
        logger.info("=" * 60)
        
    except FileNotFoundError as e:
        logger.error(f"❌ Model file not found: {e}")
        logger.error("Please ensure the .dlpk model file is in the models/ directory")
        raise
    except Exception as e:
        logger.error(f"❌ Failed to start service: {e}")
        raise


@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    logger.info("Shutting down Plant Disease Detection Service")
    model_loader.unload_model()


@app.get("/", tags=["General"])
async def root():
    """Root endpoint with API information"""
    return {
        "service": API_TITLE,
        "version": API_VERSION,
        "status": "running",
        "model_loaded": model_loader.is_loaded(),
        "endpoints": {
            "predict": "/predict",
            "health": "/health",
            "docs": "/docs"
        }
    }


@app.get("/health", response_model=HealthResponse, tags=["General"])
async def health_check():
    """
    Health check endpoint
    
    Returns service status and model loading state
    """
    is_healthy = model_loader.is_loaded()
    
    return {
        "status": "healthy" if is_healthy else "unhealthy",
        "model_loaded": is_healthy,
        "version": API_VERSION
    }


def validate_file(file: UploadFile) -> None:
    """
    Validate uploaded file
    
    Args:
        file: Uploaded file
        
    Raises:
        HTTPException: If validation fails
    """
    # Check file extension
    file_ext = Path(file.filename).suffix.lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file format. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )
    
    # Check file size (if content_length is available)
    if hasattr(file, 'size') and file.size and file.size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File too large. Maximum size: {MAX_FILE_SIZE / (1024*1024):.1f}MB"
        )


@app.post(
    "/predict",
    response_model=PredictionResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Invalid file format"},
        413: {"model": ErrorResponse, "description": "File too large"},
        500: {"model": ErrorResponse, "description": "Prediction failed"}
    },
    tags=["Prediction"]
)
async def predict_disease(
    file: UploadFile = File(..., description="Leaf image file (JPG, JPEG, or PNG)")
):
    """
    Predict plant disease from leaf image
    
    Upload a leaf image to detect disease and get confidence score.
    
    - **file**: Image file (JPG, JPEG, or PNG format)
    
    Returns:
    - **disease**: Detected disease name
    - **confidence**: Confidence score (0-1)
    - **status**: Request status
    """
    start_time = time.time()
    
    try:
        # Check if model is loaded
        if predictor is None or not model_loader.is_loaded():
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Model not loaded. Service is starting up."
            )
        
        # Validate file
        validate_file(file)
        
        logger.info(f"Processing file: {file.filename}")
        
        # Read file bytes
        image_bytes = await file.read()
        
        # Check actual file size
        if len(image_bytes) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"File too large. Maximum size: {MAX_FILE_SIZE / (1024*1024):.1f}MB"
            )
        
        # Sanitize filename
        safe_filename = Path(file.filename).name
        
        # Run prediction
        result = predictor.predict_from_bytes(image_bytes, safe_filename)
        
        elapsed_time = time.time() - start_time
        logger.info(f"Prediction completed in {elapsed_time:.3f}s")
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction failed: {str(e)}"
        )


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler"""
    logger.error(f"Unhandled exception: {exc}")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "status": "error",
            "message": "Internal server error",
            "detail": str(exc)
        }
    )


if __name__ == "__main__":
    import uvicorn
    from app.config import HOST, PORT, WORKERS
    
    uvicorn.run(
        "app.main:app",
        host=HOST,
        port=PORT,
        workers=WORKERS,
        log_level=LOG_LEVEL.lower()
    )
