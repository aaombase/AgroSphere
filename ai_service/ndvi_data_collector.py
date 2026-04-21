"""
NDVI Historical Data Collector
Collects NDVI data for commodity-market pairs over time
"""

import os
import sys
import pandas as pd
from datetime import datetime, timedelta
from typing import List, Dict
import time

# Add sentinel api testing to path
sentinel_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'sentinel api testing')
sys.path.append(sentinel_path)

from sentinel_bridge import (
    SentinelBridge,
    get_location,
    COMMODITY_MARKET_LOCATIONS
)


class NDVIDataCollector:
    def __init__(self, output_dir='data/ndvi_historical'):
        self.output_dir = output_dir
        self.bridge = SentinelBridge()
        os.makedirs(output_dir, exist_ok=True)
        
    def collect_for_date_range(
        self,
        commodity: str,
        market: str,
        start_date: str,
        end_date: str,
        interval_days: int = 7
    ) -> pd.DataFrame:
        """
        Collect NDVI data for a commodity-market pair over a date range
        
        Args:
            commodity: Commodity name
            market: Market name
            start_date: Start date (YYYY-MM-DD)
            end_date: End date (YYYY-MM-DD)
            interval_days: Days between samples (default 7 for weekly)
            
        Returns:
            DataFrame with Date, Commodity, Market, mean_ndvi, etc.
        """
        print(f"\n{'='*70}")
        print(f"Collecting NDVI: {commodity} in {market}")
        print(f"Date Range: {start_date} to {end_date}")
        print(f"{'='*70}")
        
        # Get location
        location = get_location(commodity, market)
        if location is None:
            print(f"✗ No location found for {commodity} in {market}")
            return pd.DataFrame()
        
        lat = location['lat']
        lon = location['lon']
        area_km = location['area_km']
        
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
    
    def collect_all_commodities(
        self,
        start_date: str,
        end_date: str,
        interval_days: int = 7
    ) -> pd.DataFrame:
        """
        Collect NDVI for all commodity-market pairs
        
        Args:
            start_date: Start date (YYYY-MM-DD)
            end_date: End date (YYYY-MM-DD)
            interval_days: Days between samples
            
        Returns:
            Combined DataFrame with all NDVI data
        """
        print(f"\n{'='*70}")
        print(f"NDVI DATA COLLECTION - ALL COMMODITIES")
        print(f"{'='*70}")
        print(f"Date Range: {start_date} to {end_date}")
        print(f"Interval: Every {interval_days} days")
        print(f"Total Pairs: {len(COMMODITY_MARKET_LOCATIONS)}")
        
        all_data = []
        
        for i, (commodity, market) in enumerate(COMMODITY_MARKET_LOCATIONS.keys(), 1):
            print(f"\n[{i}/{len(COMMODITY_MARKET_LOCATIONS)}] {commodity} in {market}")
            
            df = self.collect_for_date_range(
                commodity=commodity,
                market=market,
                start_date=start_date,
                end_date=end_date,
                interval_days=interval_days
            )
            
            if len(df) > 0:
                all_data.append(df)
        
        if all_data:
            combined = pd.concat(all_data, ignore_index=True)
            print(f"\n{'='*70}")
            print(f"COLLECTION COMPLETE")
            print(f"{'='*70}")
            print(f"Total records: {len(combined)}")
            print(f"Commodities: {combined['Commodity'].nunique()}")
            print(f"Markets: {combined['Market'].nunique()}")
            print(f"Date range: {combined['Date'].min()} to {combined['Date'].max()}")
            
            return combined
        else:
            return pd.DataFrame()
    
    def save_to_csv(self, df: pd.DataFrame, year: int) -> None:
        """Save NDVI data to CSV file"""
        if len(df) == 0:
            print("No data to save")
            return
        
        filename = f"{year}_ndvi.csv"
        filepath = os.path.join(self.output_dir, filename)
        
        df.to_csv(filepath, index=False)
        print(f"\n✓ Saved to: {filepath}")
        print(f"  Records: {len(df)}")
        print(f"  Size: {os.path.getsize(filepath) / 1024:.1f} KB")


def collect_historical_ndvi_mvp():
    """
    MVP: Collect NDVI for Onion in Pune for 2025 only
    This is a quick test to validate the integration
    """
    print("=" * 70)
    print("NDVI DATA COLLECTION - MVP")
    print("Commodity: Onion | Market: Pune | Year: 2025")
    print("=" * 70)
    
    collector = NDVIDataCollector()
    
    # Collect for 2025 (weekly samples)
    df = collector.collect_for_date_range(
        commodity='Onion',
        market='Pune',
        start_date='2025-01-01',
        end_date='2025-12-31',
        interval_days=7  # Weekly samples
    )
    
    if len(df) > 0:
        collector.save_to_csv(df, 2025)
        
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
        
        return df
    else:
        print("\n✗ No data collected")
        return None


def collect_historical_ndvi_full():
    """
    Full collection: All commodity-market pairs for 2023-2025
    WARNING: This will take a long time and make many API calls
    """
    print("=" * 70)
    print("NDVI DATA COLLECTION - FULL")
    print("All Commodities | All Markets | 2023-2025")
    print("=" * 70)
    print("\n⚠️  WARNING: This will make hundreds of API calls")
    print("⚠️  Estimated time: 2-3 hours")
    print("⚠️  Consider running overnight")
    
    response = input("\nProceed? (yes/no): ")
    if response.lower() != 'yes':
        print("Cancelled")
        return
    
    collector = NDVIDataCollector()
    
    # Collect for each year
    for year in [2023, 2024, 2025]:
        print(f"\n{'='*70}")
        print(f"COLLECTING YEAR: {year}")
        print(f"{'='*70}")
        
        df = collector.collect_all_commodities(
            start_date=f'{year}-01-01',
            end_date=f'{year}-12-31',
            interval_days=7  # Weekly samples
        )
        
        if len(df) > 0:
            collector.save_to_csv(df, year)


if __name__ == '__main__':
    import argparse
    
    parser = argparse.ArgumentParser(description='Collect historical NDVI data')
    parser.add_argument(
        '--mode',
        choices=['mvp', 'full', 'custom'],
        default='mvp',
        help='Collection mode: mvp (Onion/Pune/2025), full (all/2023-2025), custom'
    )
    parser.add_argument('--commodity', help='Commodity name (for custom mode)')
    parser.add_argument('--market', help='Market name (for custom mode)')
    parser.add_argument('--start', help='Start date YYYY-MM-DD (for custom mode)')
    parser.add_argument('--end', help='End date YYYY-MM-DD (for custom mode)')
    parser.add_argument('--interval', type=int, default=7, help='Days between samples')
    
    args = parser.parse_args()
    
    if args.mode == 'mvp':
        collect_historical_ndvi_mvp()
    elif args.mode == 'full':
        collect_historical_ndvi_full()
    elif args.mode == 'custom':
        if not all([args.commodity, args.market, args.start, args.end]):
            print("Error: custom mode requires --commodity, --market, --start, --end")
            sys.exit(1)
        
        collector = NDVIDataCollector()
        df = collector.collect_for_date_range(
            commodity=args.commodity,
            market=args.market,
            start_date=args.start,
            end_date=args.end,
            interval_days=args.interval
        )
        
        if len(df) > 0:
            year = datetime.strptime(args.start, '%Y-%m-%d').year
            collector.save_to_csv(df, year)
