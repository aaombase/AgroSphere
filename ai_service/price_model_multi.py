"""
Multi-Commodity Price Forecasting Model
Supports multiple commodities and mandis in Mumbai & Pune region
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


class MultiCommodityPriceModel:
    def __init__(self, data_dir='data/price_forecasting', model_dir='models'):
        self.data_dir = data_dir
        self.model_dir = model_dir
        self.model = None
        self.feature_columns = None
        self.commodity_encoder = None
        self.market_encoder = None
        self.top_commodities = None
        self.grouped_data = None
        
    def load_maharashtra_data(self):
        """Load data for Maharashtra (Mumbai & Pune region)"""
        csv_files = sorted(glob.glob(os.path.join(self.data_dir, '*.csv')))
        
        if not csv_files:
            raise FileNotFoundError(f"No CSV files found in {self.data_dir}")
        
        # Focus on recent years for better data quality (2015 onwards)
        recent_files = [f for f in csv_files if any(year in f for year in ['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025'])]
        
        print(f"Loading Maharashtra data from {len(recent_files)} recent files...")
        dfs = []
        
        for file in recent_files:
            try:
                chunks = []
                for chunk in pd.read_csv(file, chunksize=100000):
                    # Filter for Maharashtra
                    mh = chunk[chunk['State'] == 'Maharashtra']
                    
                    # Filter for Mumbai/Pune districts
                    mh = mh[mh['District'].str.contains('Mumbai|Pune', case=False, na=False)]
                    
                    if len(mh) > 0:
                        chunks.append(mh)
                
                if chunks:
                    df = pd.concat(chunks, ignore_index=True)
                    dfs.append(df)
                    print(f"  {os.path.basename(file)}: {len(df)} records")
            except Exception as e:
                print(f"Error loading {file}: {e}")
        
        if not dfs:
            raise ValueError("No data found for Maharashtra Mumbai/Pune region")
        
        data = pd.concat(dfs, ignore_index=True)
        
        # Normalize column names
        data.rename(columns={
            'Arrival_Date': 'Date',
            'arrival_date': 'Date',
        }, inplace=True)
        
        # Convert Date to datetime
        data['Date'] = pd.to_datetime(data['Date'], errors='coerce')
        data = data.dropna(subset=['Date'])
        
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
        
        # Apply mapping
        data['Commodity'] = data['Commodity'].replace(commodity_mapping)
        
        print(f"Commodity names normalized")
        return data
    
    def select_top_commodities(self, data, n_vegetables=10):
        """
        Select top N vegetables + force-include staple crops
        
        Args:
            data: DataFrame with commodity data
            n_vegetables: Number of top vegetables to include
        """
        # Normalize commodity names first
        data = self.normalize_commodity_names(data)
        
        # Define staple crops to force-include
        staple_crops = ['Wheat', 'Rice', 'Maize', 'Gram', 'Soybean', 'Tur', 'Bajra', 'Jowar']
        
        commodity_counts = data['Commodity'].value_counts()
        
        # Get top vegetables (exclude staples from this list)
        vegetables = commodity_counts[~commodity_counts.index.isin(staple_crops)].head(n_vegetables).index.tolist()
        
        # Get available staples
        available_staples = [crop for crop in staple_crops if crop in commodity_counts.index]
        
        # Combine vegetables and staples
        self.top_commodities = vegetables + available_staples
        
        print(f"\nSelected commodities:")
        print(f"\nVegetables ({len(vegetables)}):")
        for i, comm in enumerate(vegetables, 1):
            print(f"  {i}. {comm}: {commodity_counts[comm]} records")
        
        print(f"\nStaple Crops ({len(available_staples)}):")
        for i, comm in enumerate(available_staples, 1):
            print(f"  {i}. {comm}: {commodity_counts[comm]} records")
        
        # Filter data for selected commodities
        filtered = data[data['Commodity'].isin(self.top_commodities)].copy()
        
        # Ensure sufficient data per commodity-market combination
        print(f"\nFiltering commodity-market pairs with sufficient data (min 365 records)...")
        group_counts = filtered.groupby(['Commodity', 'Market']).size()
        valid_groups = group_counts[group_counts >= 365].index
        
        filtered = filtered[filtered.set_index(['Commodity', 'Market']).index.isin(valid_groups)].reset_index(drop=True)
        
        # Update top_commodities to only include those with valid data
        self.top_commodities = filtered['Commodity'].unique().tolist()
        
        print(f"\nFinal commodities after filtering: {len(self.top_commodities)}")
        print(f"Final data: {len(filtered)} records")
        print(f"Valid commodity-market pairs: {len(valid_groups)}")
        
        return filtered
    
    def create_grouped_features(self, data):
        """Create lag and rolling features grouped by Commodity and Market"""
        print("\nCreating grouped features...")
        
        # Sort by Commodity, Market, Date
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
        
        # Initialize encoders
        self.commodity_encoder = LabelEncoder()
        self.market_encoder = LabelEncoder()
        
        # Fit and transform
        data['commodity_encoded'] = self.commodity_encoder.fit_transform(data['Commodity'])
        data['market_encoded'] = self.market_encoder.fit_transform(data['Market'])
        
        print(f"Commodities encoded: {len(self.commodity_encoder.classes_)}")
        print(f"Markets encoded: {len(self.market_encoder.classes_)}")
        
        return data

    def train_model(self, n_vegetables=10):
        """Train multi-commodity XGBoost model with vegetables and staples"""
        # Load data
        data = self.load_maharashtra_data()
        
        # Select top vegetables + staple crops
        data = self.select_top_commodities(data, n_vegetables=n_vegetables)
        
        # Create grouped features
        data = self.create_grouped_features(data)
        
        # Encode categorical variables
        data = self.encode_categorical(data)
        
        # Store grouped data for predictions
        self.grouped_data = data.groupby(['Commodity', 'Market']).tail(30)
        
        # Define features and target
        self.feature_columns = [
            'lag7', 'lag30', 'roll7', 'roll30', 
            'Arrivals', 'arrival_lag7', 
            'month', 'day_of_year',
            'commodity_encoded', 'market_encoded'
        ]
        
        X = data[self.feature_columns]
        y = data['Modal_Price']
        
        print(f"\nTotal training samples: {len(X)}")
        
        # Train-test split (temporal split)
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, shuffle=False
        )
        
        print(f"Training set: {len(X_train)}, Test set: {len(X_test)}")
        
        # Train XGBoost model
        self.model = XGBRegressor(
            n_estimators=150,
            max_depth=6,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42,
            n_jobs=-1
        )
        
        print("\nTraining multi-commodity model...")
        self.model.fit(X_train, y_train)
        
        # Evaluate
        y_pred = self.model.predict(X_test)
        mae = mean_absolute_error(y_test, y_pred)
        rmse = np.sqrt(mean_squared_error(y_test, y_pred))
        r2 = r2_score(y_test, y_pred)
        
        print(f"\nModel Performance:")
        print(f"MAE: {mae:.2f}")
        print(f"RMSE: {rmse:.2f}")
        print(f"R2 Score: {r2:.4f}")
        
        # Feature importance
        feature_importance = pd.DataFrame({
            'feature': self.feature_columns,
            'importance': self.model.feature_importances_
        }).sort_values('importance', ascending=False)
        
        print(f"\nTop 5 Important Features:")
        for idx, row in feature_importance.head(5).iterrows():
            print(f"  {row['feature']}: {row['importance']:.4f}")
        
        return self.model
    
    def save_model(self):
        """Save trained model and encoders"""
        os.makedirs(self.model_dir, exist_ok=True)
        
        model_path = os.path.join(self.model_dir, 'price_model.pkl')
        features_path = os.path.join(self.model_dir, 'feature_columns.pkl')
        commodity_encoder_path = os.path.join(self.model_dir, 'commodity_encoder.pkl')
        market_encoder_path = os.path.join(self.model_dir, 'market_encoder.pkl')
        grouped_data_path = os.path.join(self.model_dir, 'grouped_data.pkl')
        top_commodities_path = os.path.join(self.model_dir, 'top_commodities.pkl')
        
        joblib.dump(self.model, model_path)
        joblib.dump(self.feature_columns, features_path)
        joblib.dump(self.commodity_encoder, commodity_encoder_path)
        joblib.dump(self.market_encoder, market_encoder_path)
        joblib.dump(self.grouped_data, grouped_data_path)
        joblib.dump(self.top_commodities, top_commodities_path)
        
        print(f"\nModel saved to {model_path}")
        print(f"Commodity encoder saved to {commodity_encoder_path}")
        print(f"Market encoder saved to {market_encoder_path}")

    def load_model(self):
        """Load trained model and encoders"""
        model_path = os.path.join(self.model_dir, 'price_model.pkl')
        features_path = os.path.join(self.model_dir, 'feature_columns.pkl')
        commodity_encoder_path = os.path.join(self.model_dir, 'commodity_encoder.pkl')
        market_encoder_path = os.path.join(self.model_dir, 'market_encoder.pkl')
        grouped_data_path = os.path.join(self.model_dir, 'grouped_data.pkl')
        top_commodities_path = os.path.join(self.model_dir, 'top_commodities.pkl')
        
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model not found at {model_path}")
        
        self.model = joblib.load(model_path)
        self.feature_columns = joblib.load(features_path)
        self.commodity_encoder = joblib.load(commodity_encoder_path)
        self.market_encoder = joblib.load(market_encoder_path)
        self.grouped_data = joblib.load(grouped_data_path)
        self.top_commodities = joblib.load(top_commodities_path)
        
        print(f"Model loaded from {model_path}")
    
    def predict_next_90_days(self, mandi, commodity):
        """
        Predict next 90 days of prices for specific commodity and mandi
        
        Args:
            mandi: Market name (e.g., 'Pune', 'Mumbai')
            commodity: Commodity name (e.g., 'Onion', 'Potato')
            
        Returns:
            List of dictionaries with date and predicted_price
        """
        if self.model is None:
            self.load_model()
        
        # Validate commodity
        if commodity not in self.top_commodities:
            raise ValueError(f"Commodity '{commodity}' not supported. Available: {self.top_commodities}")
        
        # Check if commodity and market exist in encoders
        if commodity not in self.commodity_encoder.classes_:
            raise ValueError(f"Commodity '{commodity}' not found in trained data")
        
        if mandi not in self.market_encoder.classes_:
            raise ValueError(f"Market '{mandi}' not found in trained data. Available: {list(self.market_encoder.classes_)}")
        
        # Encode commodity and market
        commodity_encoded = self.commodity_encoder.transform([commodity])[0]
        market_encoded = self.market_encoder.transform([mandi])[0]
        
        # Get last 30 days data for this commodity-market combination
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
        
        predictions = []
        
        for day in range(1, 91):
            # Calculate next date
            next_date = current_date + timedelta(days=day)
            
            # Prepare features
            features = {
                'lag7': recent_prices[-7] if len(recent_prices) >= 7 else recent_prices[-1],
                'lag30': recent_prices[-30] if len(recent_prices) >= 30 else recent_prices[0],
                'roll7': np.mean(recent_prices[-7:]) if len(recent_prices) >= 7 else np.mean(recent_prices),
                'roll30': np.mean(recent_prices[-30:]) if len(recent_prices) >= 30 else np.mean(recent_prices),
                'Arrivals': recent_arrivals[-1] if recent_arrivals else 0,
                'arrival_lag7': recent_arrivals[-7] if len(recent_arrivals) >= 7 else (recent_arrivals[0] if recent_arrivals else 0),
                'month': next_date.month,
                'day_of_year': next_date.timetuple().tm_yday,
                'commodity_encoded': commodity_encoded,
                'market_encoded': market_encoded
            }
            
            # Create feature vector
            X = pd.DataFrame([features])[self.feature_columns]
            
            # Predict
            predicted_price = self.model.predict(X)[0]
            
            # Ensure positive price
            predicted_price = max(predicted_price, 0)
            
            # Store prediction
            predictions.append({
                'date': next_date.strftime('%Y-%m-%d'),
                'predicted_price': round(float(predicted_price), 2)
            })
            
            # Update recent prices for next iteration
            recent_prices.append(predicted_price)
            if len(recent_prices) > 30:
                recent_prices.pop(0)
        
        return predictions


def predict_next_90_days(mandi, commodity):
    """
    Convenience function to predict next 90 days
    
    Args:
        mandi: Market name (e.g., 'Pune', 'Mumbai')
        commodity: Commodity name (e.g., 'Onion', 'Potato')
        
    Returns:
        List of dictionaries with date and predicted_price
    """
    model = MultiCommodityPriceModel()
    return model.predict_next_90_days(mandi, commodity)


def get_supported_commodities():
    """Get list of supported commodities"""
    model = MultiCommodityPriceModel()
    model.load_model()
    return model.top_commodities


def get_supported_markets():
    """Get list of supported markets"""
    model = MultiCommodityPriceModel()
    model.load_model()
    return list(model.market_encoder.classes_)



if __name__ == '__main__':
    print("=" * 70)
    print("MULTI-COMMODITY PRICE FORECASTING MODEL TRAINING")
    print("(Vegetables + Staple Crops)")
    print("=" * 70)
    
    model = MultiCommodityPriceModel()
    
    # Train model for top 10 vegetables + staple crops
    model.train_model(n_vegetables=10)
    
    # Save model
    model.save_model()
    
    print("\n" + "=" * 70)
    print("MODEL COVERAGE VALIDATION")
    print("=" * 70)
    
    # Check coverage
    staples_to_check = ['Wheat', 'Rice', 'Maize', 'Gram', 'Soybean', 'Tur', 'Bajra']
    
    print("\nStaple Crops Coverage:")
    for crop in staples_to_check:
        status = "✓" if crop in model.top_commodities else "✗"
        print(f"  {status} {crop}")
    
    print(f"\nTotal Commodities: {len(model.top_commodities)}")
    print(f"Total Markets: {len(model.market_encoder.classes_)}")
    print(f"Total Combinations: {model.grouped_data.groupby(['Commodity', 'Market']).ngroups}")
    
    print("\n" + "=" * 70)
    print("TESTING PREDICTIONS")
    print("=" * 70)
    
    # Test predictions for vegetables and staples
    test_cases = [
        ('Pune', 'Onion'),
        ('Mumbai', 'Tomato'),
        ('Pune', 'Wheat'),
        ('Mumbai', 'Rice'),
        ('Pune', 'Maize')
    ]
    
    for mandi, commodity in test_cases:
        try:
            print(f"\n{commodity} in {mandi}:")
            predictions = model.predict_next_90_days(mandi, commodity)
            
            print(f"  First 3 predictions:")
            for pred in predictions[:3]:
                print(f"    {pred['date']}: ₹{pred['predicted_price']}")
            
            print(f"  Last 3 predictions:")
            for pred in predictions[-3:]:
                print(f"    {pred['date']}: ₹{pred['predicted_price']}")
        except Exception as e:
            print(f"  Error: {e}")
    
    print("\n" + "=" * 70)
    print("FINAL SUPPORTED COMMODITIES & MARKETS")
    print("=" * 70)
    
    # Separate vegetables and staples
    staples = [c for c in model.top_commodities if c in ['Wheat', 'Rice', 'Maize', 'Gram', 'Soybean', 'Tur', 'Bajra', 'Jowar']]
    vegetables = [c for c in model.top_commodities if c not in staples]
    
    print(f"\nVegetables ({len(vegetables)}):")
    for i, c in enumerate(vegetables, 1):
        print(f"  {i}. {c}")
    
    print(f"\nStaple Crops ({len(staples)}):")
    for i, c in enumerate(staples, 1):
        print(f"  {i}. {c}")
    
    print(f"\nMarkets ({len(model.market_encoder.classes_)}):")
    for i, m in enumerate(list(model.market_encoder.classes_)[:10], 1):
        print(f"  {i}. {m}")
    if len(model.market_encoder.classes_) > 10:
        print(f"  ... and {len(model.market_encoder.classes_) - 10} more")
    
    print("\n" + "=" * 70)
    print("MODEL TRAINING COMPLETE")
    print("=" * 70)
