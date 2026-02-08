import requests
import sys
import json
from datetime import datetime

class FoodDiscoveryAPITester:
    def __init__(self, base_url="https://eatwise-13.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        self.user_id = f"test_user_{datetime.now().strftime('%H%M%S')}"

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            
            result = {
                "test_name": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success,
                "response_data": None
            }

            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    result["response_data"] = response.json()
                except:
                    result["response_data"] = response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                    result["error"] = error_data
                except:
                    print(f"   Error: {response.text}")
                    result["error"] = response.text

            self.test_results.append(result)
            return success, result.get("response_data", {})

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            result = {
                "test_name": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": "ERROR",
                "success": False,
                "error": str(e)
            }
            self.test_results.append(result)
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_get_categories(self):
        """Test categories endpoint"""
        success, response = self.run_test("Get Categories", "GET", "categories", 200)
        if success and isinstance(response, list) and len(response) == 6:
            print(f"   ✅ Found {len(response)} categories as expected")
            return True
        elif success:
            print(f"   ⚠️  Expected 6 categories, got {len(response) if isinstance(response, list) else 'invalid format'}")
        return success

    def test_get_restaurants(self):
        """Test restaurants endpoint"""
        success, response = self.run_test("Get All Restaurants", "GET", "restaurants", 200)
        if success and isinstance(response, list):
            print(f"   ✅ Found {len(response)} restaurants")
            return response
        return []

    def test_get_restaurant_by_id(self, restaurant_id):
        """Test get single restaurant"""
        return self.run_test("Get Restaurant by ID", "GET", f"restaurants/{restaurant_id}", 200)

    def test_get_restaurants_by_category(self, category="Veg"):
        """Test restaurants filtered by category"""
        return self.run_test("Get Restaurants by Category", "GET", "restaurants", 200, params={"category": category})

    def test_get_best_rated(self):
        """Test best rated recommendations"""
        return self.run_test("Get Best Rated", "GET", "recommendations/best-rated", 200)

    def test_get_budget_options(self):
        """Test budget recommendations"""
        return self.run_test("Get Budget Options", "GET", "recommendations/budget", 200)

    def test_get_worth_it(self):
        """Test worth it recommendations"""
        return self.run_test("Get Worth It", "GET", "recommendations/worth-it", 200)

    def test_nearby_restaurants(self):
        """Test nearby restaurants with sample coordinates"""
        params = {"lat": 37.7749, "lng": -122.4194, "radius": 10}
        return self.run_test("Get Nearby Restaurants", "GET", "restaurants/nearby", 200, params=params)

    def test_ai_explanation(self, restaurant_data):
        """Test AI explanation endpoint"""
        if not restaurant_data:
            print("⚠️  Skipping AI test - no restaurant data available")
            return False
        
        ai_request = {
            "restaurant_name": restaurant_data.get("name", "Test Restaurant"),
            "ratings": restaurant_data.get("ratings", {"taste": 4.5, "hygiene": 4.0, "value": 4.0}),
            "price_range": restaurant_data.get("price_range", "$10-$20"),
            "overall_rating": restaurant_data.get("overall_rating", 4.5),
            "cuisine": restaurant_data.get("cuisine", "Test Cuisine")
        }
        
        success, response = self.run_test("AI Explanation", "POST", "ai/explain", 200, data=ai_request)
        if success and "explanation" in response:
            print(f"   ✅ AI Response: {response['explanation'][:100]}...")
        return success

    def test_favorites_flow(self, restaurant_id):
        """Test complete favorites flow"""
        # Add to favorites
        favorite_data = {"user_id": self.user_id, "restaurant_id": restaurant_id}
        success1, _ = self.run_test("Add Favorite", "POST", "favorites", 200, data=favorite_data)
        
        # Get user favorites
        success2, favorites = self.run_test("Get User Favorites", "GET", f"favorites/{self.user_id}", 200)
        
        # Remove from favorites
        success3, _ = self.run_test("Remove Favorite", "DELETE", f"favorites/{self.user_id}/{restaurant_id}", 200)
        
        return success1 and success2 and success3

def main():
    print("🍽️  Starting Food Discovery API Tests")
    print("=" * 50)
    
    tester = FoodDiscoveryAPITester()
    
    # Test basic endpoints
    tester.test_root_endpoint()
    tester.test_get_categories()
    
    # Test restaurants
    restaurants = tester.test_get_restaurants()
    restaurant_id = None
    restaurant_data = None
    
    if restaurants:
        restaurant_id = restaurants[0].get("id")
        restaurant_data = restaurants[0]
        print(f"   Using restaurant ID: {restaurant_id}")
        
        # Test individual restaurant
        tester.test_get_restaurant_by_id(restaurant_id)
        
        # Test favorites flow
        tester.test_favorites_flow(restaurant_id)
    
    # Test category filtering
    tester.test_get_restaurants_by_category("Veg")
    
    # Test recommendations
    tester.test_get_best_rated()
    tester.test_get_budget_options()
    tester.test_get_worth_it()
    
    # Test geolocation
    tester.test_nearby_restaurants()
    
    # Test AI explanation (this might take a few seconds)
    if restaurant_data:
        print("\n🤖 Testing AI Integration (this may take a moment)...")
        tester.test_ai_explanation(restaurant_data)
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("❌ Some tests failed")
        failed_tests = [t for t in tester.test_results if not t["success"]]
        print("\nFailed tests:")
        for test in failed_tests:
            print(f"  - {test['test_name']}: {test.get('error', 'Status mismatch')}")
        return 1

if __name__ == "__main__":
    sys.exit(main())