"""
Mock model for testing without actual .dlpk file
This simulates the ArcGIS ImageClassifier behavior
"""
import random
from pathlib import Path


class MockPrediction:
    """Mock prediction result"""
    def __init__(self, disease, confidence):
        self.predicted_class = disease
        self.confidence = confidence


class MockImageClassifier:
    """Mock ImageClassifier that simulates ArcGIS model behavior"""
    
    # Sample disease classes
    DISEASES = [
        "Tomato Early Blight",
        "Tomato Late Blight",
        "Tomato Leaf Mold",
        "Tomato Septoria Leaf Spot",
        "Tomato Spider Mites",
        "Tomato Target Spot",
        "Tomato Yellow Leaf Curl Virus",
        "Tomato Mosaic Virus",
        "Tomato Healthy",
        "Potato Early Blight",
        "Potato Late Blight",
        "Potato Healthy",
        "Pepper Bell Bacterial Spot",
        "Pepper Bell Healthy",
        "Apple Scab",
        "Apple Black Rot",
        "Apple Cedar Rust",
        "Apple Healthy",
        "Grape Black Rot",
        "Grape Esca",
        "Grape Leaf Blight",
        "Grape Healthy",
    ]
    
    def __init__(self):
        print("🧪 [MOCK] Initialized mock ImageClassifier")
    
    @classmethod
    def from_model(cls, model_path):
        """Simulate loading from .dlpk file"""
        print(f"🧪 [MOCK] Loading model from: {model_path}")
        
        # Check if file exists (even though it's mock)
        if not Path(model_path).exists():
            # For testing, we'll create a dummy file
            Path(model_path).parent.mkdir(parents=True, exist_ok=True)
            Path(model_path).touch()
            print(f"🧪 [MOCK] Created dummy model file for testing")
        
        print(f"🧪 [MOCK] Model loaded successfully (mock mode)")
        return cls()
    
    def predict(self, image_path):
        """Simulate prediction"""
        print(f"🧪 [MOCK] Running prediction on: {image_path}")
        
        # Simulate prediction with random disease and confidence
        disease = random.choice(self.DISEASES)
        confidence = random.uniform(0.75, 0.99)
        
        print(f"🧪 [MOCK] Predicted: {disease} (confidence: {confidence:.4f})")
        
        return MockPrediction(disease, confidence)
