"""
soil_adjustment.py — Smart Yield Prediction Service
====================================================
Soil-based yield adjustment for hardware integration.
Adjusts predicted yield based on real-time soil sensor data.
"""

import numpy as np
from typing import Dict, Optional, Tuple

# Default optimal soil ranges (can be overridden with crop-specific ranges)
DEFAULT_OPTIMAL_RANGES = {
    'N': (50, 120),      # Nitrogen (mg/kg)
    'P': (20, 50),       # Phosphorus (mg/kg)
    'K': (30, 80),       # Potassium (mg/kg)
    'ph': (6.0, 7.5),    # pH
    'EC': (0.2, 1.5),    # Electrical Conductivity (dS/m)
    'OC': (0.5, 2.0)     # Organic Carbon (%)
}


def check_nutrient_deficiency(value: float, optimal_range: Tuple[float, float]) -> float:
    """
    Calculate penalty factor for nutrient deficiency or excess.
    
    Args:
        value: Measured nutrient value
        optimal_range: (min, max) optimal range
        
    Returns:
        Penalty factor (0.0 = severe penalty, 1.0 = no penalty)
    """
    min_val, max_val = optimal_range
    
    if min_val <= value <= max_val:
        # Within optimal range - no penalty
        return 1.0
    elif value < min_val:
        # Deficiency - penalty increases as value decreases
        if value < min_val * 0.5:
            # Severe deficiency (< 50% of minimum)
            return 0.70  # 30% penalty
        else:
            # Moderate deficiency
            penalty = (min_val - value) / (min_val * 0.5)
            return 1.0 - (penalty * 0.15)  # Up to 15% penalty
    else:
        # Excess - penalty increases as value increases
        if value > max_val * 1.5:
            # Severe excess (> 150% of maximum)
            return 0.85  # 15% penalty
        else:
            # Moderate excess
            penalty = (value - max_val) / (max_val * 0.5)
            return 1.0 - (penalty * 0.10)  # Up to 10% penalty


def adjust_yield_based_on_soil(
    predicted_yield: float,
    soil_data: Dict[str, float],
    crop: str,
    soil_ranges: Optional[Dict[str, Dict[str, Tuple[float, float]]]] = None
) -> Tuple[float, float, Dict[str, float]]:
    """
    Adjust predicted yield based on soil conditions.
    
    Args:
        predicted_yield: Base predicted yield (tons/hectare)
        soil_data: Dictionary of soil measurements {nutrient: value}
        crop: Crop name
        soil_ranges: Crop-specific optimal ranges (optional)
        
    Returns:
        Tuple of (adjusted_yield, impact_percent, nutrient_factors)
    """
    # Get optimal ranges for this crop
    if soil_ranges and crop in soil_ranges:
        optimal_ranges = soil_ranges[crop]
    elif soil_ranges and 'Default' in soil_ranges:
        optimal_ranges = soil_ranges['Default']
    else:
        optimal_ranges = DEFAULT_OPTIMAL_RANGES
    
    # Calculate adjustment factors for each nutrient
    nutrient_factors = {}
    adjustment_factor = 1.0
    
    # Nitrogen (N) - most critical for yield
    if 'N' in soil_data and 'N' in optimal_ranges:
        n_factor = check_nutrient_deficiency(soil_data['N'], optimal_ranges['N'])
        nutrient_factors['N'] = n_factor
        adjustment_factor *= n_factor
    
    # Phosphorus (P) - important for root development
    if 'P' in soil_data and 'P' in optimal_ranges:
        p_factor = check_nutrient_deficiency(soil_data['P'], optimal_ranges['P'])
        nutrient_factors['P'] = p_factor
        adjustment_factor *= (0.7 + 0.3 * p_factor)  # 30% weight
    
    # Potassium (K) - important for disease resistance
    if 'K' in soil_data and 'K' in optimal_ranges:
        k_factor = check_nutrient_deficiency(soil_data['K'], optimal_ranges['K'])
        nutrient_factors['K'] = k_factor
        adjustment_factor *= (0.7 + 0.3 * k_factor)  # 30% weight
    
    # pH - affects nutrient availability
    if 'ph' in soil_data and 'ph' in optimal_ranges:
        ph_factor = check_nutrient_deficiency(soil_data['ph'], optimal_ranges['ph'])
        nutrient_factors['ph'] = ph_factor
        if ph_factor < 0.90:
            # pH outside optimal range significantly affects nutrient uptake
            adjustment_factor *= (0.88 + 0.12 * ph_factor)  # Up to 12% penalty
    
    # Electrical Conductivity (EC) - indicates salinity
    if 'EC' in soil_data and 'EC' in optimal_ranges:
        ec_factor = check_nutrient_deficiency(soil_data['EC'], optimal_ranges['EC'])
        nutrient_factors['EC'] = ec_factor
        if soil_data['EC'] > optimal_ranges['EC'][1]:
            # High salinity is harmful
            adjustment_factor *= (0.90 + 0.10 * ec_factor)  # Up to 10% penalty
    
    # Organic Carbon (OC) - indicates soil health
    if 'OC' in soil_data and 'OC' in optimal_ranges:
        oc_factor = check_nutrient_deficiency(soil_data['OC'], optimal_ranges['OC'])
        nutrient_factors['OC'] = oc_factor
        if oc_factor > 0.95:
            # Good organic carbon can boost yield slightly
            adjustment_factor *= 1.02  # 2% bonus
        elif oc_factor < 0.85:
            # Low organic carbon reduces yield
            adjustment_factor *= (0.95 + 0.05 * oc_factor)  # Up to 5% penalty
    
    # Ensure adjustment factor is within reasonable bounds
    adjustment_factor = max(0.60, min(1.10, adjustment_factor))
    
    # Calculate adjusted yield
    adjusted_yield = predicted_yield * adjustment_factor
    
    # Calculate impact percentage
    impact_percent = (adjusted_yield - predicted_yield) / predicted_yield * 100
    
    return adjusted_yield, impact_percent, nutrient_factors


def get_soil_recommendations(
    soil_data: Dict[str, float],
    crop: str,
    soil_ranges: Optional[Dict[str, Dict[str, Tuple[float, float]]]] = None
) -> Dict[str, str]:
    """
    Generate soil improvement recommendations.
    
    Args:
        soil_data: Dictionary of soil measurements
        crop: Crop name
        soil_ranges: Crop-specific optimal ranges (optional)
        
    Returns:
        Dictionary of recommendations
    """
    # Get optimal ranges
    if soil_ranges and crop in soil_ranges:
        optimal_ranges = soil_ranges[crop]
    elif soil_ranges and 'Default' in soil_ranges:
        optimal_ranges = soil_ranges['Default']
    else:
        optimal_ranges = DEFAULT_OPTIMAL_RANGES
    
    recommendations = {}
    
    # Check each nutrient
    for nutrient, value in soil_data.items():
        if nutrient in optimal_ranges:
            min_val, max_val = optimal_ranges[nutrient]
            
            if value < min_val:
                # Deficiency
                if value < min_val * 0.5:
                    severity = "Severe"
                else:
                    severity = "Moderate"
                
                if nutrient == 'N':
                    recommendations[nutrient] = f"{severity} nitrogen deficiency. Apply urea or ammonium sulfate."
                elif nutrient == 'P':
                    recommendations[nutrient] = f"{severity} phosphorus deficiency. Apply DAP or SSP."
                elif nutrient == 'K':
                    recommendations[nutrient] = f"{severity} potassium deficiency. Apply muriate of potash."
                elif nutrient == 'ph':
                    recommendations[nutrient] = f"Soil is too acidic (pH {value:.1f}). Apply lime to raise pH."
                elif nutrient == 'OC':
                    recommendations[nutrient] = f"Low organic carbon. Add compost or farmyard manure."
                    
            elif value > max_val:
                # Excess
                if nutrient == 'EC':
                    recommendations[nutrient] = f"High salinity (EC {value:.2f}). Improve drainage and leach salts."
                elif nutrient == 'ph':
                    recommendations[nutrient] = f"Soil is too alkaline (pH {value:.1f}). Apply sulfur or gypsum."
                elif nutrient in ['N', 'P', 'K']:
                    recommendations[nutrient] = f"Excess {nutrient}. Reduce fertilizer application."
            else:
                # Optimal
                recommendations[nutrient] = f"{nutrient} is in optimal range."
    
    return recommendations


if __name__ == "__main__":
    # Test soil adjustment
    print("\n" + "=" * 60)
    print("  Soil Adjustment Module - Test")
    print("=" * 60)
    
    # Test case 1: Good soil
    print("\nTest 1: Good Soil Conditions")
    soil_good = {
        'N': 80,
        'P': 35,
        'K': 55,
        'ph': 6.8,
        'EC': 0.8,
        'OC': 1.2
    }
    predicted = 4.5
    adjusted, impact, factors = adjust_yield_based_on_soil(predicted, soil_good, 'Wheat')
    print(f"  Predicted Yield: {predicted:.2f} t/ha")
    print(f"  Adjusted Yield:  {adjusted:.2f} t/ha")
    print(f"  Impact:          {impact:+.2f}%")
    print(f"  Nutrient Factors: {factors}")
    
    # Test case 2: Low nitrogen
    print("\nTest 2: Low Nitrogen")
    soil_low_n = {
        'N': 25,  # Low
        'P': 35,
        'K': 55,
        'ph': 6.8,
        'EC': 0.8,
        'OC': 1.2
    }
    adjusted, impact, factors = adjust_yield_based_on_soil(predicted, soil_low_n, 'Wheat')
    print(f"  Predicted Yield: {predicted:.2f} t/ha")
    print(f"  Adjusted Yield:  {adjusted:.2f} t/ha")
    print(f"  Impact:          {impact:+.2f}%")
    print(f"  Nutrient Factors: {factors}")
    
    # Test case 3: Poor pH
    print("\nTest 3: Poor pH (Acidic)")
    soil_poor_ph = {
        'N': 80,
        'P': 35,
        'K': 55,
        'ph': 5.0,  # Too acidic
        'EC': 0.8,
        'OC': 1.2
    }
    adjusted, impact, factors = adjust_yield_based_on_soil(predicted, soil_poor_ph, 'Wheat')
    print(f"  Predicted Yield: {predicted:.2f} t/ha")
    print(f"  Adjusted Yield:  {adjusted:.2f} t/ha")
    print(f"  Impact:          {impact:+.2f}%")
    print(f"  Nutrient Factors: {factors}")
    
    # Test recommendations
    print("\nSoil Recommendations (Low Nitrogen):")
    recommendations = get_soil_recommendations(soil_low_n, 'Wheat')
    for nutrient, rec in recommendations.items():
        print(f"  {nutrient}: {rec}")
    
    print("\n" + "=" * 60 + "\n")
