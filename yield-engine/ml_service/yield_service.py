"""
yield_service.py — Smart Yield Prediction Service
==================================================
Production-ready yield prediction service with:
- XGBoost model trained on production + weather data
- Soil-based adjustment for hardware integration
- FastAPI endpoint ready
"""

import pickle
import os
from typing import Dict, Optional
import numpy as np

from ml_service.feature_engineering import prepare_input_features, load_encoders
from ml_service.soil_adjustment import adjust_yield_based_on_soil, get_soil_recommendations
from ml_service.data_loader import load_soil_data

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "ml_service")


class YieldPredictor:
    """
    Production-ready yield prediction service.
    """
    
    def __init__(self):
        """Initialize the predictor by loading model and encoders."""
        self.model = None
        self.encoders = None
        self.feature_columns = None
        self.soil_ranges = None
        self._load_model()
        self._load_encoders()
        self._load_soil_ranges()
    
    def _load_model(self):
        """Load trained XGBoost model."""
        model_path = os.path.join(MODELS_DIR, "yield_model.pkl")
        
        if not os.path.exists(model_path):
            raise FileNotFoundError(
                f"Model file not found: {model_path}\n"
                "Please run train_yield_model.py first to train the model."
            )
        
        with open(model_path, 'rb') as f:
            self.model = pickle.load(f)
        
        print("[PREDICTOR] ✓ Model loaded successfully")
    
    def _load_encoders(self):
        """Load label encoders and feature columns."""
        try:
            self.encoders, self.feature_columns = load_encoders()
            print("[PREDICTOR] ✓ Encoders loaded successfully")
        except Exception as e:
            raise FileNotFoundError(
                f"Encoders not found: {e}\n"
                "Please run train_yield_model.py first to train the model."
            )
    
    def _load_soil_ranges(self):
        """Load soil optimal ranges."""
        try:
            self.soil_ranges = load_soil_data()
            print("[PREDICTOR] ✓ Soil ranges loaded successfully")
        except Exception as e:
            print(f"[PREDICTOR] ⚠️ Could not load soil ranges: {e}")
            print("[PREDICTOR]   Using default ranges")
            self.soil_ranges = None
    
    def predict_yield(
        self,
        crop: str,
        district: str,
        season: str,
        state: str = "Maharashtra",
        area: float = 1.0,
        temperature: float = 25.0,
        rainfall: float = 500.0,
        soil_data: Optional[Dict[str, float]] = None
    ) -> Dict:
        """
        Predict yield for given conditions.
        
        Args:
            crop: Crop name (e.g., "Wheat", "Rice")
            district: District name (e.g., "Pune", "Mumbai")
            season: Season name (e.g., "Kharif", "Rabi")
            state: State name (default: "Maharashtra")
            area: Area in hectares (default: 1.0)
            temperature: Mean temperature in °C (default: 25.0)
            rainfall: Total rainfall in mm (default: 500.0)
            soil_data: Optional soil measurements {N, P, K, ph, EC, OC}
            
        Returns:
            Dictionary with prediction results
        """
        # Normalize inputs
        crop = crop.strip().title()
        district = district.strip().title()
        season = season.strip().title()
        state = state.strip().title()
        
        # Prepare features
        X = prepare_input_features(
            crop=crop,
            district=district,
            season=season,
            state=state,
            area=area,
            temperature=temperature,
            rainfall=rainfall,
            encoders=self.encoders,
            feature_columns=self.feature_columns
        )
        
        # Base prediction
        base_yield_per_hectare = float(self.model.predict(X)[0])
        base_yield_per_hectare = max(0.0, base_yield_per_hectare)  # Ensure non-negative
        
        # Soil adjustment (if soil data provided)
        if soil_data:
            adjusted_yield_per_hectare, soil_impact_percent, nutrient_factors = adjust_yield_based_on_soil(
                predicted_yield=base_yield_per_hectare,
                soil_data=soil_data,
                crop=crop,
                soil_ranges=self.soil_ranges
            )
            
            # Get soil recommendations
            soil_recommendations = get_soil_recommendations(
                soil_data=soil_data,
                crop=crop,
                soil_ranges=self.soil_ranges
            )
        else:
            adjusted_yield_per_hectare = base_yield_per_hectare
            soil_impact_percent = 0.0
            nutrient_factors = {}
            soil_recommendations = {}
        
        # Calculate total production
        total_production_estimate = adjusted_yield_per_hectare * area
        
        # Calculate confidence score
        confidence = self._calculate_confidence(
            crop=crop,
            district=district,
            soil_data=soil_data,
            nutrient_factors=nutrient_factors
        )
        
        # Build response
        result = {
            "base_yield_per_hectare": round(base_yield_per_hectare, 2),
            "adjusted_yield_per_hectare": round(adjusted_yield_per_hectare, 2),
            "total_production_estimate": round(total_production_estimate, 2),
            "soil_impact_percent": round(soil_impact_percent, 2),
            "confidence": confidence,
            "area_hectares": area,
            "inputs": {
                "crop": crop,
                "district": district,
                "season": season,
                "state": state,
                "temperature": temperature,
                "rainfall": rainfall
            }
        }
        
        # Add soil details if provided
        if soil_data:
            result["soil_analysis"] = {
                "nutrient_factors": {k: round(v, 3) for k, v in nutrient_factors.items()},
                "recommendations": soil_recommendations
            }
        
        return result
    
    def _calculate_confidence(
        self,
        crop: str,
        district: str,
        soil_data: Optional[Dict[str, float]],
        nutrient_factors: Dict[str, float]
    ) -> int:
        """
        Calculate confidence score (0-100).
        
        Args:
            crop: Crop name
            district: District name
            soil_data: Soil measurements
            nutrient_factors: Nutrient adjustment factors
            
        Returns:
            Confidence score (0-100)
        """
        confidence = 70  # Base confidence
        
        # Check if crop is in encoders (known crop)
        if 'Crop' in self.encoders and crop in self.encoders['Crop'].classes_:
            confidence += 10
        
        # Check if district is in encoders (known district)
        if 'District' in self.encoders and district in self.encoders['District'].classes_:
            confidence += 10
        
        # Soil data provided
        if soil_data:
            confidence += 5
            
            # Good soil conditions boost confidence
            if nutrient_factors:
                avg_factor = np.mean(list(nutrient_factors.values()))
                if avg_factor > 0.95:
                    confidence += 5
        
        return min(100, confidence)


def predict_yield(
    crop: str,
    district: str,
    season: str,
    state: str = "Maharashtra",
    area: float = 1.0,
    temperature: float = 25.0,
    rainfall: float = 500.0,
    soil_data: Optional[Dict[str, float]] = None
) -> Dict:
    """
    Convenience function for yield prediction.
    Creates a new predictor instance and makes prediction.
    
    Args:
        crop: Crop name
        district: District name
        season: Season name
        state: State name
        area: Area in hectares
        temperature: Mean temperature
        rainfall: Total rainfall
        soil_data: Optional soil measurements
        
    Returns:
        Prediction results dictionary
    """
    predictor = YieldPredictor()
    return predictor.predict_yield(
        crop=crop,
        district=district,
        season=season,
        state=state,
        area=area,
        temperature=temperature,
        rainfall=rainfall,
        soil_data=soil_data
    )


if __name__ == "__main__":
    # Test yield prediction service
    print("\n" + "╔" + "=" * 58 + "╗")
    print("║       Smart Yield Prediction Service - Test              ║")
    print("╚" + "=" * 58 + "╝")
    
    # Initialize predictor
    predictor = YieldPredictor()
    
    # Test 1: Wheat with good soil
    print("\nTest 1: Wheat - Good Soil Conditions")
    print("=" * 60)
    result1 = predictor.predict_yield(
        crop="Wheat",
        district="Pune",
        season="Rabi",
        state="Maharashtra",
        area=2.0,
        temperature=24.0,
        rainfall=350.0,
        soil_data={
            'N': 75,
            'P': 38,
            'K': 55,
            'ph': 6.5,
            'EC': 0.9,
            'OC': 1.2
        }
    )
    
    print(f"\nBase Yield:     {result1['base_yield_per_hectare']:.2f} t/ha")
    print(f"Adjusted Yield: {result1['adjusted_yield_per_hectare']:.2f} t/ha")
    print(f"Total Production: {result1['total_production_estimate']:.2f} tons")
    print(f"Soil Impact:    {result1['soil_impact_percent']:+.2f}%")
    print(f"Confidence:     {result1['confidence']}%")
    
    if 'soil_analysis' in result1:
        print("\nSoil Analysis:")
        for nutrient, factor in result1['soil_analysis']['nutrient_factors'].items():
            print(f"  {nutrient}: {factor:.3f}")
    
    # Test 2: Rice with low nitrogen
    print("\n\nTest 2: Rice - Low Nitrogen")
    print("=" * 60)
    result2 = predictor.predict_yield(
        crop="Rice",
        district="Mumbai",
        season="Kharif",
        state="Maharashtra",
        area=1.5,
        temperature=30.0,
        rainfall=1200.0,
        soil_data={
            'N': 30,  # Low
            'P': 40,
            'K': 60,
            'ph': 6.0,
            'EC': 0.8,
            'OC': 1.5
        }
    )
    
    print(f"\nBase Yield:     {result2['base_yield_per_hectare']:.2f} t/ha")
    print(f"Adjusted Yield: {result2['adjusted_yield_per_hectare']:.2f} t/ha")
    print(f"Total Production: {result2['total_production_estimate']:.2f} tons")
    print(f"Soil Impact:    {result2['soil_impact_percent']:+.2f}%")
    print(f"Confidence:     {result2['confidence']}%")
    
    if 'soil_analysis' in result2:
        print("\nSoil Recommendations:")
        for nutrient, rec in result2['soil_analysis']['recommendations'].items():
            print(f"  {nutrient}: {rec}")
    
    # Test 3: No soil data
    print("\n\nTest 3: Cotton - No Soil Data")
    print("=" * 60)
    result3 = predictor.predict_yield(
        crop="Cotton",
        district="Nashik",
        season="Kharif",
        state="Maharashtra",
        area=3.0,
        temperature=28.0,
        rainfall=800.0
    )
    
    print(f"\nBase Yield:     {result3['base_yield_per_hectare']:.2f} t/ha")
    print(f"Adjusted Yield: {result3['adjusted_yield_per_hectare']:.2f} t/ha")
    print(f"Total Production: {result3['total_production_estimate']:.2f} tons")
    print(f"Soil Impact:    {result3['soil_impact_percent']:+.2f}%")
    print(f"Confidence:     {result3['confidence']}%")
    
    print("\n" + "=" * 60)
    print("✓ All tests completed successfully!")
    print("=" * 60 + "\n")
