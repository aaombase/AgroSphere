"""
Pydantic schemas for request/response validation
"""
from pydantic import BaseModel, Field
from typing import Optional


class PredictionResponse(BaseModel):
    """Response schema for disease prediction"""
    disease: str = Field(..., description="Detected disease name")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Confidence score (0-1)")
    status: str = Field(default="success", description="Request status")
    
    class Config:
        schema_extra = {
            "example": {
                "disease": "Tomato Early Blight",
                "confidence": 0.97,
                "status": "success"
            }
        }


class ErrorResponse(BaseModel):
    """Response schema for errors"""
    status: str = Field(default="error", description="Request status")
    message: str = Field(..., description="Error message")
    detail: Optional[str] = Field(None, description="Detailed error information")
    
    class Config:
        schema_extra = {
            "example": {
                "status": "error",
                "message": "Invalid file format",
                "detail": "Only JPG, JPEG, and PNG files are allowed"
            }
        }


class HealthResponse(BaseModel):
    """Response schema for health check"""
    status: str = Field(..., description="Service status")
    model_loaded: bool = Field(..., description="Whether model is loaded")
    version: str = Field(..., description="API version")
    
    class Config:
        schema_extra = {
            "example": {
                "status": "healthy",
                "model_loaded": True,
                "version": "1.0.0"
            }
        }
