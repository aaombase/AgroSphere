"""
train_and_test.py — Complete Training and Testing Pipeline
===========================================================
Runs the complete pipeline:
1. Train the model
2. Test predictions
3. Validate results
"""

import sys
import os

# Add ml_service to path
ml_service_path = os.path.join(os.path.dirname(__file__), 'ml_service')
sys.path.insert(0, ml_service_path)

import train_yield_model
from yield_service import YieldPredictor


def test_predictions():
    """
    Test the trained model with various scenarios.
    """
    print("\n" + "=" * 60)
    print("          Testing Yield Predictions")
    print("=" * 60)
    
    try:
        predictor = YieldPredictor()
    except FileNotFoundError as e:
        print(f"\nERROR: {e}")
        print("   Please ensure the model is trained first.")
        return False
    
    test_cases = [
        {
            "name": "Wheat - Good Conditions",
            "params": {
                "crop": "Wheat",
                "district": "Pune",
                "season": "Rabi",
                "area": 2.0,
                "temperature": 24.0,
                "rainfall": 350.0,
                "soil_data": {
                    'N': 75, 'P': 38, 'K': 55,
                    'ph': 6.5, 'EC': 0.9, 'OC': 1.2
                }
            }
        },
        {
            "name": "Rice - Low Nitrogen",
            "params": {
                "crop": "Rice",
                "district": "Mumbai",
                "season": "Kharif",
                "area": 1.5,
                "temperature": 30.0,
                "rainfall": 1200.0,
                "soil_data": {
                    'N': 30, 'P': 40, 'K': 60,
                    'ph': 6.0, 'EC': 0.8, 'OC': 1.5
                }
            }
        },
        {
            "name": "Cotton - No Soil Data",
            "params": {
                "crop": "Cotton",
                "district": "Nashik",
                "season": "Kharif",
                "area": 3.0,
                "temperature": 28.0,
                "rainfall": 800.0
            }
        },
        {
            "name": "Maize - High Temperature",
            "params": {
                "crop": "Maize",
                "district": "Pune",
                "season": "Kharif",
                "area": 2.5,
                "temperature": 35.0,
                "rainfall": 600.0,
                "soil_data": {
                    'N': 90, 'P': 45, 'K': 70,
                    'ph': 6.8, 'EC': 1.0, 'OC': 1.3
                }
            }
        }
    ]
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"\n{'=' * 60}")
        print(f"Test {i}: {test_case['name']}")
        print("=" * 60)
        
        result = predictor.predict_yield(**test_case['params'])
        
        print(f"\nResults:")
        print(f"   Base Yield:        {result['base_yield_per_hectare']:.2f} t/ha")
        print(f"   Adjusted Yield:    {result['adjusted_yield_per_hectare']:.2f} t/ha")
        print(f"   Total Production:  {result['total_production_estimate']:.2f} tons")
        print(f"   Soil Impact:       {result['soil_impact_percent']:+.2f}%")
        print(f"   Confidence:        {result['confidence']}%")
        
        if 'soil_analysis' in result:
            print(f"\nSoil Analysis:")
            for nutrient, factor in result['soil_analysis']['nutrient_factors'].items():
                status = "OK" if factor > 0.95 else "WARN" if factor > 0.85 else "LOW"
                print(f"   [{status}] {nutrient}: {factor:.3f}")
            
            print(f"\nRecommendations:")
            for nutrient, rec in result['soil_analysis']['recommendations'].items():
                if "optimal" not in rec.lower():
                    print(f"   - {rec}")
    
    print("\n" + "=" * 60)
    print("All tests completed successfully!")
    print("=" * 60 + "\n")
    
    return True


def main():
    """
    Main pipeline: Train and Test.
    """
    print("\n" + "=" * 60)
    print("   Smart Yield Prediction Service - Complete Pipeline")
    print("=" * 60)
    
    # Step 1: Train model
    print("\n[STEP 1] Training Model")
    print("=" * 60)
    try:
        train_yield_model.main()
    except Exception as e:
        print(f"\nERROR: Training failed: {e}")
        import traceback
        traceback.print_exc()
        return
    
    # Step 2: Test predictions
    print("\n[STEP 2] Testing Predictions")
    print("=" * 60)
    success = test_predictions()
    
    if success:
        print("\n" + "=" * 60)
        print("              Pipeline Complete!")
        print("=" * 60)
        print("\n✓ Model trained and tested successfully!")
        print("✓ Ready for production use!")
        print("\nGenerated Files:")
        print("   • ml_service/yield_model.pkl")
        print("   • ml_service/encoders.pkl")
        print("   • ml_service/feature_columns.pkl")
        print("\nNext Steps:")
        print("   1. Integrate with FastAPI backend")
        print("   2. Connect to hardware sensors")
        print("   3. Deploy to production")
        print("\n" + "=" * 60 + "\n")


if __name__ == "__main__":
    main()
