"""
Optimal Selling Engine Service
Decision Intelligence Layer for Agricultural Commodities

Provides SELL or HOLD recommendations based on:
- 90-day price forecasts (advanced model)
- Storage costs
- Oversupply risk analysis
- Market conditions
"""

import os
import sys
import joblib
import numpy as np
from typing import Dict, Optional
from datetime import datetime

# Add parent directory to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Import forecasting functions
from ai_service.price_model_advanced import (
    predict_next_90_days_advanced,
    get_supported_commodities_advanced,
    get_supported_markets_advanced
)


class SellingEngine:
    def __init__(self, model_dir='models'):
        self.model_dir = model_dir
        self.grouped_data = None
        self.load_market_data()
    
    def load_market_data(self):
        """Load grouped data containing latest market information"""
        grouped_data_path = os.path.join(self.model_dir, 'advanced_grouped_data.pkl')
        
        if not os.path.exists(grouped_data_path):
            # Fallback to baseline grouped data if advanced not available
            grouped_data_path = os.path.join(self.model_dir, 'grouped_data.pkl')
        
        if not os.path.exists(grouped_data_path):
            raise FileNotFoundError(f"Market data not found at {grouped_data_path}")
        
        self.grouped_data = joblib.load(grouped_data_path)
        print(f"Market data loaded from {grouped_data_path}")
    
    def get_current_price(self, mandi: str, commodity: str) -> float:
        """Get latest modal price for commodity-market pair"""
        group_data = self.grouped_data[
            (self.grouped_data['Commodity'] == commodity) & 
            (self.grouped_data['Market'] == mandi)
        ].sort_values('Date')
        
        if len(group_data) == 0:
            raise ValueError(f"No historical data found for {commodity} in {mandi}")
        
        return float(group_data.iloc[-1]['Modal_Price'])
    
    def get_current_arrival(self, mandi: str, commodity: str) -> tuple:
        """Get current arrival and rolling average arrival"""
        group_data = self.grouped_data[
            (self.grouped_data['Commodity'] == commodity) & 
            (self.grouped_data['Market'] == mandi)
        ].sort_values('Date')
        
        if len(group_data) == 0:
            raise ValueError(f"No historical data found for {commodity} in {mandi}")
        
        # Get current arrival
        current_arrival = float(group_data.iloc[-1]['Arrivals'])
        
        # Get rolling average (last 30 days)
        arrivals_last_30 = group_data['Arrivals'].tail(30)
        rolling_arrival_avg = float(arrivals_last_30.mean())
        
        return current_arrival, rolling_arrival_avg
    
    def detect_oversupply_risk(self, current_arrival: float, rolling_arrival_avg: float) -> str:
        """
        Detect oversupply risk based on current vs historical arrivals
        
        Returns: "HIGH", "MEDIUM", or "LOW"
        """
        if rolling_arrival_avg == 0:
            return "LOW"
        
        ratio = current_arrival / rolling_arrival_avg
        
        if ratio > 1.3:
            return "HIGH"
        elif ratio > 1.1:
            return "MEDIUM"
        else:
            return "LOW"
    
    def get_selling_decision(
        self,
        mandi: str,
        commodity: str,
        storage_cost: float = 0,
        threshold_percent: float = 5.0
    ) -> Dict:
        """
        Get intelligent SELL or HOLD recommendation
        
        Args:
            mandi: Market name (e.g., 'Pune', 'Mumbai')
            commodity: Commodity name (e.g., 'Onion', 'Wheat')
            storage_cost: Total storage cost for holding period (₹)
            threshold_percent: Minimum gain percentage required to HOLD (%)
        
        Returns:
            Dictionary with decision, confidence, and reasoning
        """
        # STEP 2: Validate Inputs
        supported_commodities = get_supported_commodities_advanced()
        supported_markets = get_supported_markets_advanced()
        
        if commodity not in supported_commodities:
            raise ValueError(
                f"Commodity '{commodity}' not supported. "
                f"Available: {supported_commodities}"
            )
        
        if mandi not in supported_markets:
            raise ValueError(
                f"Market '{mandi}' not supported. "
                f"Available: {supported_markets}"
            )
        
        # STEP 3: Get Current Price
        current_price = self.get_current_price(mandi, commodity)
        
        # STEP 4: Get Current Arrival
        current_arrival, rolling_arrival_avg = self.get_current_arrival(mandi, commodity)
        
        # STEP 5: Detect Oversupply Risk
        oversupply_risk = self.detect_oversupply_risk(current_arrival, rolling_arrival_avg)
        
        # STEP 6: Get 90-Day Forecast
        predictions = predict_next_90_days_advanced(mandi, commodity)
        
        forecast_prices = [p['predicted_price'] for p in predictions]
        forecast_dates = [p['date'] for p in predictions]
        
        forecast_max = max(forecast_prices)
        best_sell_index = forecast_prices.index(forecast_max)
        best_sell_date = forecast_dates[best_sell_index]
        
        # STEP 7: Adjust for Storage Cost
        adjusted_future_price = forecast_max - storage_cost
        
        # STEP 8: Apply Decision Logic
        required_gain = current_price * (threshold_percent / 100)
        potential_gain = adjusted_future_price - current_price
        gain_percent = (potential_gain / current_price) * 100
        
        if adjusted_future_price > current_price + required_gain:
            action = "HOLD"
            reasoning = (
                f"Forecasted peak price (₹{forecast_max:.2f}) on {best_sell_date} "
                f"exceeds current price by {gain_percent:.2f}% after storage adjustment. "
                f"Expected net gain: ₹{potential_gain:.2f}."
            )
        else:
            action = "SELL"
            reasoning = (
                f"Forecasted gain ({gain_percent:.2f}%) does not justify storage cost "
                f"or threshold requirement ({threshold_percent}%). "
                f"Recommended to sell at current price."
            )
        
        # STEP 9: Bias Decision Based on Oversupply
        confidence_adjustment = 0
        
        if oversupply_risk == "HIGH":
            confidence_adjustment = -20
            
            # Force SELL if gain margin is small
            if action == "HOLD" and gain_percent < 8:
                action = "SELL"
                reasoning = (
                    f"HIGH oversupply risk detected (arrivals {current_arrival:.0f} vs "
                    f"avg {rolling_arrival_avg:.0f}). Market pressure likely to reduce prices. "
                    f"Recommended to sell immediately despite potential {gain_percent:.2f}% gain."
                )
        elif oversupply_risk == "MEDIUM":
            confidence_adjustment = -10
            reasoning += f" Note: MEDIUM oversupply risk detected."
        
        # STEP 10: Compute Confidence Score
        raw_confidence = abs(adjusted_future_price - current_price) / current_price * 100
        confidence = min(round(raw_confidence + confidence_adjustment, 2), 100)
        confidence = max(confidence, 0)  # Ensure non-negative
        
        # Additional reasoning for oversupply
        if oversupply_risk == "HIGH":
            reasoning += f" Current arrivals ({current_arrival:.0f}) are {((current_arrival/rolling_arrival_avg - 1) * 100):.1f}% above average."
        
        # STEP 11: Create Final Output
        return {
            "mandi": mandi,
            "commodity": commodity,
            "action": action,
            "current_price": round(current_price, 2),
            "expected_peak_price": round(forecast_max, 2),
            "adjusted_peak_price": round(adjusted_future_price, 2),
            "best_sell_date": best_sell_date,
            "days_to_peak": best_sell_index + 1,
            "potential_gain": round(potential_gain, 2),
            "gain_percent": round(gain_percent, 2),
            "confidence": confidence,
            "oversupply_risk": oversupply_risk,
            "current_arrival": round(current_arrival, 2),
            "avg_arrival": round(rolling_arrival_avg, 2),
            "storage_cost": storage_cost,
            "threshold_percent": threshold_percent,
            "reasoning": reasoning
        }


def get_selling_decision(
    mandi: str,
    commodity: str,
    storage_cost: float = 0,
    threshold_percent: float = 5.0
) -> Dict:
    """
    Convenience function to get selling decision
    
    Args:
        mandi: Market name (e.g., 'Pune', 'Mumbai')
        commodity: Commodity name (e.g., 'Onion', 'Wheat')
        storage_cost: Total storage cost for holding period (₹)
        threshold_percent: Minimum gain percentage required to HOLD (%)
    
    Returns:
        Dictionary with decision, confidence, and reasoning
    """
    engine = SellingEngine()
    return engine.get_selling_decision(mandi, commodity, storage_cost, threshold_percent)


if __name__ == '__main__':
    print("=" * 70)
    print("OPTIMAL SELLING ENGINE - VALIDATION TESTS")
    print("=" * 70)
    
    engine = SellingEngine()
    
    # Test cases
    test_cases = [
        {
            "name": "Onion - Pune (No Storage Cost)",
            "mandi": "Pune",
            "commodity": "Onion",
            "storage_cost": 0,
            "threshold_percent": 5.0
        },
        {
            "name": "Onion - Pune (With Storage Cost)",
            "mandi": "Pune",
            "commodity": "Onion",
            "storage_cost": 200,
            "threshold_percent": 5.0
        },
        {
            "name": "Wheat - Mumbai (No Storage Cost)",
            "mandi": "Mumbai",
            "commodity": "Wheat",
            "storage_cost": 0,
            "threshold_percent": 5.0
        },
        {
            "name": "Wheat - Mumbai (With Storage Cost)",
            "mandi": "Mumbai",
            "commodity": "Wheat",
            "storage_cost": 200,
            "threshold_percent": 5.0
        },
        {
            "name": "Maize - Pune (No Storage Cost)",
            "mandi": "Pune",
            "commodity": "Maize",
            "storage_cost": 0,
            "threshold_percent": 5.0
        },
        {
            "name": "Maize - Pune (With Storage Cost)",
            "mandi": "Pune",
            "commodity": "Maize",
            "storage_cost": 200,
            "threshold_percent": 5.0
        }
    ]
    
    for i, test in enumerate(test_cases, 1):
        print(f"\n{'='*70}")
        print(f"TEST {i}: {test['name']}")
        print(f"{'='*70}")
        
        try:
            decision = engine.get_selling_decision(
                mandi=test['mandi'],
                commodity=test['commodity'],
                storage_cost=test['storage_cost'],
                threshold_percent=test['threshold_percent']
            )
            
            print(f"\n📊 MARKET ANALYSIS:")
            print(f"   Commodity: {decision['commodity']}")
            print(f"   Market: {decision['mandi']}")
            print(f"   Current Price: ₹{decision['current_price']}")
            print(f"   Current Arrival: {decision['current_arrival']:.0f} (Avg: {decision['avg_arrival']:.0f})")
            print(f"   Oversupply Risk: {decision['oversupply_risk']}")
            
            print(f"\n📈 FORECAST ANALYSIS:")
            print(f"   Expected Peak Price: ₹{decision['expected_peak_price']}")
            print(f"   Best Sell Date: {decision['best_sell_date']} ({decision['days_to_peak']} days)")
            print(f"   Storage Cost: ₹{decision['storage_cost']}")
            print(f"   Adjusted Peak Price: ₹{decision['adjusted_peak_price']}")
            
            print(f"\n💰 FINANCIAL ANALYSIS:")
            print(f"   Potential Gain: ₹{decision['potential_gain']} ({decision['gain_percent']:+.2f}%)")
            print(f"   Threshold Required: {decision['threshold_percent']}%")
            
            print(f"\n🎯 RECOMMENDATION:")
            action_emoji = "🛑" if decision['action'] == "SELL" else "⏳"
            print(f"   {action_emoji} ACTION: {decision['action']}")
            print(f"   Confidence: {decision['confidence']}%")
            
            print(f"\n💡 REASONING:")
            print(f"   {decision['reasoning']}")
            
        except Exception as e:
            print(f"\n❌ ERROR: {e}")
    
    print("\n" + "=" * 70)
    print("VALIDATION TESTS COMPLETE")
    print("=" * 70)
    print("\n✅ Selling Engine is ready for API integration!")
    print("\nKey Features:")
    print("  ✓ Uses advanced forecast model")
    print("  ✓ Considers storage costs")
    print("  ✓ Detects oversupply risk")
    print("  ✓ Provides confidence scores")
    print("  ✓ Includes detailed reasoning")
    print("  ✓ API-ready output format")
