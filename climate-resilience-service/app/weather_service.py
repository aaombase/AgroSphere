"""
weather_service.py — Weather Forecast Integration
=================================================
Fetches 7-day weather forecast for climate risk assessment.
Uses Open-Meteo API (free, no API key required).
"""

import requests
from typing import Optional, Dict
from app.config import WEATHER_API_URL, WEATHER_API_TIMEOUT, WEATHER_API_ENABLED


class WeatherService:
    """Weather forecast service using Open-Meteo API."""
    
    def __init__(self):
        """Initialize weather service."""
        self.api_url = WEATHER_API_URL
        self.timeout = WEATHER_API_TIMEOUT
        self.enabled = WEATHER_API_ENABLED
    
    def get_forecast(self, latitude: float, longitude: float) -> Optional[Dict]:
        """
        Get 7-day weather forecast.
        
        Args:
            latitude: Location latitude
            longitude: Location longitude
            
        Returns:
            Forecast data dict or None if unavailable
        """
        if not self.enabled:
            return None
        
        try:
            params = {
                "latitude": latitude,
                "longitude": longitude,
                "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,rain_sum",
                "timezone": "auto",
                "forecast_days": 7
            }
            
            response = requests.get(
                self.api_url,
                params=params,
                timeout=self.timeout
            )
            response.raise_for_status()
            
            data = response.json()
            return self._parse_forecast(data)
            
        except Exception as e:
            print(f"[WeatherService] Error fetching forecast: {e}")
            return None
    
    def _parse_forecast(self, data: Dict) -> Dict:
        """Parse API response into usable format."""
        if "daily" not in data:
            return {}
        
        daily = data["daily"]
        
        # Calculate risk indicators
        max_temps = daily.get("temperature_2m_max", [])
        min_temps = daily.get("temperature_2m_min", [])
        precipitation = daily.get("precipitation_sum", [])
        rain = daily.get("rain_sum", [])
        
        # Risk analysis
        heat_days = sum(1 for t in max_temps if t > 35.0)
        cold_days = sum(1 for t in min_temps if t < 10.0)
        dry_days = sum(1 for p in precipitation if p < 1.0)
        total_rain = sum(rain)
        
        return {
            "max_temp": max(max_temps) if max_temps else None,
            "min_temp": min(min_temps) if min_temps else None,
            "avg_temp": sum(max_temps) / len(max_temps) if max_temps else None,
            "total_precipitation": sum(precipitation) if precipitation else 0,
            "total_rain": total_rain,
            "heat_days": heat_days,
            "cold_days": cold_days,
            "dry_days": dry_days,
            "risk_level": self._calculate_risk_level(heat_days, cold_days, dry_days, total_rain)
        }
    
    def _calculate_risk_level(
        self,
        heat_days: int,
        cold_days: int,
        dry_days: int,
        total_rain: float
    ) -> str:
        """Calculate overall weather risk level."""
        risk_score = 0
        
        # Heat stress
        if heat_days >= 4:
            risk_score += 3
        elif heat_days >= 2:
            risk_score += 2
        elif heat_days >= 1:
            risk_score += 1
        
        # Cold stress
        if cold_days >= 3:
            risk_score += 2
        elif cold_days >= 1:
            risk_score += 1
        
        # Drought risk
        if dry_days >= 6 and total_rain < 5.0:
            risk_score += 3
        elif dry_days >= 5:
            risk_score += 2
        elif dry_days >= 4:
            risk_score += 1
        
        if risk_score >= 5:
            return "High"
        elif risk_score >= 3:
            return "Moderate"
        else:
            return "Low"
    
    def check_availability(self) -> bool:
        """Check if weather API is available."""
        if not self.enabled:
            return False
        
        try:
            # Test with a known location (Mumbai)
            response = requests.get(
                self.api_url,
                params={
                    "latitude": 19.0760,
                    "longitude": 72.8777,
                    "daily": "temperature_2m_max",
                    "forecast_days": 1
                },
                timeout=self.timeout
            )
            return response.status_code == 200
        except:
            return False
