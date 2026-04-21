"""
data_loader.py — Smart Yield Prediction Service
================================================
Loads and preprocesses:
1. Production dataset (India Agriculture Crop Production.csv)
2. NASA weather dataset (nasa_power_weather_2005_2024.csv)
3. Soil dataset (Crop_Predication_dataset.xlsx)
"""

import pandas as pd
import numpy as np
import os
from typing import Tuple, Dict

# Base directory
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")

# File paths
PRODUCTION_CSV = os.path.join(DATA_DIR, "India Agriculture Crop Production.csv")
WEATHER_CSV = os.path.join(DATA_DIR, "nasa_power_weather_2005_2024.csv")
SOIL_XLSX = os.path.join(DATA_DIR, "Crop_Predication_dataset.xlsx")


def load_production_data() -> pd.DataFrame:
    """
    Load and clean production dataset.
    
    Required columns: State, District, Crop, Year, Season, Area, Production
    Computes: Yield = Production / Area (if missing)
    
    Returns:
        DataFrame with cleaned production data
    """
    print("[DATA] Loading production dataset...")
    
    df = pd.read_csv(PRODUCTION_CSV)
    
    # Normalize column names
    df.columns = df.columns.str.strip()
    
    # Check required columns
    required_cols = ['State', 'District', 'Crop', 'Year', 'Season', 'Area', 'Production']
    missing_cols = [col for col in required_cols if col not in df.columns]
    if missing_cols:
        raise ValueError(f"Missing required columns: {missing_cols}")
    
    # Remove rows with missing critical values
    df = df.dropna(subset=['State', 'District', 'Crop', 'Year', 'Season'])
    
    # Convert Area and Production to numeric
    df['Area'] = pd.to_numeric(df['Area'], errors='coerce')
    df['Production'] = pd.to_numeric(df['Production'], errors='coerce')
    
    # Remove rows where Area or Production is 0 or negative
    df = df[(df['Area'] > 0) & (df['Production'] > 0)]
    
    # Calculate Yield if not present
    if 'Yield' not in df.columns:
        df['Yield'] = df['Production'] / df['Area']
    else:
        df['Yield'] = pd.to_numeric(df['Yield'], errors='coerce')
        # Recalculate if missing
        mask = df['Yield'].isna() | (df['Yield'] <= 0)
        df.loc[mask, 'Yield'] = df.loc[mask, 'Production'] / df.loc[mask, 'Area']
    
    # Normalize text fields
    df['State'] = df['State'].str.strip().str.title()
    df['District'] = df['District'].str.strip().str.title()
    df['Crop'] = df['Crop'].str.strip().str.title()
    df['Season'] = df['Season'].str.strip().str.title()
    
    # Extract numeric year from Year column (handles formats like "1997-98" or "1997")
    if df['Year'].dtype == 'object' or df['Year'].dtype == 'string':
        # Extract first 4 digits as the year
        df['Year'] = df['Year'].astype(str).str.extract(r'(\d{4})', expand=False).astype(int)
    else:
        df['Year'] = df['Year'].astype(int)
    
    # Remove outliers (yield > 50 tons/hectare is unrealistic for most crops)
    df = df[df['Yield'] <= 50]
    
    print(f"[DATA] ✓ Loaded {len(df):,} production records")
    print(f"[DATA]   Years: {df['Year'].min()} - {df['Year'].max()}")
    print(f"[DATA]   States: {df['State'].nunique()}")
    print(f"[DATA]   Crops: {df['Crop'].nunique()}")
    
    return df


def load_weather_data() -> pd.DataFrame:
    """
    Load and process NASA weather dataset.
    
    Expected columns: date, T2M (temperature), PRECTOTCORR (rainfall), etc.
    Groups by Year and Season to compute seasonal averages.
    
    Returns:
        DataFrame with seasonal weather aggregates
    """
    print("[DATA] Loading weather dataset...")
    
    df = pd.read_csv(WEATHER_CSV)
    
    # Normalize column names
    df.columns = df.columns.str.strip()
    
    # Check if date column exists and extract Year/Month
    date_col = next((col for col in df.columns if 'date' in col.lower()), None)
    
    if date_col:
        # Convert date to datetime and extract Year and Month
        df['date'] = pd.to_datetime(df[date_col], errors='coerce')
        df['Year'] = df['date'].dt.year
        df['Month'] = df['date'].dt.month
    else:
        # Check for required columns (flexible naming)
        year_col = next((col for col in df.columns if 'year' in col.lower()), None)
        
        if not year_col:
            raise ValueError("Weather dataset missing Year or date column")
        
        df = df.rename(columns={year_col: 'Year'})
        df['Year'] = pd.to_numeric(df['Year'], errors='coerce')
    
    # Map temperature and rainfall columns
    temp_col = next((col for col in df.columns if 'temp' in col.lower() or 't2m' in col.lower()), None)
    rain_col = next((col for col in df.columns if 'rain' in col.lower() or 'prec' in col.lower()), None)
    
    if temp_col:
        df = df.rename(columns={temp_col: 'Temperature'})
    if rain_col:
        df = df.rename(columns={rain_col: 'Rainfall'})
    
    # Convert to numeric
    if 'Temperature' in df.columns:
        df['Temperature'] = pd.to_numeric(df['Temperature'], errors='coerce')
    if 'Rainfall' in df.columns:
        df['Rainfall'] = pd.to_numeric(df['Rainfall'], errors='coerce')
    
    # Map months to seasons (Indian agricultural seasons)
    if 'Month' in df.columns:
        df['Month'] = pd.to_numeric(df['Month'], errors='coerce')
        
        def get_season(month):
            if month in [6, 7, 8, 9]:
                return 'Kharif'  # Monsoon season
            elif month in [10, 11, 12, 1, 2, 3]:
                return 'Rabi'  # Winter season
            else:
                return 'Summer'  # Summer season
        
        df['Season'] = df['Month'].apply(get_season)
    else:
        # If no month column, create a default season
        df['Season'] = 'Whole Year'
    
    # Group by Year and Season
    agg_dict = {}
    if 'Temperature' in df.columns:
        agg_dict['mean_temp_season'] = ('Temperature', 'mean')
    if 'Rainfall' in df.columns:
        agg_dict['total_rain_season'] = ('Rainfall', 'sum')
    
    if agg_dict:
        weather_seasonal = df.groupby(['Year', 'Season']).agg(**agg_dict).reset_index()
    else:
        weather_seasonal = df.groupby(['Year', 'Season']).size().reset_index(name='count')
    
    print(f"[DATA] ✓ Loaded {len(weather_seasonal):,} weather records")
    print(f"[DATA]   Years: {weather_seasonal['Year'].min()} - {weather_seasonal['Year'].max()}")
    
    return weather_seasonal


def load_soil_data() -> Dict[str, Dict[str, Tuple[float, float]]]:
    """
    Load soil dataset and compute optimal ranges per crop.
    
    Returns:
        Dictionary: {crop_name: {nutrient: (min, max), ...}}
    """
    print("[DATA] Loading soil dataset...")
    
    try:
        df = pd.read_excel(SOIL_XLSX)
    except Exception as e:
        print(f"[DATA] ⚠️ Could not load soil dataset: {e}")
        print("[DATA]   Using default optimal ranges")
        return get_default_soil_ranges()
    
    # Normalize column names
    df.columns = df.columns.str.strip()
    
    # Expected columns: N, P, K, pH, EC, OC, Crop (or label)
    crop_col = next((col for col in df.columns if 'crop' in col.lower() or 'label' in col.lower()), None)
    
    if not crop_col:
        print("[DATA] ⚠️ No crop column found in soil dataset")
        return get_default_soil_ranges()
    
    df = df.rename(columns={crop_col: 'Crop'})
    df['Crop'] = df['Crop'].str.strip().str.title()
    
    # Compute optimal ranges per crop
    soil_ranges = {}
    nutrients = ['N', 'P', 'K', 'ph', 'EC', 'OC']
    
    for crop in df['Crop'].unique():
        crop_data = df[df['Crop'] == crop]
        soil_ranges[crop] = {}
        
        for nutrient in nutrients:
            if nutrient in df.columns:
                values = pd.to_numeric(crop_data[nutrient], errors='coerce').dropna()
                if len(values) > 0:
                    # Use 10th and 90th percentile as optimal range
                    min_val = values.quantile(0.10)
                    max_val = values.quantile(0.90)
                    soil_ranges[crop][nutrient] = (min_val, max_val)
    
    print(f"[DATA] ✓ Loaded soil ranges for {len(soil_ranges)} crops")
    
    return soil_ranges


def get_default_soil_ranges() -> Dict[str, Dict[str, Tuple[float, float]]]:
    """
    Default optimal soil ranges for common crops.
    
    Returns:
        Dictionary with default ranges
    """
    return {
        'Wheat': {
            'N': (50, 120),
            'P': (20, 50),
            'K': (30, 80),
            'ph': (6.0, 7.5),
            'EC': (0.2, 1.0),
            'OC': (0.5, 1.5)
        },
        'Rice': {
            'N': (60, 150),
            'P': (25, 60),
            'K': (40, 100),
            'ph': (5.5, 7.0),
            'EC': (0.2, 1.2),
            'OC': (0.8, 2.0)
        },
        'Maize': {
            'N': (70, 140),
            'P': (30, 70),
            'K': (40, 90),
            'ph': (5.8, 7.5),
            'EC': (0.3, 1.5),
            'OC': (0.6, 1.8)
        },
        'Cotton': {
            'N': (40, 100),
            'P': (20, 50),
            'K': (30, 80),
            'ph': (6.0, 8.0),
            'EC': (0.3, 1.5),
            'OC': (0.5, 1.5)
        },
        'Sugarcane': {
            'N': (80, 180),
            'P': (30, 80),
            'K': (50, 120),
            'ph': (6.0, 7.5),
            'EC': (0.3, 2.0),
            'OC': (0.8, 2.5)
        },
        'Default': {
            'N': (50, 120),
            'P': (20, 50),
            'K': (30, 80),
            'ph': (6.0, 7.5),
            'EC': (0.2, 1.5),
            'OC': (0.5, 2.0)
        }
    }


def merge_datasets(production_df: pd.DataFrame, weather_df: pd.DataFrame) -> pd.DataFrame:
    """
    Merge production and weather datasets.
    
    Merges on: Year and Season
    
    Args:
        production_df: Production data
        weather_df: Weather data
        
    Returns:
        Merged DataFrame
    """
    print("[DATA] Merging production and weather datasets...")
    
    # Merge on Year and Season
    merged = production_df.merge(
        weather_df,
        on=['Year', 'Season'],
        how='left'
    )
    
    # Fill missing weather data with seasonal averages
    if 'mean_temp_season' in merged.columns:
        merged['mean_temp_season'] = merged.groupby('Season')['mean_temp_season'].transform(
            lambda x: x.fillna(x.mean())
        )
    
    if 'total_rain_season' in merged.columns:
        merged['total_rain_season'] = merged.groupby('Season')['total_rain_season'].transform(
            lambda x: x.fillna(x.mean())
        )
    
    print(f"[DATA] ✓ Merged dataset: {len(merged):,} records")
    
    return merged


def load_all_data() -> Tuple[pd.DataFrame, Dict[str, Dict[str, Tuple[float, float]]]]:
    """
    Load and merge all datasets.
    
    Returns:
        Tuple of (merged_df, soil_ranges)
    """
    print("\n" + "=" * 60)
    print("  Loading All Datasets")
    print("=" * 60)
    
    # Load individual datasets
    production_df = load_production_data()
    weather_df = load_weather_data()
    soil_ranges = load_soil_data()
    
    # Merge production and weather
    merged_df = merge_datasets(production_df, weather_df)
    
    print("\n" + "=" * 60)
    print("  Data Loading Complete")
    print("=" * 60)
    print(f"  Total records: {len(merged_df):,}")
    print(f"  Features: {len(merged_df.columns)}")
    print(f"  Soil ranges: {len(soil_ranges)} crops")
    print("=" * 60 + "\n")
    
    return merged_df, soil_ranges


if __name__ == "__main__":
    # Test data loading
    df, soil = load_all_data()
    print("\nDataset Preview:")
    print(df.head())
    print("\nDataset Info:")
    print(df.info())
    print("\nSoil Ranges Sample:")
    for crop in list(soil.keys())[:3]:
        print(f"\n{crop}:")
        for nutrient, (min_val, max_val) in soil[crop].items():
            print(f"  {nutrient}: {min_val:.2f} - {max_val:.2f}")
