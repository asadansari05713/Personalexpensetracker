#!/usr/bin/env python3
"""
Test script for the new Expense Tracker features:
1. Currency Conversion
2. Smart Search & Filters

Run this script to test the new functionality.
"""

import requests
import json
from datetime import datetime, timedelta

# Configuration
BASE_URL = "http://localhost:5000"
TEST_USER_EMAIL = "test@example.com"
TEST_USER_PASSWORD = "password123"

def test_currency_conversion():
    """Test currency conversion functionality"""
    print("🧪 Testing Currency Conversion...")
    
    try:
        # Test getting exchange rates
        response = requests.get(f"{BASE_URL}/api/currency/rates?base=USD")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Exchange rates loaded successfully")
            print(f"   Available currencies: {len(data['available_currencies'])}")
            print(f"   User preferred currency: {data['user_preferred_currency']}")
        else:
            print(f"❌ Failed to get exchange rates: {response.status_code}")
            return False
        
        # Test currency conversion
        response = requests.get(f"{BASE_URL}/api/currency/convert?amount=100&from=USD&to=EUR")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Currency conversion successful")
            print(f"   100 USD = {data['converted_amount']:.2f} EUR")
            print(f"   Exchange rate: {data['exchange_rate']:.4f}")
        else:
            print(f"❌ Failed to convert currency: {response.status_code}")
            return False
        
        return True
        
    except Exception as e:
        print(f"❌ Currency conversion test failed: {e}")
        return False

def test_smart_search():
    """Test smart search functionality"""
    print("\n🧪 Testing Smart Search & Filters...")
    
    try:
        # Test getting expense categories
        response = requests.get(f"{BASE_URL}/api/expenses/categories")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Expense categories loaded: {data['categories']}")
        else:
            print(f"❌ Failed to get categories: {response.status_code}")
            return False
        
        # Test getting expense currencies
        response = requests.get(f"{BASE_URL}/api/expenses/currencies")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Expense currencies loaded: {data['currencies']}")
        else:
            print(f"❌ Failed to get currencies: {response.status_code}")
            return False
        
        # Test advanced search
        search_params = {
            'q': 'food',
            'category': 'Food',
            'date_from': (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d'),
            'date_to': datetime.now().strftime('%Y-%m-%d')
        }
        
        response = requests.get(f"{BASE_URL}/api/expenses/search", params=search_params)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Advanced search successful")
            print(f"   Found {data['total_count']} expenses")
            print(f"   Search parameters: {data['search_params']}")
        else:
            print(f"❌ Advanced search failed: {response.status_code}")
            return False
        
        return True
        
    except Exception as e:
        print(f"❌ Smart search test failed: {e}")
        return False

def test_currency_preference():
    """Test currency preference management"""
    print("\n🧪 Testing Currency Preference Management...")
    
    try:
        # Test getting current preference
        response = requests.get(f"{BASE_URL}/api/currency/preference")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Current currency preference: {data['preferred_currency']}")
        else:
            print(f"❌ Failed to get currency preference: {response.status_code}")
            return False
        
        # Test updating preference
        new_currency = "EUR"
        response = requests.post(f"{BASE_URL}/api/currency/preference", 
                               json={"currency": new_currency})
        if response.status_code == 200:
            print(f"✅ Currency preference updated to {new_currency}")
        else:
            print(f"❌ Failed to update currency preference: {response.status_code}")
            return False
        
        return True
        
    except Exception as e:
        print(f"❌ Currency preference test failed: {e}")
        return False

def main():
    """Run all tests"""
    print("🚀 Expense Tracker Feature Tests")
    print("=" * 50)
    
    # Test currency conversion
    currency_success = test_currency_conversion()
    
    # Test smart search
    search_success = test_smart_search()
    
    # Test currency preference
    preference_success = test_currency_preference()
    
    # Summary
    print("\n" + "=" * 50)
    print("📊 Test Results Summary:")
    print(f"   Currency Conversion: {'✅ PASS' if currency_success else '❌ FAIL'}")
    print(f"   Smart Search: {'✅ PASS' if search_success else '❌ FAIL'}")
    print(f"   Currency Preference: {'✅ PASS' if preference_success else '❌ FAIL'}")
    
    if all([currency_success, search_success, preference_success]):
        print("\n🎉 All tests passed! New features are working correctly.")
    else:
        print("\n⚠️  Some tests failed. Please check the implementation.")
    
    print("\n💡 Note: Make sure the Flask app is running on http://localhost:5000")
    print("   You can start it with: python app.py")

if __name__ == "__main__":
    main()
