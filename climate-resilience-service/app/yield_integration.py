"""
yield_integration.py — Yield Engine Integration
===============================================
Integrates with existing yield-engine for predictions.
"""

import sys
import os
from pathlib import Path
from typing import Optional, Dict

# Add yield-engine to path
YIELD_ENGINE_PATH = Path(__file__).parent.parent.parent / "yield-engine"
if YIELD_ENGINE_PATH.exists():
    sys.path.insert(0, str(YIELD_ENGINE_PATH))

from app.schemas import YieldData, SensorData


class YieldEngineIntegration:
    """Integration with yield-engine services."""
    
    def __init__(self):
        """Initialize yield engine integration."""
        self.ml_available = False
        self.deterministic_available = False
        self._check_availability()
    
    def _check_availability(self):
        """Check which yield engines are available."""
        try:
            # Try ML service
            from ml_service.yield_service import YieldPredictor
            self.ml_available = True
            print("[YieldIntegration] ✓ ML yield engine available")
        except Exception as e:
            print(f"[YieldIntegration] ML engine not available: {e}")
        
        try:
            # Try deterministic service
            from services.yield_calculator import YieldCalculator
            self.deterministic_available = True
            print("[YieldIntegration] ✓ Deterministic yield engine available")
        except Exception as e:
            print(f"[YieldIntegration] Deterministic engine not available: {e}")
    
    def predict_yield(
        self,
        crop: str,
        region: str,
        season: str,
        sensor_data: SensorData,
        area_hectares: float = 1.0,
        use_ml: bool = True
    ) -> Optional[YieldData]:
        """
        Get yield prediction from yield engine.
        
        Args:
            crop: Crop name
            region: Region/district name
            season: Season name
            sensor_data: Current sensor readings
            area_hectares: Farm area
            use_ml: Use ML engine if available, else deterministic
            
        Returns:
            YieldData or None if unavailable
        """
        try:
            if use_ml and self.ml_available:
                return self._predict_ml(crop, region, season, sensor_data, area_hectares)
            elif self.deterministic_available:
                return self._predict_deterministic(crop, region, season, sensor_data)
            else:
                print("[YieldIntegration] No yield engine available")
                return None
        except Exception as e:
            print(f"[YieldIntegration] Error predicting yield: {e}")
            return None
    
    def _predict_ml(
        self,
        crop: str,
        region: str,
        season: str,
        sensor_data: SensorData,
        area_hectares: float
    ) -> YieldData:
        """Use ML-based yield engine."""
        from ml_service.yield_service import YieldPredictor
        
        predictor = YieldPredictor()
        
        # Prepare soil data
        soil_data = {}
        if sensor_data.N is not None:
            soil_data['N'] = sensor_data.N
        if sensor_data.P is not None:
            soil_data['P'] = sensor_data.P
        if sensor_data.K is not None:
            soil_data['K'] = sensor_data.K
        if sensor_data.ph is not None:
            soil_data['ph'] = sensor_data.ph
        if sensor_data.EC is not None:
            soil_data['EC'] = sensor_data.EC
        if sensor_data.OC is not None:
            soil_data['OC'] = sensor_data.OC
        
        result = predictor.predict_yield(
            crop=crop,
            district=region,
            season=season,
            area=area_hectares,
            temperature=sensor_data.temperature or 25.0,
            rainfall=500.0,  # Default - should come from historical data
            soil_data=soil_data if soil_data else None
        )
        
        return YieldData(
            base_yield=result['base_yield_per_hectare'],
            adjusted_yield=result['adjusted_yield_per_hectare'],
            confidence=result['confidence']
        )
    
    def _predict_deterministic(
        self,
        crop: str,
        region: str,
        season: str,
        sensor_data: SensorData
    ) -> YieldData:
        """Use deterministic yield engine."""
        from services.yield_calculator import YieldCalculator
        
        calculator = YieldCalculator()
        
        result = calculator.predict(
            region=region,
            crop=crop,
            mean_ndvi=None,  # Not available in this context
            soil_moisture=sensor_data.soil_moisture,
            temperature=sensor_data.temperature,
            humidity=sensor_data.humidity,
            N=sensor_data.N,
            P=sensor_data.P,
            K=sensor_data.K
        )
        
        return YieldData(
            base_yield=result.baseline_yield,
            adjusted_yield=result.expected_yield_tph,
            confidence=result.confidence_score * 100
        )
    
    def stress_test_yield(
        self,
        crop: str,
        region: str,
        season: str,
        baseline_temp: float,
        baseline_rainfall: float,
        temp_increase: float,
        rainfall_decrease_percent: float,
        sensor_data: Optional[SensorData] = None,
        area_hectares: float = 1.0
    ) -> Dict:
        """
        Run stress test: predict yield under climate stress.
        
        Returns:
            Dict with baseline_yield, stressed_yield, yield_loss_percent
        """
        if not self.ml_available:
            return {
                "baseline_yield": 0.0,
                "stressed_yield": 0.0,
                "yield_loss_percent": 0.0,
                "error": "ML engine required for stress testing"
            }
        
        try:
            from ml_service.yield_service import YieldPredictor
            predictor = YieldPredictor()
            
            # Prepare soil data
            soil_data = None
            if sensor_data:
                soil_data = {}
                for attr in ['N', 'P', 'K', 'ph', 'EC', 'OC']:
                    value = getattr(sensor_data, attr, None)
                    if value is not None:
                        soil_data[attr] = value
            
            # Baseline prediction
            baseline_result = predictor.predict_yield(
                crop=crop,
                district=region,
                season=season,
                area=area_hectares,
                temperature=baseline_temp,
                rainfall=baseline_rainfall,
                soil_data=soil_data
            )
            
            # Stressed prediction
            stressed_temp = baseline_temp + temp_increase
            stressed_rainfall = baseline_rainfall * (1 - rainfall_decrease_percent / 100)
            
            stressed_result = predictor.predict_yield(
                crop=crop,
                district=region,
                season=season,
                area=area_hectares,
                temperature=stressed_temp,
                rainfall=stressed_rainfall,
                soil_data=soil_data
            )
            
            baseline_yield = baseline_result['adjusted_yield_per_hectare']
            stressed_yield = stressed_result['adjusted_yield_per_hectare']
            
            yield_loss = 0.0
            if baseline_yield > 0:
                yield_loss = ((baseline_yield - stressed_yield) / baseline_yield) * 100
            
            return {
                "baseline_yield": baseline_yield,
                "stressed_yield": stressed_yield,
                "yield_loss_percent": yield_loss,
                "scenario": {
                    "baseline_temp": baseline_temp,
                    "stressed_temp": stressed_temp,
                    "baseline_rainfall": baseline_rainfall,
                    "stressed_rainfall": stressed_rainfall,
                    "temp_increase": temp_increase,
                    "rainfall_decrease": rainfall_decrease_percent
                }
            }
            
        except Exception as e:
            print(f"[YieldIntegration] Stress test error: {e}")
            return {
                "baseline_yield": 0.0,
                "stressed_yield": 0.0,
                "yield_loss_percent": 0.0,
                "error": str(e)
            }
