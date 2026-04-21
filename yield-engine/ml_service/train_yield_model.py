"""
train_yield_model.py — Smart Yield Prediction Service
======================================================
Train XGBoost model for yield prediction using production + weather data.
"""

import pandas as pd
import numpy as np
from xgboost import XGBRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error
import pickle
import os

from ml_service.data_loader import load_all_data
from ml_service.feature_engineering import (
    create_features,
    encode_categorical,
    select_features,
    save_encoders
)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "ml_service")


def train_model(X_train, y_train, X_test, y_test):
    """
    Train XGBoost model.
    
    Args:
        X_train: Training features
        y_train: Training target
        X_test: Test features
        y_test: Test target
        
    Returns:
        Trained model
    """
    print("\n" + "=" * 60)
    print("  Training XGBoost Model")
    print("=" * 60)
    
    # XGBoost configuration
    model = XGBRegressor(
        n_estimators=200,
        max_depth=6,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        random_state=42,
        n_jobs=-1,
        verbosity=1
    )
    
    print("\n[TRAIN] Training model...")
    print(f"[TRAIN]   Training samples: {len(X_train):,}")
    print(f"[TRAIN]   Test samples: {len(X_test):,}")
    print(f"[TRAIN]   Features: {X_train.shape[1]}")
    
    # Train model
    model.fit(
        X_train, y_train,
        eval_set=[(X_test, y_test)],
        verbose=False
    )
    
    print("[TRAIN] ✓ Model training complete!")
    
    return model


def evaluate_model(model, X_train, y_train, X_test, y_test):
    """
    Evaluate model performance.
    
    Args:
        model: Trained model
        X_train: Training features
        y_train: Training target
        X_test: Test features
        y_test: Test target
    """
    print("\n" + "=" * 60)
    print("  Model Evaluation")
    print("=" * 60)
    
    # Training predictions
    y_train_pred = model.predict(X_train)
    train_r2 = r2_score(y_train, y_train_pred)
    train_mae = mean_absolute_error(y_train, y_train_pred)
    train_rmse = np.sqrt(mean_squared_error(y_train, y_train_pred))
    
    # Test predictions
    y_test_pred = model.predict(X_test)
    test_r2 = r2_score(y_test, y_test_pred)
    test_mae = mean_absolute_error(y_test, y_test_pred)
    test_rmse = np.sqrt(mean_squared_error(y_test, y_test_pred))
    
    print("\n[EVAL] Training Set:")
    print(f"[EVAL]   R² Score: {train_r2:.4f}")
    print(f"[EVAL]   MAE:      {train_mae:.4f} tons/hectare")
    print(f"[EVAL]   RMSE:     {train_rmse:.4f} tons/hectare")
    
    print("\n[EVAL] Test Set:")
    print(f"[EVAL]   R² Score: {test_r2:.4f}")
    print(f"[EVAL]   MAE:      {test_mae:.4f} tons/hectare")
    print(f"[EVAL]   RMSE:     {test_rmse:.4f} tons/hectare")
    
    # Feature importance
    print("\n[EVAL] Top 10 Feature Importances:")
    feature_importance = pd.DataFrame({
        'feature': X_train.columns,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    for idx, row in feature_importance.head(10).iterrows():
        print(f"[EVAL]   {row['feature']:30s}: {row['importance']:.4f}")
    
    print("\n" + "=" * 60)
    
    return {
        'train_r2': train_r2,
        'train_mae': train_mae,
        'train_rmse': train_rmse,
        'test_r2': test_r2,
        'test_mae': test_mae,
        'test_rmse': test_rmse
    }


def save_model(model):
    """
    Save trained model to disk.
    
    Args:
        model: Trained model
    """
    print("\n[SAVE] Saving model...")
    
    os.makedirs(MODELS_DIR, exist_ok=True)
    
    model_path = os.path.join(MODELS_DIR, "yield_model.pkl")
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
    
    print(f"[SAVE] ✓ Model saved to {model_path}")


def main():
    """
    Main training pipeline.
    """
    print("\n" + "╔" + "=" * 58 + "╗")
    print("║     Smart Yield Prediction Service - Model Training      ║")
    print("╚" + "=" * 58 + "╝")
    
    # Step 1: Load data
    df, soil_ranges = load_all_data()
    
    # Step 2: Create features
    print("\n" + "=" * 60)
    print("  Feature Engineering")
    print("=" * 60)
    df = create_features(df)
    
    # Step 3: Encode categorical variables
    df, encoders = encode_categorical(df, fit=True)
    
    # Step 4: Select features
    X, y, feature_columns = select_features(df, target_col='Yield')
    
    # Step 5: Train-test split
    print("\n" + "=" * 60)
    print("  Train-Test Split")
    print("=" * 60)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y,
        test_size=0.2,
        random_state=42
    )
    print(f"[SPLIT] Training set: {len(X_train):,} samples ({len(X_train)/len(X)*100:.1f}%)")
    print(f"[SPLIT] Test set:     {len(X_test):,} samples ({len(X_test)/len(X)*100:.1f}%)")
    
    # Step 6: Train model
    model = train_model(X_train, y_train, X_test, y_test)
    
    # Step 7: Evaluate model
    metrics = evaluate_model(model, X_train, y_train, X_test, y_test)
    
    # Step 8: Save model and encoders
    save_model(model)
    save_encoders(encoders, feature_columns)
    
    # Summary
    print("\n" + "╔" + "=" * 58 + "╗")
    print("║              Training Complete - Summary                  ║")
    print("╚" + "=" * 58 + "╝")
    print(f"\n  Model Performance:")
    print(f"    Test R² Score:  {metrics['test_r2']:.4f}")
    print(f"    Test MAE:       {metrics['test_mae']:.4f} tons/hectare")
    print(f"    Test RMSE:      {metrics['test_rmse']:.4f} tons/hectare")
    print(f"\n  Files Saved:")
    print(f"    - yield_model.pkl")
    print(f"    - encoders.pkl")
    print(f"    - feature_columns.pkl")
    print(f"\n  Model is ready for production use!")
    print("\n" + "=" * 60 + "\n")


if __name__ == "__main__":
    main()
