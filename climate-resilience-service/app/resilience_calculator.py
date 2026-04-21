"""
resilience_calculator.py — Climate Resilience Score Engine
==========================================================
Calculates climate resilience score using IPCC framework:
  Resilience = Adaptive Capacity / (Exposure × Sensitivity)

Implemented as weighted scoring system:
  - Soil Buffer (40%): Soil health stability
  - Climate Exposure (30%): Temperature/weather extremes  
  - Adaptive Capacity (30%): Farmer actions & yield gap
"""

import numpy as np
from typing import Dict, List, Optional, Tuple

from app.config import (
    RESILIENCE_WEIGHTS,
    SOIL_MOISTURE_STABLE_MIN, SOIL_MOISTURE_STABLE_MAX, SOIL_MOISTURE_CRITICAL,
    SOIL_NPK_OPTIMAL, SOIL_PH_OPTIMAL, SOIL_EC_OPTIMAL, SOIL_OC_OPTIMAL,
    TEMP_EXTREME_HIGH, TEMP_EXTREME_LOW, TEMP_CRITICAL_HIGH, TEMP_CRITICAL_LOW,
    HUMIDITY_EXTREME_LOW, HUMIDITY_EXTREME_HIGH,
    YIELD_GAP_THRESHOLD, YIELD_GAP_CRITICAL,
    IRRIGATION_DETECTED_THRESHOLD,
    STABILITY_WINDOW_SIZE,
    RISK_CATEGORIES,
)
from app.schemas import SensorData, HistoricalData, YieldData, ComponentScore


class ResilienceCalculator:
    """
    Climate Resilience Score Calculator.
    
    Uses hybrid approach:
    - Deterministic formulas for component scores
    - Statistical analysis for stability metrics
    - Yield model integration for adaptive capacity
    """
    
    def __init__(self):
        """Initialize calculator."""
        self.weights = RESILIENCE_WEIGHTS
    
    # ── Component 1: Soil Buffer (40%) ─────────────────────────────────
    
    def calculate_soil_buffer(
        self,
        sensor_data: SensorData,
        historical_data: Optional[HistoricalData] = None
    ) -> ComponentScore:
        """
        Calculate soil buffer score (0-100).
        
        Factors:
        - Current soil moisture level
        - Soil moisture stability (std dev)
        - Nutrient balance (NPK)
        - Soil health indicators (pH, EC, OC)
        """
        scores = []
        details = {}
        
        # 1. Soil Moisture Level (30 points)
        if sensor_data.soil_moisture is not None:
            moisture = sensor_data.soil_moisture
            if moisture >= SOIL_MOISTURE_STABLE_MIN and moisture <= SOIL_MOISTURE_STABLE_MAX:
                moisture_score = 30.0
                moisture_status = "Optimal"
            elif moisture >= SOIL_MOISTURE_CRITICAL:
                # Linear scale between critical and optimal
                moisture_score = 15.0 + 15.0 * (
                    (moisture - SOIL_MOISTURE_CRITICAL) / 
                    (SOIL_MOISTURE_STABLE_MIN - SOIL_MOISTURE_CRITICAL)
                )
                moisture_status = "Moderate"
            else:
                moisture_score = 15.0 * (moisture / SOIL_MOISTURE_CRITICAL)
                moisture_status = "Critical"
            
            scores.append(moisture_score)
            details["moisture_level"] = {
                "value": moisture,
                "score": round(moisture_score, 2),
                "status": moisture_status
            }
        
        # 2. Soil Moisture Stability (25 points)
        if historical_data and historical_data.soil_moisture_readings:
            readings = historical_data.soil_moisture_readings[-STABILITY_WINDOW_SIZE:]
            if len(readings) >= 10:
                std_dev = np.std(readings)
                # Lower std dev = more stable = higher score
                if std_dev < 5.0:
                    stability_score = 25.0
                    stability_status = "Highly Stable"
                elif std_dev < 10.0:
                    stability_score = 20.0
                    stability_status = "Stable"
                elif std_dev < 15.0:
                    stability_score = 15.0
                    stability_status = "Moderate"
                else:
                    stability_score = 10.0
                    stability_status = "Unstable"
                
                scores.append(stability_score)
                details["moisture_stability"] = {
                    "std_dev": round(std_dev, 2),
                    "score": round(stability_score, 2),
                    "status": stability_status,
                    "readings_count": len(readings)
                }
        
        # 3. Nutrient Balance (25 points)
        nutrient_scores = []
        nutrient_details = {}
        
        for nutrient in ["N", "P", "K"]:
            value = getattr(sensor_data, nutrient, None)
            if value is not None:
                optimal_min, optimal_max = SOIL_NPK_OPTIMAL[nutrient]
                if optimal_min <= value <= optimal_max:
                    n_score = 1.0
                    n_status = "Optimal"
                elif value < optimal_min:
                    n_score = value / optimal_min
                    n_status = "Low"
                else:
                    n_score = max(0.5, 1.0 - (value - optimal_max) / optimal_max)
                    n_status = "High"
                
                nutrient_scores.append(n_score)
                nutrient_details[nutrient] = {
                    "value": value,
                    "optimal_range": f"{optimal_min}-{optimal_max}",
                    "status": n_status
                }
        
        if nutrient_scores:
            avg_nutrient_score = np.mean(nutrient_scores) * 25.0
            scores.append(avg_nutrient_score)
            details["nutrient_balance"] = {
                "score": round(avg_nutrient_score, 2),
                "nutrients": nutrient_details
            }
        
        # 4. Soil Health Indicators (20 points)
        health_scores = []
        health_details = {}
        
        # pH
        if sensor_data.ph is not None:
            ph_min, ph_max = SOIL_PH_OPTIMAL
            if ph_min <= sensor_data.ph <= ph_max:
                ph_score = 1.0
                ph_status = "Optimal"
            else:
                ph_score = max(0.3, 1.0 - abs(sensor_data.ph - 6.75) / 3.0)
                ph_status = "Suboptimal"
            
            health_scores.append(ph_score)
            health_details["pH"] = {
                "value": sensor_data.ph,
                "optimal_range": f"{ph_min}-{ph_max}",
                "status": ph_status
            }
        
        # EC
        if sensor_data.EC is not None:
            ec_min, ec_max = SOIL_EC_OPTIMAL
            if ec_min <= sensor_data.EC <= ec_max:
                ec_score = 1.0
                ec_status = "Optimal"
            else:
                ec_score = max(0.3, 1.0 - abs(sensor_data.EC - 1.0) / 2.0)
                ec_status = "Suboptimal"
            
            health_scores.append(ec_score)
            health_details["EC"] = {
                "value": sensor_data.EC,
                "optimal_range": f"{ec_min}-{ec_max}",
                "status": ec_status
            }
        
        # OC
        if sensor_data.OC is not None:
            oc_min, oc_max = SOIL_OC_OPTIMAL
            if oc_min <= sensor_data.OC <= oc_max:
                oc_score = 1.0
                oc_status = "Optimal"
            else:
                oc_score = max(0.3, sensor_data.OC / oc_max if sensor_data.OC < oc_max else 0.5)
                oc_status = "Suboptimal"
            
            health_scores.append(oc_score)
            health_details["OC"] = {
                "value": sensor_data.OC,
                "optimal_range": f"{oc_min}-{oc_max}",
                "status": oc_status
            }
        
        if health_scores:
            avg_health_score = np.mean(health_scores) * 20.0
            scores.append(avg_health_score)
            details["soil_health"] = {
                "score": round(avg_health_score, 2),
                "indicators": health_details
            }
        
        # Calculate total soil buffer score
        total_score = sum(scores) if scores else 50.0  # Default moderate if no data
        total_score = min(100.0, total_score)
        
        # Determine status
        if total_score >= 75:
            status = "Good"
        elif total_score >= 50:
            status = "Moderate"
        else:
            status = "Critical"
        
        return ComponentScore(
            score=round(total_score, 2),
            weight=self.weights["soil_buffer"],
            weighted_score=round(total_score * self.weights["soil_buffer"] / 100, 2),
            status=status,
            details=details
        )
    
    # ── Component 2: Climate Exposure (30%) ────────────────────────────
    
    def calculate_climate_exposure(
        self,
        sensor_data: SensorData,
        historical_data: Optional[HistoricalData] = None,
        weather_forecast: Optional[Dict] = None
    ) -> ComponentScore:
        """
        Calculate climate exposure score (0-100).
        Lower exposure = higher score.
        
        Factors:
        - Temperature extremes frequency
        - Temperature volatility
        - Humidity extremes
        - Future weather risks
        """
        scores = []
        details = {}
        
        # 1. Current Temperature Stress (30 points)
        if sensor_data.temperature is not None:
            temp = sensor_data.temperature
            if TEMP_EXTREME_LOW < temp < TEMP_EXTREME_HIGH:
                temp_score = 30.0
                temp_status = "Optimal"
            elif TEMP_CRITICAL_LOW < temp <= TEMP_EXTREME_LOW or TEMP_EXTREME_HIGH <= temp < TEMP_CRITICAL_HIGH:
                temp_score = 20.0
                temp_status = "Moderate Stress"
            else:
                temp_score = 10.0
                temp_status = "Extreme Stress"
            
            scores.append(temp_score)
            details["temperature_stress"] = {
                "current": temp,
                "score": round(temp_score, 2),
                "status": temp_status
            }
        
        # 2. Temperature Volatility (25 points)
        if historical_data and historical_data.temperature_readings:
            readings = historical_data.temperature_readings[-STABILITY_WINDOW_SIZE:]
            if len(readings) >= 10:
                std_dev = np.std(readings)
                # Lower volatility = higher score
                if std_dev < 3.0:
                    volatility_score = 25.0
                    volatility_status = "Low"
                elif std_dev < 5.0:
                    volatility_score = 20.0
                    volatility_status = "Moderate"
                else:
                    volatility_score = 15.0
                    volatility_status = "High"
                
                scores.append(volatility_score)
                details["temperature_volatility"] = {
                    "std_dev": round(std_dev, 2),
                    "score": round(volatility_score, 2),
                    "status": volatility_status
                }
        
        # 3. Humidity Stress (20 points)
        if sensor_data.humidity is not None:
            humidity = sensor_data.humidity
            if HUMIDITY_EXTREME_LOW < humidity < HUMIDITY_EXTREME_HIGH:
                humidity_score = 20.0
                humidity_status = "Optimal"
            else:
                humidity_score = 10.0
                humidity_status = "Extreme"
            
            scores.append(humidity_score)
            details["humidity_stress"] = {
                "current": humidity,
                "score": round(humidity_score, 2),
                "status": humidity_status
            }
        
        # 4. Weather Forecast Risk (25 points)
        if weather_forecast:
            forecast_score = self._analyze_weather_forecast(weather_forecast)
            scores.append(forecast_score)
            details["forecast_risk"] = weather_forecast
        
        # Calculate total exposure score (inverted - high exposure = low score)
        total_score = sum(scores) if scores else 50.0
        total_score = min(100.0, total_score)
        
        # Determine status
        if total_score >= 70:
            status = "Good"
        elif total_score >= 50:
            status = "Moderate"
        else:
            status = "Critical"
        
        return ComponentScore(
            score=round(total_score, 2),
            weight=self.weights["climate_exposure"],
            weighted_score=round(total_score * self.weights["climate_exposure"] / 100, 2),
            status=status,
            details=details
        )
    
    def _analyze_weather_forecast(self, forecast: Dict) -> float:
        """Analyze 7-day weather forecast for risks."""
        # Placeholder - will be implemented with actual forecast data
        return 20.0
    
    # ── Component 3: Adaptive Capacity (30%) ───────────────────────────
    
    def calculate_adaptive_capacity(
        self,
        yield_data: Optional[YieldData] = None,
        sensor_data: Optional[SensorData] = None,
        historical_data: Optional[HistoricalData] = None,
        irrigation_available: Optional[bool] = None
    ) -> ComponentScore:
        """
        Calculate adaptive capacity score (0-100).
        
        Factors:
        - Yield gap (base vs adjusted)
        - Irrigation availability
        - Farmer responsiveness (moisture management)
        """
        scores = []
        details = {}
        
        # 1. Yield Gap Analysis (50 points)
        if yield_data:
            if yield_data.base_yield > 0:
                yield_gap = (yield_data.base_yield - yield_data.adjusted_yield) / yield_data.base_yield
                yield_gap = max(0.0, yield_gap)
                
                if yield_gap < YIELD_GAP_THRESHOLD:
                    gap_score = 50.0
                    gap_status = "Minimal Gap"
                elif yield_gap < YIELD_GAP_CRITICAL:
                    gap_score = 50.0 * (1.0 - (yield_gap - YIELD_GAP_THRESHOLD) / (YIELD_GAP_CRITICAL - YIELD_GAP_THRESHOLD))
                    gap_status = "Moderate Gap"
                else:
                    gap_score = 10.0
                    gap_status = "Critical Gap"
                
                scores.append(gap_score)
                details["yield_gap"] = {
                    "base_yield": yield_data.base_yield,
                    "adjusted_yield": yield_data.adjusted_yield,
                    "gap_percent": round(yield_gap * 100, 2),
                    "score": round(gap_score, 2),
                    "status": gap_status
                }
        
        # 2. Irrigation Detection (30 points)
        irrigation_detected = False
        if historical_data and historical_data.soil_moisture_readings:
            readings = historical_data.soil_moisture_readings[-STABILITY_WINDOW_SIZE:]
            if len(readings) >= 20:
                variance = np.var(readings)
                if variance < IRRIGATION_DETECTED_THRESHOLD:
                    irrigation_detected = True
        
        if irrigation_available or irrigation_detected:
            irrigation_score = 30.0
            irrigation_status = "Active"
        else:
            irrigation_score = 10.0
            irrigation_status = "Not Detected"
        
        scores.append(irrigation_score)
        details["irrigation"] = {
            "available": irrigation_available,
            "detected": irrigation_detected,
            "score": round(irrigation_score, 2),
            "status": irrigation_status
        }
        
        # 3. Yield Model Confidence (20 points)
        if yield_data and yield_data.confidence:
            confidence_score = yield_data.confidence / 100 * 20.0
            scores.append(confidence_score)
            details["model_confidence"] = {
                "value": yield_data.confidence,
                "score": round(confidence_score, 2)
            }
        
        # Calculate total adaptive capacity score
        total_score = sum(scores) if scores else 50.0
        total_score = min(100.0, total_score)
        
        # Determine status
        if total_score >= 70:
            status = "Good"
        elif total_score >= 50:
            status = "Moderate"
        else:
            status = "Critical"
        
        return ComponentScore(
            score=round(total_score, 2),
            weight=self.weights["adaptive_capacity"],
            weighted_score=round(total_score * self.weights["adaptive_capacity"] / 100, 2),
            status=status,
            details=details
        )
    
    # ── Overall Resilience Calculation ─────────────────────────────────
    
    def calculate_resilience(
        self,
        sensor_data: SensorData,
        historical_data: Optional[HistoricalData] = None,
        yield_data: Optional[YieldData] = None,
        weather_forecast: Optional[Dict] = None,
        irrigation_available: Optional[bool] = None
    ) -> Tuple[float, Dict[str, ComponentScore], str]:
        """
        Calculate overall climate resilience score.
        
        Returns:
            (total_score, components_dict, risk_category)
        """
        # Calculate components
        soil_buffer = self.calculate_soil_buffer(sensor_data, historical_data)
        climate_exposure = self.calculate_climate_exposure(sensor_data, historical_data, weather_forecast)
        adaptive_capacity = self.calculate_adaptive_capacity(yield_data, sensor_data, historical_data, irrigation_available)
        
        # Calculate weighted total
        total_score = (
            soil_buffer.weighted_score +
            climate_exposure.weighted_score +
            adaptive_capacity.weighted_score
        )
        
        # Determine risk category
        risk_category = "Unknown"
        for category, (min_score, max_score) in RISK_CATEGORIES.items():
            if min_score <= total_score <= max_score:
                risk_category = category.title()
                break
        
        components = {
            "soil_buffer": soil_buffer,
            "climate_exposure": climate_exposure,
            "adaptive_capacity": adaptive_capacity
        }
        
        return round(total_score, 2), components, risk_category
