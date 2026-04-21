"""
NDVI-Enhanced Price Forecasting Model
Integrates satellite NDVI data with existing price features
"""

import os
import glob
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from xgboost import XGBRegressor
import joblib
import warnings
warnings.filterwarnings('ignore')

# Import base model for reuse
from price_model_advanced import AdvancedPriceModel


class NDVIEnhancedPriceModel(AdvancedPriceModel):
    """
    Enhanced price model with NDVI features
    Inherits from AdvancedPriceModel and adds NDVI integration
    """
    
    def __init__(self, data_dir='data', model_dir='models'):
        super().__init__(data_dir, model_dir)
        self.ndvi_data = None
        
    def load_ndvi_data(self):
        """Load historical NDVI data"""
        print("\nLoading NDVI data...")
        ndvi_dir = os.path.join(self.data_dir, 'ndvi_historical')
        
        if not os.path.exists(ndvi_dir):
            print(f"⚠️  NDVI directory not found: {ndvi_dir}")
            print("⚠️  Will use fallback NDVI values")
            return None
        
        csv_files = glob.glob(os.path.join(ndvi_dir, '*_ndvi.csv'))
        
        if not csv_files:
            print(f"⚠️  No NDVI CSV files found in {ndvi_dir}")
            print("⚠️  Will use fallback NDVI values")
            return None
        
        print(f"Found {len(csv_files)} NDVI files")
        
        dfs = []
        for file in csv_files:
            try:
                df = pd.read_csv(file)
                dfs.append(df)
                print(f"  {os.path.basename(file)}: {len(df)} records")
            except Exception as e:
                print(f"  Error loading {file}: {e}")
        
        if dfs:
            ndvi_data = pd.concat(dfs, ignore_index=True)
            ndvi_data['Date'] = pd.to_datetime(ndvi_data['Date'])
            print(f"Total NDVI records: {len(ndvi_data)}")
            return ndvi_data
        else:
            return None
    
    def merge_ndvi_features(self, data, ndvi_data):
        """Merge NDVI features into price data"""
        print("\nMerging NDVI features...")
        
        if ndvi_data is None:
            print("⚠️  No NDVI data available, using fallback values")
            # Add fallback NDVI columns
            data['mean_ndvi'] = 0.60  # Default moderate NDVI
            data['vegetation_coverage'] = 70.0
            data['ndvi_lag30'] = 0.60
            data['ndvi_lag60'] = 0.60
            data['ndvi_trend'] = 0.0
            return data
        
        # Merge on Date + Commodity + Market
        data = data.merge(
            ndvi_data[['Date', 'Commodity', 'Market', 'mean_ndvi', 'vegetation_coverage']],
            on=['Date', 'Commodity', 'Market'],
            how='left'
        )
        
        # Fill missing NDVI with commodity-specific defaults
        commodity_ndvi_defaults = {
            'Onion': 0.55, 'Tomato': 0.60, 'Potato': 0.58,
            'Wheat': 0.70, 'Rice': 0.72, 'Maize': 0.68,
            'Gram': 0.55, 'Soybean': 0.65, 'Tur': 0.60
        }
        
        for commodity, default_ndvi in commodity_ndvi_defaults.items():
            mask = (data['Commodity'] == commodity) & (data['mean_ndvi'].isna())
            data.loc[mask, 'mean_ndvi'] = default_ndvi
            data.loc[mask, 'vegetation_coverage'] = 70.0
        
        # Fill any remaining NaN with overall median
        data['mean_ndvi'] = data['mean_ndvi'].fillna(data['mean_ndvi'].median())
        data['vegetation_coverage'] = data['vegetation_coverage'].fillna(70.0)
        
        # Create NDVI lag features
        print("Creating NDVI lag and trend features...")
        data = data.sort_values(['Commodity', 'Market', 'Date'])
        
        data['ndvi_lag30'] = data.groupby(['Commodity', 'Market'])['mean_ndvi'].shift(30)
        data['ndvi_lag60'] = data.groupby(['Commodity', 'Market'])['mean_ndvi'].shift(60)
        
        # Fill initial lags with current NDVI
        data['ndvi_lag30'] = data['ndvi_lag30'].fillna(data['mean_ndvi'])
        data['ndvi_lag60'] = data['ndvi_lag60'].fillna(data['mean_ndvi'])
        
        # Create NDVI trend (30-day change)
        data['ndvi_trend'] = data['mean_ndvi'] - data['ndvi_lag30']
        
        print(f"NDVI features merged. Records: {len(data)}")
        print(f"Mean NDVI: {data['mean_ndvi'].mean():.4f}")
        print(f"NDVI range: {data['mean_ndvi'].min():.4f} to {data['mean_ndvi'].max():.4f}")
        
        return data
    
    def train_model(self, n_vegetables=10):
        """Train NDVI-enhanced XGBoost model"""
        print("=" * 70)
        print("NDVI-ENHANCED PRICE FORECASTING MODEL TRAINING")
        print("(Weather + Season + Production + NDVI Features)")
        print("=" * 70)
        
        # Load base price data
        data = self.load_maharashtra_data()
        
        # Select top commodities
        data = self.select_top_commodities(data, n_vegetables=n_vegetables)
        
        # Load additional data sources
        weather_monthly = self.load_weather_data()
        season_map = self.load_crop_calendar()
        production_data = self.load_production_data()
        
        # Load NDVI data
        self.ndvi_data = self.load_ndvi_data()
        
        # Merge all features
        data = self.merge_weather_features(data, weather_monthly)
        data = self.merge_season_features(data, season_map)
        data = self.merge_production_features(data, production_data)
        data = self.merge_ndvi_features(data, self.ndvi_data)  # NEW: NDVI features
        
        # Create grouped features (lag, rolling)
        data = self.create_grouped_features(data)
        
        # Encode categorical variables
        data = self.encode_categorical(data)
        
        # Store grouped data for predictions
        self.grouped_data = data.groupby(['Commodity', 'Market']).tail(30)
        
        # Store weather cache
        self.weather_cache = data.groupby(['Commodity', 'Market']).tail(1)[
            ['Commodity', 'Market', 'rain_last_7', 'rain_last_30', 'temp_last_7', 'temp_last_30']
        ].set_index(['Commodity', 'Market']).to_dict('index')
        
        # Define features and target (21 features total)
        self.feature_columns = [
            # Existing features (16)
            'lag7', 'lag30', 'roll7', 'roll30',
            'Arrivals', 'arrival_lag7',
            'month', 'day_of_year',
            'commodity_encoded', 'market_encoded',
            'rain_last_7', 'rain_last_30',
            'temp_last_7', 'temp_last_30',
            'season_encoded',
            'production_growth_rate',
            # NEW: NDVI features (5)
            'mean_ndvi',
            'ndvi_lag30',
            'ndvi_lag60',
            'ndvi_trend',
            'vegetation_coverage'
        ]
        
        X = data[self.feature_columns]
        y = data['Modal_Price']
        
        print(f"\nTotal training samples: {len(X)}")
        print(f"Total features: {len(self.feature_columns)}")
        print(f"  - Existing features: 16")
        print(f"  - NDVI features: 5")
        
        # Train-test split (temporal split)
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, shuffle=False
        )
        
        print(f"Training set: {len(X_train)}, Test set: {len(X_test)}")
        
        # Train XGBoost model
        self.model = XGBRegressor(
            n_estimators=200,
            max_depth=7,
            learning_rate=0.05,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42,
            n_jobs=-1
        )
        
        print("\nTraining NDVI-enhanced model...")
        self.model.fit(X_train, y_train)
        
        # Evaluate
        y_pred = self.model.predict(X_test)
        mae = mean_absolute_error(y_test, y_pred)
        rmse = np.sqrt(mean_squared_error(y_test, y_pred))
        r2 = r2_score(y_test, y_pred)
        
        print(f"\n{'='*70}")
        print("MODEL PERFORMANCE")
        print(f"{'='*70}")
        print(f"MAE:  {mae:.2f} ₹")
        print(f"RMSE: {rmse:.2f} ₹")
        print(f"R² Score: {r2:.4f}")
        
        # Compare with baseline
        baseline_r2 = 0.8255
        advanced_r2 = 0.8366
        
        print(f"\n{'='*70}")
        print("COMPARISON WITH BASELINES")
        print(f"{'='*70}")
        print(f"Baseline Model (16 features):  R² = {baseline_r2:.4f}")
        print(f"Advanced Model (16 features):  R² = {advanced_r2:.4f}")
        print(f"NDVI-Enhanced (21 features):   R² = {r2:.4f}")
        
        if r2 > advanced_r2:
            improvement = ((r2 - advanced_r2) / advanced_r2) * 100
            print(f"\n✅ IMPROVEMENT: R² improved by {improvement:.2f}% over advanced model!")
        elif r2 > baseline_r2:
            improvement = ((r2 - baseline_r2) / baseline_r2) * 100
            print(f"\n✅ IMPROVEMENT: R² improved by {improvement:.2f}% over baseline!")
        else:
            print(f"\n⚠️  WARNING: R² did not improve. NDVI data may be insufficient.")
        
        # Feature importance
        feature_importance = pd.DataFrame({
            'feature': self.feature_columns,
            'importance': self.model.feature_importances_
        }).sort_values('importance', ascending=False)
        
        print(f"\nTop 15 Important Features:")
        for idx, row in feature_importance.head(15).iterrows():
            marker = "⭐" if row['feature'] in ['mean_ndvi', 'ndvi_lag30', 'ndvi_lag60', 'ndvi_trend', 'vegetation_coverage'] else "  "
            print(f"{marker} {row['feature']:25s}: {row['importance']:.4f}")
        
        # NDVI feature contribution
        ndvi_features = ['mean_ndvi', 'ndvi_lag30', 'ndvi_lag60', 'ndvi_trend', 'vegetation_coverage']
        ndvi_importance = feature_importance[feature_importance['feature'].isin(ndvi_features)]
        total_ndvi_contribution = ndvi_importance['importance'].sum()
        
        print(f"\n{'='*70}")
        print("NDVI FEATURE CONTRIBUTION")
        print(f"{'='*70}")
        print(f"Total NDVI contribution: {total_ndvi_contribution:.4f} ({total_ndvi_contribution*100:.1f}%)")
        
        for idx, row in ndvi_importance.iterrows():
            print(f"  {row['feature']:25s}: {row['importance']:.4f}")
        
        return self.model
    
    def save_model(self):
        """Save NDVI-enhanced model"""
        os.makedirs(self.model_dir, exist_ok=True)
        
        model_path = os.path.join(self.model_dir, 'price_model_ndvi.pkl')
        features_path = os.path.join(self.model_dir, 'ndvi_feature_columns.pkl')
        commodity_encoder_path = os.path.join(self.model_dir, 'ndvi_commodity_encoder.pkl')
        market_encoder_path = os.path.join(self.model_dir, 'ndvi_market_encoder.pkl')
        season_encoder_path = os.path.join(self.model_dir, 'ndvi_season_encoder.pkl')
        grouped_data_path = os.path.join(self.model_dir, 'ndvi_grouped_data.pkl')
        weather_cache_path = os.path.join(self.model_dir, 'ndvi_weather_cache.pkl')
        top_commodities_path = os.path.join(self.model_dir, 'ndvi_top_commodities.pkl')
        
        joblib.dump(self.model, model_path)
        joblib.dump(self.feature_columns, features_path)
        joblib.dump(self.commodity_encoder, commodity_encoder_path)
        joblib.dump(self.market_encoder, market_encoder_path)
        joblib.dump(self.season_encoder, season_encoder_path)
        joblib.dump(self.grouped_data, grouped_data_path)
        joblib.dump(self.weather_cache, weather_cache_path)
        joblib.dump(self.top_commodities, top_commodities_path)
        
        print(f"\n{'='*70}")
        print("NDVI-ENHANCED MODEL SAVED")
        print(f"{'='*70}")
        print(f"Model: {model_path}")
        print(f"Features: 21 (16 existing + 5 NDVI)")
        print(f"Encoders: commodity, market, season")
    
    def load_model(self):
        """Load NDVI-enhanced model"""
        model_path = os.path.join(self.model_dir, 'price_model_ndvi.pkl')
        features_path = os.path.join(self.model_dir, 'ndvi_feature_columns.pkl')
        commodity_encoder_path = os.path.join(self.model_dir, 'ndvi_commodity_encoder.pkl')
        market_encoder_path = os.path.join(self.model_dir, 'ndvi_market_encoder.pkl')
        season_encoder_path = os.path.join(self.model_dir, 'ndvi_season_encoder.pkl')
        grouped_data_path = os.path.join(self.model_dir, 'ndvi_grouped_data.pkl')
        weather_cache_path = os.path.join(self.model_dir, 'ndvi_weather_cache.pkl')
        top_commodities_path = os.path.join(self.model_dir, 'ndvi_top_commodities.pkl')
        
        self.model = joblib.load(model_path)
        self.feature_columns = joblib.load(features_path)
        self.commodity_encoder = joblib.load(commodity_encoder_path)
        self.market_encoder = joblib.load(market_encoder_path)
        self.season_encoder = joblib.load(season_encoder_path)
        self.grouped_data = joblib.load(grouped_data_path)
        self.weather_cache = joblib.load(weather_cache_path)
        self.top_commodities = joblib.load(top_commodities_path)
        
        print(f"NDVI-enhanced model loaded from {model_path}")
    
    def predict_next_90_days(self, mandi, commodity):
        """
        Override parent method to add NDVI features
        Predict next 90 days with NDVI features (uses fallback values)
        """
        if self.model is None:
            self.load_model()
        
        # Validate commodity
        if commodity not in self.top_commodities:
            raise ValueError(f"Commodity '{commodity}' not supported. Available: {self.top_commodities}")
        
        if commodity not in self.commodity_encoder.classes_:
            raise ValueError(f"Commodity '{commodity}' not found in trained data")
        
        if mandi not in self.market_encoder.classes_:
            raise ValueError(f"Market '{mandi}' not found. Available: {list(self.market_encoder.classes_)}")
        
        # Encode commodity and market
        commodity_encoded = self.commodity_encoder.transform([commodity])[0]
        market_encoded = self.market_encoder.transform([mandi])[0]
        
        # Get last 30 days data
        group_data = self.grouped_data[
            (self.grouped_data['Commodity'] == commodity) & 
            (self.grouped_data['Market'] == mandi)
        ].sort_values('Date')
        
        if len(group_data) == 0:
            raise ValueError(f"No historical data found for {commodity} in {mandi}")
        
        # Get the last known data point
        last_row = group_data.iloc[-1]
        current_date = last_row['Date']
        
        # Initialize prediction variables
        recent_prices = group_data['Modal_Price'].tail(30).tolist()
        recent_arrivals = group_data['Arrivals'].tail(30).tolist()
        
        # Get weather cache
        cache_key = (commodity, mandi)
        if cache_key in self.weather_cache:
            weather_data = self.weather_cache[cache_key]
            rain_last_7 = weather_data['rain_last_7']
            rain_last_30 = weather_data['rain_last_30']
            temp_last_7 = weather_data['temp_last_7']
            temp_last_30 = weather_data['temp_last_30']
        else:
            rain_last_7 = rain_last_30 = 50.0
            temp_last_7 = temp_last_30 = 25.0
        
        # Get production growth rate
        production_growth = last_row.get('production_growth_rate', 0)
        
        # NDVI fallback values (since we don't have real NDVI data yet)
        ndvi_defaults = {
            'Onion': 0.55, 'Tomato': 0.60, 'Potato': 0.58,
            'Wheat': 0.70, 'Rice': 0.72, 'Maize': 0.68,
            'Gram': 0.55, 'Soybean': 0.65, 'Tur': 0.60
        }
        mean_ndvi = ndvi_defaults.get(commodity, 0.60)
        
        predictions = []
        
        for day in range(1, 91):
            # Calculate next date
            next_date = current_date + timedelta(days=day)
            next_month = next_date.month
            
            # Get season
            try:
                season_data = group_data[group_data['Month'] == next_month]
                if len(season_data) > 0:
                    season_encoded = season_data.iloc[0]['season_encoded']
                else:
                    season_encoded = 0
            except:
                season_encoded = 0
            
            # Prepare features (21 features including NDVI)
            features = {
                # Existing features (16)
                'lag7': recent_prices[-7] if len(recent_prices) >= 7 else recent_prices[-1],
                'lag30': recent_prices[-30] if len(recent_prices) >= 30 else recent_prices[0],
                'roll7': np.mean(recent_prices[-7:]) if len(recent_prices) >= 7 else np.mean(recent_prices),
                'roll30': np.mean(recent_prices[-30:]) if len(recent_prices) >= 30 else np.mean(recent_prices),
                'Arrivals': recent_arrivals[-1] if recent_arrivals else 0,
                'arrival_lag7': recent_arrivals[-7] if len(recent_arrivals) >= 7 else (recent_arrivals[0] if recent_arrivals else 0),
                'month': next_month,
                'day_of_year': next_date.timetuple().tm_yday,
                'commodity_encoded': commodity_encoded,
                'market_encoded': market_encoded,
                'rain_last_7': rain_last_7,
                'rain_last_30': rain_last_30,
                'temp_last_7': temp_last_7,
                'temp_last_30': temp_last_30,
                'season_encoded': season_encoded,
                'production_growth_rate': production_growth,
                # NDVI features (5) - using fallback values
                'mean_ndvi': mean_ndvi,
                'ndvi_lag30': mean_ndvi,
                'ndvi_lag60': mean_ndvi,
                'ndvi_trend': 0.0,
                'vegetation_coverage': 70.0
            }
            
            # Create feature vector
            X = pd.DataFrame([features])[self.feature_columns]
            
            # Predict
            predicted_price = self.model.predict(X)[0]
            predicted_price = max(predicted_price, 0)
            
            # Store prediction
            predictions.append({
                'date': next_date.strftime('%Y-%m-%d'),
                'predicted_price': round(float(predicted_price), 2)
            })
            
            # Update recent prices
            recent_prices.append(predicted_price)
            if len(recent_prices) > 30:
                recent_prices.pop(0)
        
        return predictions


def predict_next_90_days_ndvi(mandi, commodity):
    """Convenience function for NDVI-enhanced predictions"""
    model = NDVIEnhancedPriceModel(data_dir='../data', model_dir='models')
    return model.predict_next_90_days(mandi, commodity)


def get_supported_commodities_ndvi():
    """Get list of supported commodities"""
    model = NDVIEnhancedPriceModel()
    model.load_model()
    return model.top_commodities


def get_supported_markets_ndvi():
    """Get list of supported markets"""
    model = NDVIEnhancedPriceModel()
    model.load_model()
    return list(model.market_encoder.classes_)


if __name__ == '__main__':
    print("=" * 70)
    print("NDVI-ENHANCED PRICE FORECASTING MODEL")
    print("Satellite NDVI + Weather + Season + Production Features")
    print("=" * 70)
    
    model = NDVIEnhancedPriceModel()
    
    # Train model
    model.train_model(n_vegetables=10)
    
    # Save model
    model.save_model()
    
    print("\n" + "=" * 70)
    print("NDVI-ENHANCED MODEL TRAINING COMPLETE")
    print("=" * 70)
    print("\nModel saved as: models/price_model_ndvi.pkl")
    print("Features: 21 (16 existing + 5 NDVI)")
    print("\nNDVI Features Added:")
    print("  1. mean_ndvi - Current vegetation health")
    print("  2. ndvi_lag30 - NDVI 30 days ago")
    print("  3. ndvi_lag60 - NDVI 60 days ago")
    print("  4. ndvi_trend - 30-day NDVI change")
    print("  5. vegetation_coverage - Vegetated area percentage")
