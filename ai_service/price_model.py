"""
Price Forecasting Model for Agricultural Commodities
Predicts next 90 days of Modal_Price using XGBoost
"""

import os
import glob
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from xgboost import XGBRegressor
import joblib


class PriceForecastModel:
    def __init__(self, data_dir='data/price_forecasting', model_dir='models'):
        self.data_dir = data_dir
        self.model_dir = model_dir
        self.model = None
        self.feature_columns = None
        self.last_data = None
        
    def load_and_merge_data(self, commodity=None, mandi=None):
        """Load all yearly CSV files and merge into single dataframe"""
        csv_files = glob.glob(os.path.join(self.data_dir, '*.csv'))
        
        if not csv_files:
            raise FileNotFoundError(f"No CSV files found in {self.data_dir}")
        
        print(f"Loading {len(csv_files)} CSV files...")
        dfs = []
        
        for file in csv_files:
            try:
                # Read in chunks to filter early
                chunks = []
                for chunk in pd.read_csv(file, chunksize=100000):
                    # Filter while loading to save memory
                    if commodity:
                        chunk = chunk[chunk['Commodity'].str.contains(commodity, case=False, na=False)]
                    if mandi:
                        chunk = chunk[chunk['Market'].str.contains(mandi, case=False, na=False)]
                    
                    if len(chunk) > 0:
                        chunks.append(chunk)
                
                if chunks:
                    df = pd.concat(chunks, ignore_index=True)
                    dfs.append(df)
                    print(f"  {os.path.basename(file)}: {len(df)} records")
            except Exception as e:
                print(f"Error loading {file}: {e}")
        
        if not dfs:
            return pd.DataFrame()
        
        # Concatenate all dataframes
        data = pd.concat(dfs, ignore_index=True)
        
        # Normalize column names
        data.rename(columns={
            'Arrival_Date': 'Date',
            'arrival_date': 'Date',
        }, inplace=True)
        
        # Convert Date to datetime
        data['Date'] = pd.to_datetime(data['Date'], errors='coerce')
        
        # Drop rows with invalid dates
        data = data.dropna(subset=['Date'])
        
        # Sort by date
        data = data.sort_values('Date').reset_index(drop=True)
        
        print(f"Total records loaded: {len(data)}")
        return data
    
    def filter_commodity_mandi(self, data, commodity, mandi):
        """Filter data for specific commodity and mandi"""
        filtered = data[
            (data['Commodity'].str.contains(commodity, case=False, na=False)) &
            (data['Market'].str.contains(mandi, case=False, na=False))
        ].copy()
        
        print(f"Filtered records for {commodity} in {mandi}: {len(filtered)}")
        
        if len(filtered) == 0:
            raise ValueError(f"No data found for {commodity} in {mandi}")
        
        return filtered

    def create_features(self, data):
        """Create lag and rolling features"""
        df = data.copy()
        
        # Ensure Modal_Price is numeric
        df['Modal_Price'] = pd.to_numeric(df['Modal_Price'], errors='coerce')
        
        # Handle Arrivals - convert to numeric, fill missing with 0
        if 'Arrivals' in df.columns:
            df['Arrivals'] = pd.to_numeric(df['Arrivals'], errors='coerce').fillna(0)
        else:
            df['Arrivals'] = 0
        
        # Sort by date to ensure proper lag calculation
        df = df.sort_values('Date').reset_index(drop=True)
        
        # Create lag features
        df['lag7'] = df['Modal_Price'].shift(7)
        df['lag30'] = df['Modal_Price'].shift(30)
        
        # Create rolling averages
        df['roll7'] = df['Modal_Price'].rolling(window=7, min_periods=1).mean()
        df['roll30'] = df['Modal_Price'].rolling(window=30, min_periods=1).mean()
        
        # Arrival lag
        df['arrival_lag7'] = df['Arrivals'].shift(7)
        
        # Add time-based features
        df['month'] = df['Date'].dt.month
        df['day_of_year'] = df['Date'].dt.dayofyear
        
        # Drop rows with NaN in critical features
        df = df.dropna(subset=['Modal_Price', 'lag7', 'lag30'])
        
        print(f"Records after feature engineering: {len(df)}")
        return df
    
    def train_model(self, commodity='Wheat', mandi='Dahod'):
        """Train XGBoost model"""
        # Load data with filtering
        filtered_data = self.load_and_merge_data(commodity=commodity, mandi=mandi)
        
        if len(filtered_data) == 0:
            raise ValueError(f"No data found for {commodity} in {mandi}")
        
        # Create features
        df = self.create_features(filtered_data)
        
        if len(df) < 100:
            raise ValueError(f"Insufficient data for training: {len(df)} records")
        
        # Define features and target
        self.feature_columns = ['lag7', 'lag30', 'roll7', 'roll30', 'Arrivals', 'arrival_lag7', 'month', 'day_of_year']
        X = df[self.feature_columns]
        y = df['Modal_Price']
        
        # Train-test split
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, shuffle=False
        )
        
        print(f"Training set: {len(X_train)}, Test set: {len(X_test)}")
        
        # Train XGBoost model
        self.model = XGBRegressor(
            n_estimators=100,
            max_depth=5,
            learning_rate=0.1,
            random_state=42,
            n_jobs=-1
        )
        
        print("Training model...")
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
        
        # Store last 30 days for prediction
        self.last_data = df.tail(30).copy()
        
        return self.model

    def save_model(self):
        """Save trained model and feature columns"""
        os.makedirs(self.model_dir, exist_ok=True)
        
        model_path = os.path.join(self.model_dir, 'price_model.pkl')
        features_path = os.path.join(self.model_dir, 'feature_columns.pkl')
        last_data_path = os.path.join(self.model_dir, 'last_data.pkl')
        
        joblib.dump(self.model, model_path)
        joblib.dump(self.feature_columns, features_path)
        joblib.dump(self.last_data, last_data_path)
        
        print(f"\nModel saved to {model_path}")
        print(f"Features saved to {features_path}")
        print(f"Last data saved to {last_data_path}")
    
    def load_model(self):
        """Load trained model and feature columns"""
        model_path = os.path.join(self.model_dir, 'price_model.pkl')
        features_path = os.path.join(self.model_dir, 'feature_columns.pkl')
        last_data_path = os.path.join(self.model_dir, 'last_data.pkl')
        
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model not found at {model_path}")
        
        self.model = joblib.load(model_path)
        self.feature_columns = joblib.load(features_path)
        self.last_data = joblib.load(last_data_path)
        
        print(f"Model loaded from {model_path}")
    
    def predict_next_90_days(self, mandi, commodity):
        """
        Predict next 90 days of prices
        
        Args:
            mandi: Market name
            commodity: Commodity name
            
        Returns:
            List of dictionaries with date and predicted_price
        """
        if self.model is None:
            self.load_model()
        
        predictions = []
        
        # Get the last known data point
        last_row = self.last_data.iloc[-1].copy()
        current_date = last_row['Date']
        
        # Initialize prediction variables
        recent_prices = self.last_data['Modal_Price'].tail(30).tolist()
        recent_arrivals = self.last_data['Arrivals'].tail(30).tolist()
        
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
                'arrival_lag7': recent_arrivals[-7] if len(recent_arrivals) >= 7 else recent_arrivals[0] if recent_arrivals else 0,
                'month': next_date.month,
                'day_of_year': next_date.timetuple().tm_yday
            }
            
            # Create feature vector
            X = pd.DataFrame([features])[self.feature_columns]
            
            # Predict
            predicted_price = self.model.predict(X)[0]
            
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


def predict_next_90_days(mandi='Dahod', commodity='Wheat'):
    """
    Convenience function to predict next 90 days
    
    Args:
        mandi: Market name
        commodity: Commodity name
        
    Returns:
        List of dictionaries with date and predicted_price
    """
    model = PriceForecastModel()
    return model.predict_next_90_days(mandi, commodity)


if __name__ == '__main__':
    # Train and save model
    print("=" * 60)
    print("PRICE FORECASTING MODEL TRAINING")
    print("=" * 60)
    
    model = PriceForecastModel()
    
    # Train model for Wheat in Dahod
    model.train_model(commodity='Wheat', mandi='Dahod')
    
    # Save model
    model.save_model()
    
    print("\n" + "=" * 60)
    print("TESTING PREDICTION")
    print("=" * 60)
    
    # Test prediction
    predictions = model.predict_next_90_days('Dahod', 'Wheat')
    
    print(f"\nFirst 5 predictions:")
    for pred in predictions[:5]:
        print(f"  {pred['date']}: ₹{pred['predicted_price']}")
    
    print(f"\nLast 5 predictions:")
    for pred in predictions[-5:]:
        print(f"  {pred['date']}: ₹{pred['predicted_price']}")
    
    print("\n" + "=" * 60)
    print("MODEL TRAINING COMPLETE")
    print("=" * 60)
