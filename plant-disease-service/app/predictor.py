"""
Prediction logic for disease detection
"""
import logging
from pathlib import Path
from typing import Dict, Tuple
import tempfile
import os

logger = logging.getLogger(__name__)


class DiseasePredictor:
    """Handles disease prediction from leaf images"""
    
    def __init__(self, model):
        """
        Initialize predictor with loaded model
        
        Args:
            model: Loaded ImageClassifier model
        """
        self.model = model
        logger.info("DiseasePredictor initialized")
    
    def predict(self, image_path: str) -> Tuple[str, float]:
        """
        Predict disease from image
        
        Args:
            image_path: Path to the image file
            
        Returns:
            Tuple of (disease_name, confidence_score)
            
        Raises:
            RuntimeError: If prediction fails
        """
        try:
            logger.info(f"Running prediction on: {image_path}")
            
            # Check if it's a fastai model
            if hasattr(self.model, 'predict'):
                # Fastai model
                try:
                    pred_class, pred_idx, probs = self.model.predict(image_path)
                    disease_name = str(pred_class)
                    confidence = float(probs[pred_idx])
                    logger.info(f"Fastai prediction: {disease_name} (confidence: {confidence:.4f})")
                    return disease_name, confidence
                except Exception as e:
                    logger.warning(f"Fastai prediction format unexpected: {e}")
                    # Try alternative format
                    prediction = self.model.predict(image_path)
                    if hasattr(prediction, 'predicted_class'):
                        disease_name = prediction.predicted_class
                        confidence = float(prediction.confidence) if hasattr(prediction, 'confidence') else 0.0
                    else:
                        disease_name = str(prediction)
                        confidence = 0.0
                    return disease_name, confidence
            
            # Mock model or other format
            prediction = self.model.predict(image_path)
            
            # Extract disease name and confidence
            if hasattr(prediction, 'predicted_class'):
                disease_name = prediction.predicted_class
                confidence = float(prediction.confidence) if hasattr(prediction, 'confidence') else 0.0
            elif isinstance(prediction, tuple) and len(prediction) >= 2:
                disease_name = str(prediction[0])
                confidence = float(prediction[1])
            elif isinstance(prediction, dict):
                disease_name = prediction.get('class', 'Unknown')
                confidence = float(prediction.get('confidence', 0.0))
            else:
                # Fallback: try to extract from string representation
                disease_name = str(prediction)
                confidence = 0.0
            
            logger.info(f"Prediction: {disease_name} (confidence: {confidence:.4f})")
            
            return disease_name, confidence
            
        except Exception as e:
            logger.error(f"Prediction failed: {e}")
            raise RuntimeError(f"Prediction error: {str(e)}") from e
    
    def predict_from_bytes(self, image_bytes: bytes, filename: str) -> Dict[str, any]:
        """
        Predict disease from image bytes
        
        Args:
            image_bytes: Image file bytes
            filename: Original filename
            
        Returns:
            Dictionary with disease and confidence
        """
        # Create temporary file to save image
        temp_dir = tempfile.gettempdir()
        temp_path = os.path.join(temp_dir, f"temp_{filename}")
        
        try:
            # Write bytes to temporary file
            with open(temp_path, 'wb') as f:
                f.write(image_bytes)
            
            # Run prediction
            disease, confidence = self.predict(temp_path)
            
            return {
                "disease": disease,
                "confidence": round(confidence, 4),
                "status": "success"
            }
            
        finally:
            # Clean up temporary file
            if os.path.exists(temp_path):
                try:
                    os.remove(temp_path)
                    logger.debug(f"Cleaned up temporary file: {temp_path}")
                except Exception as e:
                    logger.warning(f"Failed to remove temp file: {e}")
