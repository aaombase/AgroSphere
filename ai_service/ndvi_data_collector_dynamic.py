"""
NDVI Historical Data Collector - Dynamic Coordinates Version
Accepts coordinates from UI or command line for flexible NDVI collection
"""

import os
import sys
import pandas as pd
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import time

# Add sentinel api testing to path
sentinel_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'sentinel api testing')
sys.path.append(sentinel_path)

from sentinel_bridge import (
    SentinelBridge,
    get_location,
    COMMODITY_MARKET_LOCATIONS
)


class NDVIDataCollectorDynamic:
    """
    Enhanced NDVI Data Collector with dynamic coordinate support
    Can accept coordinates from UI, command line, or use pre-configured mapping
    """
    
    def __init__(self, output_dir='data/ndvi_historical'):
        self.output_dir = output_dir
        self.bridge = SentinelBridge()
        os.makedirs(output_dir, exist_ok=True)
        
    def collect_for_location(
        self,
        lat: float,
        lon: float,
        commodity: str,
        market: str,
        start_date: str,
        end_date: str,
        area_km: float = 10.0,
        interval_days: int = 7
    ) -> pd.DataFrame:
        """
        Collect NDVI data for specific coordinates (UI-friendly)
        
        Args:
            lat: Latitude (from UI)
            lon: Longitude (from UI)
            commodity: Commodity name
            market: Market name
            start_date: Start date (YYYY-MM-DD)
            end_date: End date (YYYY-MM-DD)
            area_km: Area size in kilometers (default 10.0)
            interval_days: Days between samples (default 7 for weekly)
            
        Returns:
            DataFrame with Date, Commodity, Market, mean_ndvi, etc.
        """
        print(f"\n{'='*70}")
        print(f"Collecting NDVI: {commodity} in {market}")
        print(f"Coordinates: ({lat}, {lon})")
        print(f"Area: {area_km} km²")
        print(f"Date Range: {start_date} to {end_date}")
        print(f"{'='*70}")
        
        # Generate date range
        start = datetime.strptime(start_date, '%Y-%m-%d')
        end = datetime.strptime(end_date, '%Y-%m-%d')
        
        dates = []
        current = start
        while current <= end:
            dates.append(current.strftime('%Y-%m-%d'))
            current += timedelta(days=interval_days)
        
        print(f"Collecting {len(dates)} samples (every {interval_days} days)...")
        
        # Collect NDVI for each date
        records = []
        for i, date in enumerate(dates, 1):
            try:
                print(f"[{i}/{len(dates)}] {date}...", end=' ')
                
                ndvi_data = self.bridge.get_ndvi(
                    lat=lat,
                    lon=lon,
                    commodity=commodity,
                    date=date,
                    area_km=area_km,
                    use_cache=True
                )
                
                record = {
                    'Date': date,
                    'Commodity': commodity,
                    'Market': market,
                    'Latitude': lat,
                    'Longitude': lon,
                    'Area_km': area_km,
                    'mean_ndvi': ndvi_data['mean_ndvi'],
                    'min_ndvi': ndvi_data['min_ndvi'],
                    'max_ndvi': ndvi_data['max_ndvi'],
                    'vegetation_coverage': ndvi_data['vegetation_coverage'],
                    'healthy_percentage': ndvi_data['healthy_percentage'],
                    'stressed_percentage': ndvi_data['stressed_percentage'],
                    'source': ndvi_data['source']
                }
                
                records.append(record)
                print(f"✓ NDVI: {ndvi_data['mean_ndvi']:.4f} ({ndvi_data['source']})")
                
                # Rate limiting: wait 1 second between API calls
                if ndvi_data['source'] == 'sentinel_api':
                    time.sleep(1)
                    
            except Exception as e:
                print(f"✗ Error: {e}")
                continue
        
        df = pd.DataFrame(records)
        print(f"\n✓ Collected {len(df)} NDVI records")
        
        return df
    
    def collect_for_commodity_market(
        self,
        commodity: str,
        market: str,
        start_date: str,
        end_date: str,
        interval_days: int = 7,
        lat: Optional[float] = None,
        lon: Optional[float] = None,
        area_km: Optional[float] = None
    ) -> pd.DataFrame:
        """
        Collect NDVI data - uses provided coordinates or falls back to mapping
        
        Args:
            commodity: Commodity name
            market: Market name
            start_date: Start date (YYYY-MM-DD)
            end_date: End date (YYYY-MM-DD)
            interval_days: Days between samples (default 7)
            lat: Latitude (optional, overrides mapping)
            lon: Longitude (optional, overrides mapping)
            area_km: Area size (optional, overrides mapping)
            
        Returns:
            DataFrame with NDVI data
        """
        # Use provided coordinates or get from mapping
        if lat is not None and lon is not None:
            print(f"Using provided coordinates: ({lat}, {lon})")
            if area_km is None:
                area_km = 10.0  # Default area
        else:
            # Get location from pre-configured mapping
            location = get_location(commodity, market)
            if location is None:
                print(f"✗ No location found for {commodity} in {market}")
                print(f"✗ Please provide lat/lon coordinates")
                return pd.DataFrame()
            
            lat = location['lat']
            lon = location['lon']
            area_km = location['area_km']
            print(f"Using mapped coordinates: ({lat}, {lon})")
        
        # Collect NDVI
        return self.collect_for_location(
            lat=lat,
            lon=lon,
            commodity=commodity,
            market=market,
            start_date=start_date,
            end_date=end_date,
            area_km=area_km,
            interval_days=interval_days
        )
    
    def save_to_csv(self, df: pd.DataFrame, filename: str = None) -> str:
        """
        Save NDVI data to CSV file
        
        Args:
            df: DataFrame with NDVI data
            filename: Custom filename (optional)
            
        Returns:
            Path to saved file
        """
        if len(df) == 0:
            print("No data to save")
            return None
        
        if filename is None:
            # Auto-generate filename from date range
            start_year = pd.to_datetime(df['Date'].min()).year
            end_year = pd.to_datetime(df['Date'].max()).year
            if start_year == end_year:
                filename = f"{start_year}_ndvi.csv"
            else:
                filename = f"{start_year}_{end_year}_ndvi.csv"
        
        filepath = os.path.join(self.output_dir, filename)
        
        df.to_csv(filepath, index=False)
        print(f"\n✓ Saved to: {filepath}")
        print(f"  Records: {len(df)}")
        print(f"  Size: {os.path.getsize(filepath) / 1024:.1f} KB")
        
        return filepath


def collect_ndvi_from_ui(
    lat: float,
    lon: float,
    commodity: str,
    market: str,
    start_date: str,
    end_date: str,
    area_km: float = 10.0,
    interval_days: int = 7
) -> Dict:
    """
    UI-friendly function to collect NDVI data
    
    Args:
        lat: Latitude from UI
        lon: Longitude from UI
        commodity: Commodity name from UI
        market: Market name from UI
        start_date: Start date (YYYY-MM-DD) from UI
        end_date: End date (YYYY-MM-DD) from UI
        area_km: Area size in km (default 10.0)
        interval_days: Days between samples (default 7)
        
    Returns:
        Dictionary with status, data, and file path
    """
    try:
        collector = NDVIDataCollectorDynamic()
        
        # Collect NDVI data
        df = collector.collect_for_location(
            lat=lat,
            lon=lon,
            commodity=commodity,
            market=market,
            start_date=start_date,
            end_date=end_date,
            area_km=area_km,
            interval_days=interval_days
        )
        
        if len(df) == 0:
            return {
                'status': 'error',
                'message': 'No NDVI data collected',
                'data': None,
                'file_path': None
            }
        
        # Save to CSV
        file_path = collector.save_to_csv(df)
        
        # Return summary
        return {
            'status': 'success',
            'message': f'Collected {len(df)} NDVI records',
            'records_count': len(df),
            'mean_ndvi': float(df['mean_ndvi'].mean()),
            'date_range': {
                'start': df['Date'].min(),
                'end': df['Date'].max()
            },
            'data': df.to_dict('records'),
            'file_path': file_path
        }
        
    except Exception as e:
        return {
            'status': 'error',
            'message': str(e),
            'data': None,
            'file_path': None
        }


if __name__ == '__main__':
    import argparse
    
    parser = argparse.ArgumentParser(
        description='Collect NDVI data with dynamic coordinates',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # Using coordinates from UI/command line
  python ndvi_data_collector_dynamic.py \\
    --lat 18.5204 --lon 73.8567 \\
    --commodity Onion --market Pune \\
    --start 2025-01-01 --end 2025-12-31

  # Using pre-configured mapping
  python ndvi_data_collector_dynamic.py \\
    --commodity Onion --market Pune \\
    --start 2025-01-01 --end 2025-12-31

  # Custom area and interval
  python ndvi_data_collector_dynamic.py \\
    --lat 19.0760 --lon 72.8777 --area 15.0 \\
    --commodity Wheat --market Mumbai \\
    --start 2024-01-01 --end 2024-12-31 --interval 14
        """
    )
    
    # Required parameters
    parser.add_argument('--commodity', required=True, help='Commodity name (e.g., Onion, Wheat)')
    parser.add_argument('--market', required=True, help='Market name (e.g., Pune, Mumbai)')
    parser.add_argument('--start', required=True, help='Start date (YYYY-MM-DD)')
    parser.add_argument('--end', required=True, help='End date (YYYY-MM-DD)')
    
    # Optional coordinate parameters
    parser.add_argument('--lat', type=float, help='Latitude (overrides mapping)')
    parser.add_argument('--lon', type=float, help='Longitude (overrides mapping)')
    parser.add_argument('--area', type=float, default=10.0, help='Area size in km (default: 10.0)')
    
    # Optional collection parameters
    parser.add_argument('--interval', type=int, default=7, help='Days between samples (default: 7)')
    parser.add_argument('--output', help='Custom output filename (optional)')
    
    args = parser.parse_args()
    
    # Validate coordinate parameters
    if (args.lat is None) != (args.lon is None):
        print("Error: Both --lat and --lon must be provided together")
        sys.exit(1)
    
    print("=" * 70)
    print("NDVI DATA COLLECTION - DYNAMIC COORDINATES")
    print("=" * 70)
    
    collector = NDVIDataCollectorDynamic()
    
    # Collect NDVI data
    df = collector.collect_for_commodity_market(
        commodity=args.commodity,
        market=args.market,
        start_date=args.start,
        end_date=args.end,
        interval_days=args.interval,
        lat=args.lat,
        lon=args.lon,
        area_km=args.area
    )
    
    if len(df) > 0:
        # Save to CSV
        file_path = collector.save_to_csv(df, filename=args.output)
        
        # Print summary statistics
        print(f"\n{'='*70}")
        print("NDVI SUMMARY STATISTICS")
        print(f"{'='*70}")
        print(f"Mean NDVI: {df['mean_ndvi'].mean():.4f}")
        print(f"Min NDVI:  {df['mean_ndvi'].min():.4f}")
        print(f"Max NDVI:  {df['mean_ndvi'].max():.4f}")
        print(f"Std Dev:   {df['mean_ndvi'].std():.4f}")
        
        # Source breakdown
        print(f"\nData Sources:")
        print(df['source'].value_counts())
        
        print(f"\n✅ Collection complete! Data saved to: {file_path}")
    else:
        print("\n✗ No data collected")
