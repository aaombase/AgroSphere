"""
recommendations.py — Recommendation Engine
=========================================
Generates actionable recommendations based on resilience analysis.
"""

from typing import List, Dict
from app.schemas import ComponentScore


class RecommendationEngine:
    """Generates recommendations for improving climate resilience."""
    
    def generate_recommendations(
        self,
        components: Dict[str, ComponentScore],
        total_score: float,
        risk_category: str
    ) -> tuple[List[str], List[str], List[str]]:
        """
        Generate recommendations, risk factors, and strengths.
        
        Returns:
            (recommendations, risk_factors, strengths)
        """
        recommendations = []
        risk_factors = []
        strengths = []
        
        # Analyze each component
        soil_buffer = components.get("soil_buffer")
        climate_exposure = components.get("climate_exposure")
        adaptive_capacity = components.get("adaptive_capacity")
        
        # ── Soil Buffer Analysis ──────────────────────────────────────
        if soil_buffer:
            if soil_buffer.status == "Critical":
                risk_factors.append("Critical soil health issues detected")
                
                # Moisture recommendations
                if "moisture_level" in soil_buffer.details:
                    moisture_info = soil_buffer.details["moisture_level"]
                    if moisture_info["status"] == "Critical":
                        recommendations.append(
                            "🚨 URGENT: Soil moisture critically low. Implement immediate irrigation."
                        )
                        recommendations.append(
                            "Consider drip irrigation system for water efficiency"
                        )
                
                # Nutrient recommendations
                if "nutrient_balance" in soil_buffer.details:
                    nutrients = soil_buffer.details["nutrient_balance"].get("nutrients", {})
                    for nutrient, info in nutrients.items():
                        if info["status"] == "Low":
                            recommendations.append(
                                f"Apply {nutrient} fertilizer - current level is below optimal"
                            )
                
                # Soil health recommendations
                if "soil_health" in soil_buffer.details:
                    indicators = soil_buffer.details["soil_health"].get("indicators", {})
                    if "pH" in indicators and indicators["pH"]["status"] == "Suboptimal":
                        ph_value = indicators["pH"]["value"]
                        if ph_value < 6.0:
                            recommendations.append(
                                "Apply lime to increase soil pH (currently acidic)"
                            )
                        elif ph_value > 7.5:
                            recommendations.append(
                                "Apply sulfur or organic matter to decrease soil pH (currently alkaline)"
                            )
                    
                    if "OC" in indicators and indicators["OC"]["status"] == "Suboptimal":
                        recommendations.append(
                            "Increase organic carbon through compost or green manure"
                        )
            
            elif soil_buffer.status == "Moderate":
                # Stability recommendations
                if "moisture_stability" in soil_buffer.details:
                    stability_info = soil_buffer.details["moisture_stability"]
                    if stability_info["status"] in ["Moderate", "Unstable"]:
                        recommendations.append(
                            "Improve soil moisture consistency through mulching or cover crops"
                        )
            
            else:  # Good status
                strengths.append("Excellent soil health and stability")
                if "moisture_stability" in soil_buffer.details:
                    if soil_buffer.details["moisture_stability"]["status"] == "Highly Stable":
                        strengths.append("Highly stable soil moisture management")
        
        # ── Climate Exposure Analysis ─────────────────────────────────
        if climate_exposure:
            if climate_exposure.status == "Critical":
                risk_factors.append("High climate exposure - extreme weather conditions")
                
                # Temperature recommendations
                if "temperature_stress" in climate_exposure.details:
                    temp_info = climate_exposure.details["temperature_stress"]
                    if temp_info["status"] == "Extreme Stress":
                        current_temp = temp_info["current"]
                        if current_temp > 35:
                            recommendations.append(
                                "🌡️ Heat stress detected: Increase irrigation frequency"
                            )
                            recommendations.append(
                                "Consider shade nets or intercropping for temperature regulation"
                            )
                        elif current_temp < 10:
                            recommendations.append(
                                "❄️ Cold stress detected: Use row covers or mulch for protection"
                            )
                
                # Volatility recommendations
                if "temperature_volatility" in climate_exposure.details:
                    volatility_info = climate_exposure.details["temperature_volatility"]
                    if volatility_info["status"] == "High":
                        recommendations.append(
                            "High temperature volatility: Build thermal mass (water barrels) to stabilize microclimate"
                        )
                        risk_factors.append("Unstable temperature patterns increase crop stress")
            
            elif climate_exposure.status == "Moderate":
                recommendations.append(
                    "Monitor weather forecasts daily and adjust irrigation accordingly"
                )
            
            else:  # Good status
                strengths.append("Favorable climate conditions with low exposure risk")
        
        # ── Adaptive Capacity Analysis ────────────────────────────────
        if adaptive_capacity:
            if adaptive_capacity.status == "Critical":
                risk_factors.append("Low adaptive capacity - limited resilience to shocks")
                
                # Yield gap recommendations
                if "yield_gap" in adaptive_capacity.details:
                    gap_info = adaptive_capacity.details["yield_gap"]
                    if gap_info["status"] in ["Moderate Gap", "Critical Gap"]:
                        gap_percent = gap_info["gap_percent"]
                        recommendations.append(
                            f"⚠️ Yield gap of {gap_percent:.1f}% detected - review farming practices"
                        )
                        recommendations.append(
                            "Consult agricultural extension services for crop management guidance"
                        )
                
                # Irrigation recommendations
                if "irrigation" in adaptive_capacity.details:
                    irrigation_info = adaptive_capacity.details["irrigation"]
                    if irrigation_info["status"] == "Not Detected":
                        recommendations.append(
                            "💧 Install irrigation system to improve water management resilience"
                        )
                        recommendations.append(
                            "Consider rainwater harvesting for supplemental irrigation"
                        )
                        risk_factors.append("No irrigation system detected - vulnerable to drought")
            
            elif adaptive_capacity.status == "Moderate":
                if "irrigation" in adaptive_capacity.details:
                    if adaptive_capacity.details["irrigation"]["status"] == "Active":
                        strengths.append("Active irrigation system enhances resilience")
            
            else:  # Good status
                strengths.append("Strong adaptive capacity with good management practices")
                if "yield_gap" in adaptive_capacity.details:
                    if adaptive_capacity.details["yield_gap"]["status"] == "Minimal Gap":
                        strengths.append("Achieving near-optimal yields")
        
        # ── Overall Risk Category Recommendations ─────────────────────
        if risk_category == "Critical":
            recommendations.insert(0, 
                "🚨 CRITICAL: Farm is highly vulnerable to climate shocks. Immediate action required."
            )
            recommendations.append(
                "Consider crop insurance to mitigate financial risks"
            )
            recommendations.append(
                "Explore climate-resilient crop varieties"
            )
        
        elif risk_category == "Vulnerable":
            recommendations.insert(0,
                "⚠️ Farm shows vulnerability to climate stress. Implement improvements soon."
            )
        
        elif risk_category == "Resilient":
            recommendations.insert(0,
                "✅ Farm shows good climate resilience. Maintain current practices."
            )
        
        # ── General Best Practices ────────────────────────────────────
        if total_score < 70:
            recommendations.append(
                "Implement crop rotation to improve soil health"
            )
            recommendations.append(
                "Use weather-based advisory services for timely interventions"
            )
        
        return recommendations, risk_factors, strengths
