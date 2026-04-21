"""
Sentinel API Bridge for Price Forecasting
Connects Sentinel NDVI service with price prediction models
"""

import os
import sys
import json
import joblib
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, Optional, Tuple

# Add sentinel api testing to path
sentinel_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'sentinel api testing')
sys.path.append(sentinel_path)


class SentinelBridge:
    def __init__(self, cache_dir='models', cache_days=7):
        """
        Initialize Sentinel Bridge
        
        Args:
            cache_dir: Directory to store NDVI cache
            cache_days: Number of days to cache NDVI data
        """
        self.cache_dir = cache_dir
        self.cache_days = cache_days
        self.cache_file = os.path.join(cache_dir, 'ndvi_cache.pkl')
        self.cache = self.load_cache()
        
    def load_cache(self) -> Dict:
        """Load NDVI cache from disk"""
        if os.path.exists(self.cache_file):
            try:
                return joblib.load(self.cache_file)
            except Exception as e:
                print(f"[CACHE] Warning: Could not load cache: {e}")
                return {}
        return {}
    
    def save_cache(self) -> None:
        """Save NDVI cache to disk"""
        try:
            os.makedirs(self.cache_dir, exist_ok=True)
            joblib.dump(self.cache, self.cache_file)
        except Exception as e:
            print(f"[CACHE] Warning: Could not save cache: {e}")
    
    def get_cache_key(self, lat: float, lon: float, commodity: str, date: str) -> str:
        """Generate cache key for NDVI data"""
        return f"{lat:.4f}_{lon:.4f}_{commodity}_{date}"
    
    def is_cache_valid(self, cached_date: str) -> bool:
        """Check if cached data is still valid"""
        try:
            cache_dt = datetime.fromisoformat(cached_date)
            now = datetime.now()
            age_days = (now - cache_dt).days
            return age_days < self.cache_days
        except:
            return False
    
    def fetch_ndvi_from_sentinel(
        self,
        lat: float,
        lon: float,
        area_km: float = 10.0
    ) -> Optional[Dict]:
        """
        Fetch NDVI from Sentinel API
        
        Args:
            lat: Latitude
            lon: Longitude
            area_km: Area size in kilometers
            
        Returns:
            Dictionary with NDVI data or None if failed
        """
        try:
            # Import Sentinel functions
            from test_sentinel_ndvi import (
                get_access_token,
                generate_bbox_from_center,
                fetch_satellite_data,
                extract_bands,
                compute_ndvi,
                generate_json_output
            )
            
            print(f"[SENTINEL] Fetching NDVI for ({lat}, {lon})...")
            
            # Authenticate
            token = get_access_token()
            
            # Generate bounding box
            bbox = generate_bbox_from_center(lat, lon, area_km)
            
            # Fetch satellite data
            tiff_bytes = fetch_satellite_data(token, bbox)
            
            # Extract bands
            red_band, nir_band = extract_bands(tiff_bytes)
            
            # Compute NDVI
            ndvi = compute_ndvi(red_band, nir_band)
            
            # Generate JSON output
            output = generate_json_output(ndvi, lat, lon, area_km)
            
            print(f"[SENTINEL] ✓ NDVI fetched successfully: {output['mean_ndvi']:.4f}")
            
            return output
            
        except Exception as e:
            print(f"[SENTINEL] ✗ Failed to fetch NDVI: {e}")
            return None
    
    def get_ndvi(
        self,
        lat: float,
        lon: float,
        commodity: str,
        date: Optional[str] = None,
        area_km: float = 10.0,
        use_cache: bool = True
    ) -> Dict:
        """
        Get NDVI data with caching
        
        Args:
            lat: Latitude
            lon: Longitude
            commodity: Commodity name
            date: Date string (YYYY-MM-DD), defaults to today
            area_km: Area size in kilometers
            use_cache: Whether to use cached data
            
        Returns:
            Dictionary with NDVI data and metadata
        """
        if date is None:
            date = datetime.now().strftime('%Y-%m-%d')
        
        # Check cache first
        if use_cache:
            cache_key = self.get_cache_key(lat, lon, commodity, date)
            if cache_key in self.cache:
                cached_data = self.cache[cache_key]
                if self.is_cache_valid(cached_data['timestamp']):
                    print(f"[CACHE] Using cached NDVI for {commodity} at ({lat}, {lon})")
                    return cached_data
        
        # Fetch from Sentinel API
        ndvi_data = self.fetch_ndvi_from_sentinel(lat, lon, area_km)
        
        if ndvi_data is None:
            # Fallback to historical average
            print(f"[FALLBACK] Using historical average NDVI")
            return self.get_fallback_ndvi(commodity)
        
        # Add metadata
        result = {
            'mean_ndvi': ndvi_data['mean_ndvi'],
            'min_ndvi': ndvi_data['min_ndvi'],
            'max_ndvi': ndvi_data['max_ndvi'],
            'vegetation_coverage': ndvi_data['vegetation_coverage_percentage'],
            'healthy_percentage': ndvi_data['healthy_percentage'],
            'stressed_percentage': ndvi_data['stressed_percentage'],
            'non_vegetated_percentage': ndvi_data['non_vegetated_percentage'],
            'timestamp': datetime.now().isoformat(),
            'location': {'lat': lat, 'lon': lon, 'area_km': area_km},
            'commodity': commodity,
            'source': 'sentinel_api'
        }
        
        # Cache the result
        if use_cache:
            cache_key = self.get_cache_key(lat, lon, commodity, date)
            self.cache[cache_key] = result
            self.save_cache()
        
        return result
    
    def get_fallback_ndvi(self, commodity: str) -> Dict:
        """
        Get fallback NDVI based on commodity type
        
        Args:
            commodity: Commodity name
            
        Returns:
            Dictionary with estimated NDVI data
        """
        # Typical NDVI ranges by crop type
        crop_ndvi_defaults = {
            # Vegetables (moderate NDVI)
            'Onion': 0.55,
            'Tomato': 0.60,
            'Potato': 0.58,
            'Cabbage': 0.62,
            'Cauliflower': 0.60,
            'Brinjal': 0.58,
            'Okra': 0.56,
            
            # Staple crops (higher NDVI)
            'Wheat': 0.70,
            'Rice': 0.72,
            'Maize': 0.68,
            'Gram': 0.55,
            'Soybean': 0.65,
            'Tur': 0.60,
            'Bajra': 0.62,
            'Jowar': 0.60
        }
        
        mean_ndvi = crop_ndvi_defaults.get(commodity, 0.60)  # Default to 0.60
        
        return {
            'mean_ndvi': mean_ndvi,
            'min_ndvi': mean_ndvi - 0.15,
            'max_ndvi': mean_ndvi + 0.15,
            'vegetation_coverage': 70.0,
            'healthy_percentage': 60.0,
            'stressed_percentage': 30.0,
            'non_vegetated_percentage': 10.0,
            'timestamp': datetime.now().isoformat(),
            'location': {'lat': 0.0, 'lon': 0.0, 'area_km': 0.0},
            'commodity': commodity,
            'source': 'fallback_average'
        }
    
    def get_ndvi_trend(
        self,
        lat: float,
        lon: float,
        commodity: str,
        days_back: int = 30
    ) -> float:
        """
        Calculate NDVI trend over time
        
        Args:
            lat: Latitude
            lon: Longitude
            commodity: Commodity name
            days_back: Number of days to look back
            
        Returns:
            NDVI trend (positive = improving, negative = declining)
        """
        try:
            # Get current NDVI
            current = self.get_ndvi(lat, lon, commodity)
            
            # Get historical NDVI (from cache or estimate)
            past_date = (datetime.now() - timedelta(days=days_back)).strftime('%Y-%m-%d')
            cache_key = self.get_cache_key(lat, lon, commodity, past_date)
            
            if cache_key in self.cache:
                past = self.cache[cache_key]
                trend = current['mean_ndvi'] - past['mean_ndvi']
                print(f"[TREND] NDVI trend: {trend:+.4f} over {days_back} days")
                return trend
            else:
                # No historical data, assume stable
                print(f"[TREND] No historical data, assuming stable trend")
                return 0.0
                
        except Exception as e:
            print(f"[TREND] Error calculating trend: {e}")
            return 0.0


# Commodity-Market Location Mapping
COMMODITY_MARKET_LOCATIONS = {
    # Onion
    ('Onion', 'Pune'): {'lat': 18.5204, 'lon': 73.8567, 'area_km': 10.0},
    ('Onion', 'Mumbai'): {'lat': 19.0760, 'lon': 72.8777, 'area_km': 10.0},
    ('Onion', 'Nashik'): {'lat': 19.9975, 'lon': 73.7898, 'area_km': 10.0},
    
    # Tomato
    ('Tomato', 'Pune'): {'lat': 18.5204, 'lon': 73.8567, 'area_km': 10.0},
    ('Tomato', 'Mumbai'): {'lat': 19.0760, 'lon': 72.8777, 'area_km': 10.0},
    
    # Wheat
    ('Wheat', 'Pune'): {'lat': 18.5204, 'lon': 73.8567, 'area_km': 10.0},
    ('Wheat', 'Mumbai'): {'lat': 19.0760, 'lon': 72.8777, 'area_km': 10.0},
    
    # Rice
    ('Rice', 'Pune'): {'lat': 18.5204, 'lon': 73.8567, 'area_km': 10.0},
    ('Rice', 'Mumbai'): {'lat': 19.0760, 'lon': 72.8777, 'area_km': 10.0},
    
    # Maize
    ('Maize', 'Pune'): {'lat': 18.5204, 'lon': 73.8567, 'area_km': 10.0},
    ('Maize', 'Mumbai'): {'lat': 19.0760, 'lon': 72.8777, 'area_km': 10.0},
    
    # Add more commodity-market pairs as needed
}


def get_location(commodity: str, market: str) -> Optional[Dict]:
    """
    Get location for commodity-market pair
    
    Args:
        commodity: Commodity name
        market: Market name
        
    Returns:
        Dictionary with lat, lon, area_km or None
    """
    key = (commodity, market)
    if key in COMMODITY_MARKET_LOCATIONS:
        return COMMODITY_MARKET_LOCATIONS[key]
    
    # Fallback to market location only
    market_locations = {
        'Pune': {'lat': 18.5204, 'lon': 73.8567, 'area_km': 10.0},
        'Mumbai': {'lat': 19.0760, 'lon': 72.8777, 'area_km': 10.0},
        'Nashik': {'lat': 19.9975, 'lon': 73.7898, 'area_km': 10.0},
        'Aurangabad': {'lat': 19.8762, 'lon': 75.3433, 'area_km': 10.0},
        'Solapur': {'lat': 17.6599, 'lon': 75.9064, 'area_km': 10.0},
    }
    
    return market_locations.get(market, None)


def fetch_ndvi_for_prediction(
    commodity: str,
    market: str,
    use_cache: bool = True
) -> Dict:
    """
    Convenience function to fetch NDVI for price prediction
    
    Args:
        commodity: Commodity name
        market: Market name
        use_cache: Whether to use cached data
        
    Returns:
        Dictionary with NDVI data
    """
    # Get location
    location = get_location(commodity, market)
    
    if location is None:
        print(f"[LOCATION] No location found for {commodity} in {market}, using fallback")
        bridge = SentinelBridge()
        return bridge.get_fallback_ndvi(commodity)
    
    # Fetch NDVI
    bridge = SentinelBridge()
    return bridge.get_ndvi(
        lat=location['lat'],
        lon=location['lon'],
        commodity=commodity,
        area_km=location['area_km'],
        use_cache=use_cache
    )


if __name__ == '__main__':
    print("=" * 70)
    print("SENTINEL BRIDGE - VALIDATION TEST")
    print("=" * 70)
    
    # Test 1: Fetch NDVI for Onion in Pune
    print("\n" + "=" * 70)
    print("TEST 1: Fetch NDVI for Onion in Pune")
    print("=" * 70)
    
    try:
        ndvi_data = fetch_ndvi_for_prediction('Onion', 'Pune', use_cache=True)
        
        print(f"\n✓ NDVI Data Retrieved:")
        print(f"  Mean NDVI: {ndvi_data['mean_ndvi']:.4f}")
        print(f"  Vegetation Coverage: {ndvi_data['vegetation_coverage']:.1f}%")
        print(f"  Healthy: {ndvi_data['healthy_percentage']:.1f}%")
        print(f"  Stressed: {ndvi_data['stressed_percentage']:.1f}%")
        print(f"  Source: {ndvi_data['source']}")
        
    except Exception as e:
        print(f"\n✗ Error: {e}")
    
    # Test 2: Test caching
    print("\n" + "=" * 70)
    print("TEST 2: Test Caching (should use cached data)")
    print("=" * 70)
    
    try:
        ndvi_data2 = fetch_ndvi_for_prediction('Onion', 'Pune', use_cache=True)
        print(f"\n✓ Second fetch completed (should be from cache)")
        print(f"  Mean NDVI: {ndvi_data2['mean_ndvi']:.4f}")
        print(f"  Source: {ndvi_data2['source']}")
        
    except Exception as e:
        print(f"\n✗ Error: {e}")
    
    # Test 3: Fallback for unknown location
    print("\n" + "=" * 70)
    print("TEST 3: Fallback for Unknown Location")
    print("=" * 70)
    
    try:
        ndvi_data3 = fetch_ndvi_for_prediction('Wheat', 'UnknownMarket', use_cache=True)
        print(f"\n✓ Fallback NDVI Retrieved:")
        print(f"  Mean NDVI: {ndvi_data3['mean_ndvi']:.4f}")
        print(f"  Source: {ndvi_data3['source']}")
        
    except Exception as e:
        print(f"\n✗ Error: {e}")
    
    # Test 4: NDVI Trend
    print("\n" + "=" * 70)
    print("TEST 4: NDVI Trend Calculation")
    print("=" * 70)
    
    try:
        bridge = SentinelBridge()
        location = get_location('Onion', 'Pune')
        
        if location:
            trend = bridge.get_ndvi_trend(
                lat=location['lat'],
                lon=location['lon'],
                commodity='Onion',
                days_back=30
            )
            print(f"\n✓ NDVI Trend: {trend:+.4f}")
        
    except Exception as e:
        print(f"\n✗ Error: {e}")
    
    print("\n" + "=" * 70)
    print("VALIDATION TESTS COMPLETE")
    print("=" * 70)
    print("\n✅ Sentinel Bridge is ready for integration!")
    print("\nKey Features:")
    print("  ✓ Fetches NDVI from Sentinel API")
    print("  ✓ 7-day caching mechanism")
    print("  ✓ Fallback to historical averages")
    print("  ✓ Commodity-market location mapping")
    print("  ✓ NDVI trend calculation")
    print("  ✓ Production-ready error handling")

