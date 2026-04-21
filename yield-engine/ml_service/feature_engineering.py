"""
feature_engineering.py — Smart Yield Prediction Service
========================================================
Feature engineering and encoding for yield prediction model.
"""

import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder
import pickle
import os
from typing import Tuple, Dict, List

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "ml_service")


def create_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Create additional features from raw data.
    
    Args:
        df: Input DataFrame
        
    Returns:
        DataFrame with additional features
    """
    print("[FEATURES] Creating additional features...")
    
    df = df.copy()
    
    # Area-based features
    if 'Area' in df.columns:
        df['log_area'] = np.log1p(df['Area'])
        df['area_squared'] = df['Area'] ** 2
    
    # Temperature-based features
    if 'mean_temp_season' in df.columns:
        df['temp_squared'] = df['mean_temp_season'] ** 2
        df['temp_optimal_deviation'] = np.abs(df['mean_temp_season'] - 25)  # 25°C optimal
    
    # Rainfall-based features
    if 'total_rain_season' in df.columns:
        df['log_rainfall'] = np.log1p(df['total_rain_season'])
        df['rainfall_squared'] = df['total_rain_season'] ** 2
    
    # Interaction features
    if 'mean_temp_season' in df.columns and 'total_rain_season' in df.columns:
        df['temp_rain_interaction'] = df['mean_temp_season'] * df['total_rain_season']
    
    # Year-based features (trend)
    if 'Year' in df.columns:
        df['years_since_2000'] = df['Year'] - 2000
    
    print(f"[FEATURES] ✓ Created {len(df.columns)} total features")
    
    return df


def encode_categorical(
    df: pd.DataFrame,
    encoders: Dict[str, LabelEncoder] = None,
    fit: bool = True
) -> Tuple[pd.DataFrame, Dict[str, LabelEncoder]]:
    """
    Encode categorical variables.
    
    Args:
        df: Input DataFrame
        encoders: Pre-fitted encoders (for prediction)
        fit: Whether to fit new encoders
        
    Returns:
        Tuple of (encoded_df, encoders_dict)
    """
    print("[FEATURES] Encoding categorical variables...")
    
    df = df.copy()
    categorical_cols = ['Crop', 'District', 'Season', 'State']
    
    if encoders is None:
        encoders = {}
    
    for col in categorical_cols:
        if col in df.columns:
            if fit:
                # Fit new encoder
                le = LabelEncoder()
                df[f'{col}_encoded'] = le.fit_transform(df[col].astype(str))
                encoders[col] = le
                print(f"[FEATURES]   {col}: {len(le.classes_)} unique values")
            else:
                # Use existing encoder
                if col in encoders:
                    le = encoders[col]
                    # Handle unseen categories
                    df[f'{col}_encoded'] = df[col].astype(str).apply(
                        lambda x: le.transform([x])[0] if x in le.classes_ else -1
                    )
                else:
                    print(f"[FEATURES]   ⚠️ No encoder found for {col}")
    
    print(f"[FEATURES] ✓ Encoded {len(categorical_cols)} categorical features")
    
    return df, encoders


def select_features(df: pd.DataFrame, target_col: str = 'Yield') -> Tuple[pd.DataFrame, pd.Series, List[str]]:
    """
    Select features for model training.
    
    Args:
        df: Input DataFrame
        target_col: Target column name
        
    Returns:
        Tuple of (X, y, feature_columns)
    """
    print("[FEATURES] Selecting features for model...")
    
    # Define feature columns
    feature_cols = [
        'Crop_encoded',
        'District_encoded',
        'Season_encoded',
        'State_encoded',
        'Area',
        'log_area',
        'mean_temp_season',
        'temp_squared',
        'temp_optimal_deviation',
        'total_rain_season',
        'log_rainfall',
        'rainfall_squared',
        'temp_rain_interaction',
        'years_since_2000'
    ]
    
    # Filter to only available columns
    available_cols = [col for col in feature_cols if col in df.columns]
    
    # Remove rows with missing values in selected features or target
    df_clean = df[available_cols + [target_col]].dropna()
    
    X = df_clean[available_cols]
    y = df_clean[target_col]
    
    print(f"[FEATURES] ✓ Selected {len(available_cols)} features")
    print(f"[FEATURES]   Training samples: {len(X):,}")
    print(f"[FEATURES]   Features: {available_cols}")
    
    return X, y, available_cols


def save_encoders(encoders: Dict[str, LabelEncoder], feature_columns: List[str]) -> None:
    """
    Save encoders and feature columns to disk.
    
    Args:
        encoders: Dictionary of label encoders
        feature_columns: List of feature column names
    """
    print("[FEATURES] Saving encoders and feature columns...")
    
    os.makedirs(MODELS_DIR, exist_ok=True)
    
    # Save encoders
    encoders_path = os.path.join(MODELS_DIR, "encoders.pkl")
    with open(encoders_path, 'wb') as f:
        pickle.dump(encoders, f)
    print(f"[FEATURES] ✓ Saved encoders to {encoders_path}")
    
    # Save feature columns
    features_path = os.path.join(MODELS_DIR, "feature_columns.pkl")
    with open(features_path, 'wb') as f:
        pickle.dump(feature_columns, f)
    print(f"[FEATURES] ✓ Saved feature columns to {features_path}")


def load_encoders() -> Tuple[Dict[str, LabelEncoder], List[str]]:
    """
    Load encoders and feature columns from disk.
    
    Returns:
        Tuple of (encoders, feature_columns)
    """
    encoders_path = os.path.join(MODELS_DIR, "encoders.pkl")
    features_path = os.path.join(MODELS_DIR, "feature_columns.pkl")
    
    with open(encoders_path, 'rb') as f:
        encoders = pickle.load(f)
    
    with open(features_path, 'rb') as f:
        feature_columns = pickle.load(f)
    
    return encoders, feature_columns


def prepare_input_features(
    crop: str,
    district: str,
    season: str,
    state: str,
    area: float,
    temperature: float,
    rainfall: float,
    encoders: Dict[str, LabelEncoder],
    feature_columns: List[str]
) -> pd.DataFrame:
    """
    Prepare input features for prediction.
    
    Args:
        crop: Crop name
        district: District name
        season: Season name
        state: State name
        area: Area in hectares
        temperature: Mean temperature
        rainfall: Total rainfall
        encoders: Label encoders
        feature_columns: Feature column names
        
    Returns:
        DataFrame with prepared features
    """
    # Create input dictionary
    input_data = {
        'Crop': crop,
        'District': district,
        'Season': season,
        'State': state,
        'Area': area,
        'mean_temp_season': temperature,
        'total_rain_season': rainfall,
        'Year': 2024  # Current year for trend feature
    }
    
    # Create DataFrame
    df = pd.DataFrame([input_data])
    
    # Create features
    df = create_features(df)
    
    # Encode categorical
    df, _ = encode_categorical(df, encoders=encoders, fit=False)
    
    # Select only required features
    X = pd.DataFrame()
    for col in feature_columns:
        if col in df.columns:
            X[col] = df[col]
        else:
            # Fill missing features with 0
            X[col] = 0
    
    return X


if __name__ == "__main__":
    # Test feature engineering
    from data_loader import load_all_data
    
    df, soil = load_all_data()
    
    # Create features
    df = create_features(df)
    
    # Encode categorical
    df, encoders = encode_categorical(df, fit=True)
    
    # Select features
    X, y, feature_cols = select_features(df)
    
    print("\nFeature Matrix Shape:", X.shape)
    print("\nTarget Shape:", y.shape)
    print("\nFeature Columns:", feature_cols)
    
    # Save encoders
    save_encoders(encoders, feature_cols)
    print("\n✓ Feature engineering test complete!")
