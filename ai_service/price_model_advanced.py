"""
Advanced Multi-Commodity Price Forecasting Model
Includes weather, season, and production features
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


class AdvancedPriceModel:
    def __init__(self, data_dir='data', model_dir='models'):
        self.data_dir = data_dir
        self.model_dir = model_dir
        self.model = None
        self.feature_columns = None
        self.commodity_encoder = None
        self.market_encoder = None
        self.season_encoder = None
        self.top_commodities = None
        self.grouped_data = None
        self.weather_cache = None
        
    def normalize_commodity_names(self, data):
        """Normalize commodity names to standard format"""
        commodity_mapping = {
            'Paddy': 'Rice',
            'Paddy (Dhan)(Common)': 'Rice',
            'Paddy (Dhan)(Basmati)': 'Rice',
            'Wheat (Local)': 'Wheat',
            'Wheat (Deshi)': 'Wheat',
            'Maize (Yellow)': 'Maize',
            'Maize (White)': 'Maize',
            'Bengal Gram (Gram)(Whole)': 'Gram',
            'Gram (Whole)': 'Gram',
            'Bengal Gram Dal (Chana Dal)': 'Gram',
            'Soyabean': 'Soybean',
            'Tur (Arhar)': 'Tur',
            'Tur Dal': 'Tur',
            'Bajra (Pearl Millet/Cumbu)': 'Bajra',
            'Jowar (Sorghum)': 'Jowar'
        }
        
        data['Commodity'] = data['Commodity'].replace(commodity_mapping)
        return data
    
    def load_maharashtra_data(self):
        """Load base price data for Maharashtra (Mumbai & Pune region)"""
        csv_files = sorted(glob.glob(os.path.join(self.data_dir, 'price_forecasting', '*.csv')))
        
        # Focus on recent years (2015 onwards)
        recent_files = [f for f in csv_files if any(year in f for year in 
                       ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025'])]
        
        print(f"Loading Maharashtra data from {len(recent_files)} files...")
        dfs = []
        
        for file in recent_files:
            try:
                chunks = []
                for chunk in pd.read_csv(file, chunksize=100000):
                    mh = chunk[chunk['State'] == 'Maharashtra']
                    mh = mh[mh['District'].str.contains('Mumbai|Pune', case=False, na=False)]
                    
                    if len(mh) > 0:
                        chunks.append(mh)
                
                if chunks:
                    df = pd.concat(chunks, ignore_index=True)
                    dfs.append(df)
                    print(f"  {os.path.basename(file)}: {len(df)} records")
            except Exception as e:
                print(f"Error loading {file}: {e}")
        
        data = pd.concat(dfs, ignore_index=True)
        
        # Normalize column names
        data.rename(columns={'Arrival_Date': 'Date', 'arrival_date': 'Date'}, inplace=True)
        
        # Convert Date to datetime
        data['Date'] = pd.to_datetime(data['Date'], errors='coerce')
        data = data.dropna(subset=['Date'])
        
        # Add Year and Month columns
        data['Year'] = data['Date'].dt.year
        data['Month'] = data['Date'].dt.month
        
        # Convert Modal_Price to numeric
        data['Modal_Price'] = pd.to_numeric(data['Modal_Price'], errors='coerce')
        data = data.dropna(subset=['Modal_Price'])
        
        # Handle Arrivals
        if 'Arrivals' in data.columns:
            data['Arrivals'] = pd.to_numeric(data['Arrivals'], errors='coerce').fillna(0)
        else:
            data['Arrivals'] = 0
        
        # Sort by date
        data = data.sort_values(['Commodity', 'Market', 'Date']).reset_index(drop=True)
        
        print(f"Total Maharashtra records: {len(data)}")
        return data

    def load_weather_data(self):
        """Load and aggregate weather data"""
        print("\nLoading weather data...")
        weather_file = os.path.join(self.data_dir, 'nasa_power_weather_2005_2024.csv')
        
        weather = pd.read_csv(weather_file)
        weather['date'] = pd.to_datetime(weather['date'])
        weather['Year'] = weather['date'].dt.year
        weather['Month'] = weather['date'].dt.month
        
        # Aggregate by Year + Month
        weather_monthly = weather.groupby(['Year', 'Month']).agg({
            'PRECTOTCORR': 'sum',      # Total rainfall
            'T2M': 'mean',              # Average temperature
            'RH2M': 'mean'              # Average humidity
        }).reset_index()
        
        weather_monthly.rename(columns={
            'PRECTOTCORR': 'rain_monthly_total',
            'T2M': 'temp_monthly_avg',
            'RH2M': 'humidity_monthly_avg'
        }, inplace=True)
        
        print(f"Weather data aggregated: {len(weather_monthly)} month records")
        return weather_monthly
    
    def load_crop_calendar(self):
        """Load crop calendar for season mapping"""
        print("\nLoading crop calendar...")
        calendar_file = os.path.join(self.data_dir, 'CROP_CALENDAR_COMPLETE.csv')
        
        calendar = pd.read_csv(calendar_file)
        
        # Normalize crop names
        calendar['CROP'] = calendar['CROP'].str.title()
        calendar['CROP'] = calendar['CROP'].replace({
            'Paddy': 'Rice',
            'Bengal Gram': 'Gram',
            'Soyabean': 'Soybean'
        })
        
        # Get unique Commodity + Month + Season mapping
        season_map = calendar[['CROP', 'MONTHNUM', 'SEASON']].drop_duplicates()
        season_map.rename(columns={'CROP': 'Commodity', 'MONTHNUM': 'Month', 'SEASON': 'Season'}, inplace=True)
        
        print(f"Crop calendar loaded: {len(season_map)} mappings")
        return season_map
    
    def load_production_data(self):
        """Load production data and compute growth rates"""
        print("\nLoading production data...")
        prod_file = os.path.join(self.data_dir, 'India Agriculture Crop Production.csv')
        
        production = pd.read_csv(prod_file)
        
        # Normalize crop names
        production['Crop'] = production['Crop'].str.title()
        production['Crop'] = production['Crop'].replace({
            'Paddy': 'Rice',
            'Bengal Gram': 'Gram',
            'Soyabean': 'Soybean'
        })
        
        # Filter for Maharashtra
        production = production[production['State'] == 'Maharashtra'].copy()
        
        # Convert Production to numeric
        production['Production'] = pd.to_numeric(production['Production'], errors='coerce')
        
        # Clean Year column - extract first year from ranges like '1997-98'
        production['Year'] = production['Year'].astype(str).str.split('-').str[0]
        production['Year'] = pd.to_numeric(production['Year'], errors='coerce')
        production = production.dropna(subset=['Year'])
        production['Year'] = production['Year'].astype(int)
        
        # Group by State + Crop + Year
        prod_yearly = production.groupby(['State', 'Crop', 'Year'])['Production'].sum().reset_index()
        
        # Sort by Crop and Year
        prod_yearly = prod_yearly.sort_values(['Crop', 'Year'])
        
        # Calculate growth rate
        prod_yearly['production_growth_rate'] = prod_yearly.groupby('Crop')['Production'].pct_change()
        prod_yearly['production_growth_rate'] = prod_yearly['production_growth_rate'].fillna(0)
        
        # Rename for merging
        prod_yearly.rename(columns={'Crop': 'Commodity'}, inplace=True)
        
        print(f"Production data loaded: {len(prod_yearly)} records")
        return prod_yearly[['State', 'Commodity', 'Year', 'production_growth_rate']]

    def select_top_commodities(self, data, n_vegetables=10):
        """Select top N vegetables + force-include staple crops"""
        data = self.normalize_commodity_names(data)
        
        staple_crops = ['Wheat', 'Rice', 'Maize', 'Gram', 'Soybean', 'Tur', 'Bajra', 'Jowar']
        
        commodity_counts = data['Commodity'].value_counts()
        vegetables = commodity_counts[~commodity_counts.index.isin(staple_crops)].head(n_vegetables).index.tolist()
        available_staples = [crop for crop in staple_crops if crop in commodity_counts.index]
        
        self.top_commodities = vegetables + available_staples
        
        print(f"\nSelected commodities:")
        print(f"Vegetables ({len(vegetables)}): {', '.join(vegetables[:5])}...")
        print(f"Staple Crops ({len(available_staples)}): {', '.join(available_staples)}")
        
        # Filter data
        filtered = data[data['Commodity'].isin(self.top_commodities)].copy()
        
        # Ensure sufficient data per commodity-market combination
        print(f"\nFiltering commodity-market pairs with sufficient data (min 365 records)...")
        group_counts = filtered.groupby(['Commodity', 'Market']).size()
        valid_groups = group_counts[group_counts >= 365].index
        
        filtered = filtered[filtered.set_index(['Commodity', 'Market']).index.isin(valid_groups)].reset_index(drop=True)
        
        self.top_commodities = filtered['Commodity'].unique().tolist()
        
        print(f"Final commodities after filtering: {len(self.top_commodities)}")
        print(f"Final data: {len(filtered)} records")
        
        return filtered
    
    def merge_weather_features(self, data, weather_monthly):
        """Merge weather features into price data"""
        print("\nMerging weather features...")
        
        # Merge on Year + Month
        data = data.merge(weather_monthly, on=['Year', 'Month'], how='left')
        
        # Fill missing weather data with median
        for col in ['rain_monthly_total', 'temp_monthly_avg', 'humidity_monthly_avg']:
            if col in data.columns:
                data[col] = data[col].fillna(data[col].median())
        
        # Create rolling weather features per commodity-market group
        data = data.sort_values(['Commodity', 'Market', 'Date'])
        
        for col in ['rain_monthly_total', 'temp_monthly_avg']:
            data[f'{col.split("_")[0]}_last_7'] = data.groupby(['Commodity', 'Market'])[col].transform(
                lambda x: x.rolling(window=7, min_periods=1).mean()
            )
            data[f'{col.split("_")[0]}_last_30'] = data.groupby(['Commodity', 'Market'])[col].transform(
                lambda x: x.rolling(window=30, min_periods=1).mean()
            )
        
        print(f"Weather features merged. Records: {len(data)}")
        return data
    
    def merge_season_features(self, data, season_map):
        """Merge season features into price data"""
        print("\nMerging season features...")
        
        # Merge on Commodity + Month
        data = data.merge(season_map, on=['Commodity', 'Month'], how='left')
        
        # Fill missing seasons with 'unknown'
        data['Season'] = data['Season'].fillna('unknown')
        
        # Encode season
        self.season_encoder = LabelEncoder()
        data['season_encoded'] = self.season_encoder.fit_transform(data['Season'])
        
        print(f"Season features merged. Unique seasons: {len(self.season_encoder.classes_)}")
        return data
    
    def merge_production_features(self, data, production_data):
        """Merge production growth rate into price data"""
        print("\nMerging production features...")
        
        # Ensure Year columns are same type
        data['Year'] = data['Year'].astype(int)
        production_data['Year'] = production_data['Year'].astype(int)
        
        # Merge on State + Commodity + Year
        data = data.merge(production_data, on=['State', 'Commodity', 'Year'], how='left')
        
        # Fill missing production growth with 0
        data['production_growth_rate'] = data['production_growth_rate'].fillna(0)
        
        print(f"Production features merged. Records: {len(data)}")
        return data

    def create_grouped_features(self, data):
        """Create lag and rolling features grouped by Commodity and Market"""
        print("\nCreating grouped features...")
        
        data = data.sort_values(['Commodity', 'Market', 'Date']).reset_index(drop=True)
        
        # Create lag features within each group
        data['lag7'] = data.groupby(['Commodity', 'Market'])['Modal_Price'].shift(7)
        data['lag30'] = data.groupby(['Commodity', 'Market'])['Modal_Price'].shift(30)
        
        # Create rolling averages within each group
        data['roll7'] = data.groupby(['Commodity', 'Market'])['Modal_Price'].transform(
            lambda x: x.rolling(window=7, min_periods=1).mean()
        )
        data['roll30'] = data.groupby(['Commodity', 'Market'])['Modal_Price'].transform(
            lambda x: x.rolling(window=30, min_periods=1).mean()
        )
        
        # Arrival lag
        data['arrival_lag7'] = data.groupby(['Commodity', 'Market'])['Arrivals'].shift(7)
        
        # Add time features
        data['month'] = data['Date'].dt.month
        data['day_of_year'] = data['Date'].dt.dayofyear
        
        # Drop rows with NaN in critical features
        data = data.dropna(subset=['Modal_Price', 'lag7', 'lag30'])
        
        print(f"Records after feature engineering: {len(data)}")
        return data
    
    def encode_categorical(self, data):
        """Encode Commodity and Market as categorical variables"""
        print("\nEncoding categorical variables...")
        
        self.commodity_encoder = LabelEncoder()
        self.market_encoder = LabelEncoder()
        
        data['commodity_encoded'] = self.commodity_encoder.fit_transform(data['Commodity'])
        data['market_encoded'] = self.market_encoder.fit_transform(data['Market'])
        
        print(f"Commodities encoded: {len(self.commodity_encoder.classes_)}")
        print(f"Markets encoded: {len(self.market_encoder.classes_)}")
        
        return data
    
    def train_model(self, n_vegetables=10):
        """Train advanced XGBoost model with weather, season, and production features"""
        print("=" * 70)
        print("ADVANCED PRICE FORECASTING MODEL TRAINING")
        print("(Weather + Season + Production Features)")
        print("=" * 70)
        
        # Load base price data
        data = self.load_maharashtra_data()
        
        # Select top commodities
        data = self.select_top_commodities(data, n_vegetables=n_vegetables)
        
        # Load additional data sources
        weather_monthly = self.load_weather_data()
        season_map = self.load_crop_calendar()
        production_data = self.load_production_data()
        
        # Merge additional features
        data = self.merge_weather_features(data, weather_monthly)
        data = self.merge_season_features(data, season_map)
        data = self.merge_production_features(data, production_data)
        
        # Create grouped features (lag, rolling)
        data = self.create_grouped_features(data)
        
        # Encode categorical variables
        data = self.encode_categorical(data)
        
        # Store grouped data for predictions
        self.grouped_data = data.groupby(['Commodity', 'Market']).tail(30)
        
        # Store weather cache for predictions
        self.weather_cache = data.groupby(['Commodity', 'Market']).tail(1)[
            ['Commodity', 'Market', 'rain_last_7', 'rain_last_30', 'temp_last_7', 'temp_last_30']
        ].set_index(['Commodity', 'Market']).to_dict('index')
        
        # Define features and target
        self.feature_columns = [
            # Existing features
            'lag7', 'lag30', 'roll7', 'roll30',
            'Arrivals', 'arrival_lag7',
            'month', 'day_of_year',
            'commodity_encoded', 'market_encoded',
            # New features
            'rain_last_7', 'rain_last_30',
            'temp_last_7', 'temp_last_30',
            'season_encoded',
            'production_growth_rate'
        ]
        
        X = data[self.feature_columns]
        y = data['Modal_Price']
        
        print(f"\nTotal training samples: {len(X)}")
        print(f"Total features: {len(self.feature_columns)}")
        
        # Train-test split (temporal split)
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, shuffle=False
        )
        
        print(f"Training set: {len(X_train)}, Test set: {len(X_test)}")
        
        # Train XGBoost model with advanced configuration
        self.model = XGBRegressor(
            n_estimators=200,
            max_depth=7,
            learning_rate=0.05,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42,
            n_jobs=-1
        )
        
        print("\nTraining advanced model...")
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
        baseline_r2 = 0.8366
        if r2 < baseline_r2 - 0.05:
            print(f"\n⚠️  WARNING: R² ({r2:.4f}) is significantly lower than baseline ({baseline_r2:.4f})")
        elif r2 > baseline_r2:
            improvement = ((r2 - baseline_r2) / baseline_r2) * 100
            print(f"\n✅ IMPROVEMENT: R² improved by {improvement:.2f}% over baseline!")
        
        # Feature importance
        feature_importance = pd.DataFrame({
            'feature': self.feature_columns,
            'importance': self.model.feature_importances_
        }).sort_values('importance', ascending=False)
        
        print(f"\nTop 10 Important Features:")
        for idx, row in feature_importance.head(10).iterrows():
            print(f"  {row['feature']:25s}: {row['importance']:.4f}")
        
        return self.model

    def save_model(self):
        """Save trained model and all encoders"""
        os.makedirs(self.model_dir, exist_ok=True)
        
        model_path = os.path.join(self.model_dir, 'price_model_advanced.pkl')
        features_path = os.path.join(self.model_dir, 'advanced_feature_columns.pkl')
        commodity_encoder_path = os.path.join(self.model_dir, 'advanced_commodity_encoder.pkl')
        market_encoder_path = os.path.join(self.model_dir, 'advanced_market_encoder.pkl')
        season_encoder_path = os.path.join(self.model_dir, 'season_encoder.pkl')
        grouped_data_path = os.path.join(self.model_dir, 'advanced_grouped_data.pkl')
        weather_cache_path = os.path.join(self.model_dir, 'weather_cache.pkl')
        top_commodities_path = os.path.join(self.model_dir, 'advanced_top_commodities.pkl')
        
        joblib.dump(self.model, model_path)
        joblib.dump(self.feature_columns, features_path)
        joblib.dump(self.commodity_encoder, commodity_encoder_path)
        joblib.dump(self.market_encoder, market_encoder_path)
        joblib.dump(self.season_encoder, season_encoder_path)
        joblib.dump(self.grouped_data, grouped_data_path)
        joblib.dump(self.weather_cache, weather_cache_path)
        joblib.dump(self.top_commodities, top_commodities_path)
        
        print(f"\n{'='*70}")
        print("MODEL SAVED")
        print(f"{'='*70}")
        print(f"Model: {model_path}")
        print(f"Features: {features_path}")
        print(f"Encoders: commodity, market, season")
        print(f"Weather cache: {weather_cache_path}")
    
    def load_model(self):
        """Load trained model and all encoders"""
        model_path = os.path.join(self.model_dir, 'price_model_advanced.pkl')
        features_path = os.path.join(self.model_dir, 'advanced_feature_columns.pkl')
        commodity_encoder_path = os.path.join(self.model_dir, 'advanced_commodity_encoder.pkl')
        market_encoder_path = os.path.join(self.model_dir, 'advanced_market_encoder.pkl')
        season_encoder_path = os.path.join(self.model_dir, 'season_encoder.pkl')
        grouped_data_path = os.path.join(self.model_dir, 'advanced_grouped_data.pkl')
        weather_cache_path = os.path.join(self.model_dir, 'weather_cache.pkl')
        top_commodities_path = os.path.join(self.model_dir, 'advanced_top_commodities.pkl')
        
        self.model = joblib.load(model_path)
        self.feature_columns = joblib.load(features_path)
        self.commodity_encoder = joblib.load(commodity_encoder_path)
        self.market_encoder = joblib.load(market_encoder_path)
        self.season_encoder = joblib.load(season_encoder_path)
        self.grouped_data = joblib.load(grouped_data_path)
        self.weather_cache = joblib.load(weather_cache_path)
        self.top_commodities = joblib.load(top_commodities_path)
        
        print(f"Advanced model loaded from {model_path}")

    def predict_next_90_days(self, mandi, commodity):
        """
        Predict next 90 days with weather, season, and production awareness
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
        current_year = current_date.year
        
        # Initialize prediction variables
        recent_prices = group_data['Modal_Price'].tail(30).tolist()
        recent_arrivals = group_data['Arrivals'].tail(30).tolist()
        
        # Get weather cache for this commodity-market
        cache_key = (commodity, mandi)
        if cache_key in self.weather_cache:
            weather_data = self.weather_cache[cache_key]
            rain_last_7 = weather_data['rain_last_7']
            rain_last_30 = weather_data['rain_last_30']
            temp_last_7 = weather_data['temp_last_7']
            temp_last_30 = weather_data['temp_last_30']
        else:
            # Use median values if not found
            rain_last_7 = rain_last_30 = 50.0
            temp_last_7 = temp_last_30 = 25.0
        
        # Get production growth rate (constant for same year)
        production_growth = last_row.get('production_growth_rate', 0)
        
        predictions = []
        
        for day in range(1, 91):
            # Calculate next date
            next_date = current_date + timedelta(days=day)
            next_month = next_date.month
            
            # Get season for this month
            try:
                # Find season for this commodity and month
                season_data = group_data[group_data['Month'] == next_month]
                if len(season_data) > 0:
                    season_encoded = season_data.iloc[0]['season_encoded']
                else:
                    season_encoded = 0  # Default
            except:
                season_encoded = 0
            
            # Prepare features
            features = {
                # Existing features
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
                # New features
                'rain_last_7': rain_last_7,
                'rain_last_30': rain_last_30,
                'temp_last_7': temp_last_7,
                'temp_last_30': temp_last_30,
                'season_encoded': season_encoded,
                'production_growth_rate': production_growth
            }
            
            # Create feature vector
            X = pd.DataFrame([features])[self.feature_columns]
            
            # Predict
            predicted_price = self.model.predict(X)[0]
            predicted_price = max(predicted_price, 0)  # Ensure positive
            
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


def predict_next_90_days_advanced(mandi, commodity):
    """Convenience function for advanced predictions"""
    model = AdvancedPriceModel()
    return model.predict_next_90_days(mandi, commodity)


def get_supported_commodities_advanced():
    """Get list of supported commodities"""
    model = AdvancedPriceModel()
    model.load_model()
    return model.top_commodities


def get_supported_markets_advanced():
    """Get list of supported markets"""
    model = AdvancedPriceModel()
    model.load_model()
    return list(model.market_encoder.classes_)



if __name__ == '__main__':
    print("=" * 70)
    print("ADVANCED PRICE FORECASTING MODEL")
    print("Weather + Season + Production Features")
    print("=" * 70)
    
    model = AdvancedPriceModel()
    
    # Train model
    model.train_model(n_vegetables=10)
    
    # Save model
    model.save_model()
    
    print("\n" + "=" * 70)
    print("VALIDATION TESTING")
    print("=" * 70)
    
    # Test predictions
    test_cases = [
        ('Pune', 'Onion'),
        ('Mumbai', 'Wheat'),
        ('Pune', 'Maize')
    ]
    
    for mandi, commodity in test_cases:
        try:
            print(f"\n{commodity} in {mandi}:")
            predictions = model.predict_next_90_days(mandi, commodity)
            
            first_price = predictions[0]['predicted_price']
            last_price = predictions[-1]['predicted_price']
            trend_pct = ((last_price - first_price) / first_price) * 100
            
            print(f"  First predicted price: ₹{first_price}")
            print(f"  Last predicted price:  ₹{last_price}")
            print(f"  Trend: {trend_pct:+.2f}%")
            
        except Exception as e:
            print(f"  Error: {e}")
    
    print("\n" + "=" * 70)
    print("ADVANCED MODEL TRAINING COMPLETE")
    print("=" * 70)
    print("\nModel saved as: models/price_model_advanced.pkl")
    print("Features: Weather, Season, Production + Existing lag/rolling features")
    print("\nThe original working model remains unchanged.")
