from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage
import math

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Pydantic Models
class Restaurant(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    category: List[str]
    cuisine: str
    description: str
    image_url: str
    price_range: str
    price_level: int
    ratings: dict
    overall_rating: float
    address: str
    location: dict
    menu_highlights: List[str]
    worth_it: bool
    best_choice: bool = False
    reviews_count: int
    tags: List[str]
    open_hours: str

class RestaurantCreate(BaseModel):
    name: str
    category: List[str]
    cuisine: str
    description: str
    image_url: str
    price_range: str
    price_level: int
    ratings: dict
    overall_rating: float
    address: str
    location: dict
    menu_highlights: List[str]
    worth_it: bool
    best_choice: bool = False
    reviews_count: int
    tags: List[str]
    open_hours: str

class Favorite(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    restaurant_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FavoriteCreate(BaseModel):
    user_id: str
    restaurant_id: str

class AIExplanationRequest(BaseModel):
    restaurant_name: str
    ratings: dict
    price_range: str
    overall_rating: float
    cuisine: str

class AIExplanationResponse(BaseModel):
    explanation: str

def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance between two points using Haversine formula (in km)"""
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat/2) * math.sin(dlat/2) + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon/2) * math.sin(dlon/2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    return R * c

# Routes
@api_router.get("/")
async def root():
    return {"message": "Food Discovery API"}

@api_router.post("/restaurants", response_model=Restaurant)
async def create_restaurant(restaurant: RestaurantCreate):
    doc = restaurant.model_dump()
    doc['id'] = str(uuid.uuid4())
    await db.restaurants.insert_one(doc)
    return Restaurant(**doc)

@api_router.get("/restaurants", response_model=List[Restaurant])
async def get_restaurants(
    category: Optional[str] = None,
    cuisine: Optional[str] = None,
    price_level: Optional[int] = None,
    best_choice: Optional[bool] = None,
    limit: int = 50
):
    query = {}
    if category:
        query['category'] = category
    if cuisine:
        query['cuisine'] = cuisine
    if price_level:
        query['price_level'] = price_level
    if best_choice is not None:
        query['best_choice'] = best_choice
    
    restaurants = await db.restaurants.find(query, {"_id": 0}).limit(limit).to_list(limit)
    return restaurants

@api_router.get("/restaurants/nearby", response_model=List[Restaurant])
async def get_nearby_restaurants(
    lat: float = Query(..., description="User latitude"),
    lng: float = Query(..., description="User longitude"),
    radius: float = Query(5.0, description="Radius in km"),
    limit: int = 10
):
    restaurants = await db.restaurants.find({}, {"_id": 0}).to_list(100)
    
    nearby = []
    for restaurant in restaurants:
        loc = restaurant.get('location', {})
        rest_lat = loc.get('lat', 0)
        rest_lng = loc.get('lng', 0)
        
        distance = calculate_distance(lat, lng, rest_lat, rest_lng)
        if distance <= radius:
            restaurant['distance'] = round(distance, 2)
            nearby.append(restaurant)
    
    nearby.sort(key=lambda x: x.get('distance', 999))
    return nearby[:limit]

@api_router.get("/restaurants/{restaurant_id}", response_model=Restaurant)
async def get_restaurant(restaurant_id: str):
    restaurant = await db.restaurants.find_one({"id": restaurant_id}, {"_id": 0})
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return Restaurant(**restaurant)

@api_router.get("/recommendations/best-rated", response_model=List[Restaurant])
async def get_best_rated(limit: int = 5):
    restaurants = await db.restaurants.find({}, {"_id": 0}).sort('overall_rating', -1).limit(limit).to_list(limit)
    return restaurants

@api_router.get("/recommendations/budget", response_model=List[Restaurant])
async def get_budget_options(limit: int = 5):
    restaurants = await db.restaurants.find(
        {"price_level": {"$lte": 2}, "overall_rating": {"$gte": 4.0}},
        {"_id": 0}
    ).limit(limit).to_list(limit)
    return restaurants

@api_router.get("/recommendations/worth-it", response_model=List[Restaurant])
async def get_worth_it(limit: int = 5):
    restaurants = await db.restaurants.find(
        {"worth_it": True},
        {"_id": 0}
    ).sort('overall_rating', -1).limit(limit).to_list(limit)
    return restaurants

@api_router.post("/ai/explain", response_model=AIExplanationResponse)
async def get_ai_explanation(request: AIExplanationRequest):
    try:
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            raise HTTPException(status_code=500, detail="AI service not configured")
        
        chat = LlmChat(
            api_key=api_key,
            session_id=f"explain_{uuid.uuid4()}",
            system_message="You are a food expert who provides concise, engaging explanations about why restaurants are recommended."
        ).with_model("gemini", "gemini-3-flash-preview")
        
        prompt = f"""Explain in 2-3 sentences why {request.restaurant_name} is a great choice based on:
- Overall Rating: {request.overall_rating}/5
- Taste: {request.ratings.get('taste', 0)}/5
- Hygiene: {request.ratings.get('hygiene', 0)}/5
- Value: {request.ratings.get('value', 0)}/5
- Price: {request.price_range}
- Cuisine: {request.cuisine}

Make it friendly, specific, and helpful for decision-making."""
        
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        return AIExplanationResponse(explanation=response)
    except Exception as e:
        logging.error(f"AI explanation error: {str(e)}")
        return AIExplanationResponse(
            explanation=f"{request.restaurant_name} stands out with a {request.overall_rating}/5 rating, offering excellent {request.cuisine} at {request.price_range} prices."
        )

@api_router.post("/favorites", response_model=Favorite)
async def add_favorite(favorite: FavoriteCreate):
    existing = await db.favorites.find_one({
        "user_id": favorite.user_id,
        "restaurant_id": favorite.restaurant_id
    })
    
    if existing:
        return Favorite(**{**existing, '_id': str(existing['_id'])})
    
    doc = favorite.model_dump()
    doc['id'] = str(uuid.uuid4())
    doc['created_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.favorites.insert_one(doc)
    return Favorite(**doc)

@api_router.delete("/favorites/{user_id}/{restaurant_id}")
async def remove_favorite(user_id: str, restaurant_id: str):
    result = await db.favorites.delete_one({
        "user_id": user_id,
        "restaurant_id": restaurant_id
    })
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Favorite not found")
    return {"message": "Favorite removed"}

@api_router.get("/favorites/{user_id}", response_model=List[str])
async def get_user_favorites(user_id: str):
    favorites = await db.favorites.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    return [fav['restaurant_id'] for fav in favorites]

@api_router.get("/categories")
async def get_categories():
    return [
        {"name": "Veg", "icon": "Leaf", "color": "#4F772D"},
        {"name": "Non-Veg", "icon": "Drumstick", "color": "#C62828"},
        {"name": "Vegan", "icon": "Sprout", "color": "#2E7D32"},
        {"name": "Street Food", "icon": "Pizza", "color": "#F57C00"},
        {"name": "Desserts", "icon": "IceCream", "color": "#D81B60"},
        {"name": "Beverages", "icon": "Coffee", "color": "#5D4037"}
    ]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

@app.on_event("startup")
async def seed_data():
    """Seed initial restaurant data if collection is empty"""
    count = await db.restaurants.count_documents({})
    if count == 0:
        sample_restaurants = [
            {
                "id": str(uuid.uuid4()),
                "name": "The Green Bowl",
                "category": ["Veg", "Vegan"],
                "cuisine": "Healthy Bowls",
                "description": "Fresh, organic ingredients in customizable Buddha bowls",
                "image_url": "https://images.unsplash.com/photo-1607328727087-41b64270f347",
                "price_range": "$12-$18",
                "price_level": 2,
                "ratings": {"taste": 4.5, "hygiene": 5.0, "portion": 4.0, "value": 4.5},
                "overall_rating": 4.5,
                "address": "123 Green St, Downtown",
                "location": {"lat": 37.7749, "lng": -122.4194},
                "menu_highlights": ["Buddha Bowl", "Quinoa Salad", "Green Smoothie"],
                "worth_it": True,
                "best_choice": True,
                "reviews_count": 342,
                "tags": ["Organic", "Healthy", "Instagram-worthy"],
                "open_hours": "9 AM - 9 PM"
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Burger Paradise",
                "category": ["Non-Veg"],
                "cuisine": "American",
                "description": "Gourmet burgers with premium ingredients and creative toppings",
                "image_url": "https://images.unsplash.com/photo-1662211332151-7e22b88ae260",
                "price_range": "$15-$25",
                "price_level": 3,
                "ratings": {"taste": 4.8, "hygiene": 4.5, "portion": 5.0, "value": 4.0},
                "overall_rating": 4.6,
                "address": "456 Main Ave, Midtown",
                "location": {"lat": 37.7849, "lng": -122.4094},
                "menu_highlights": ["Truffle Burger", "BBQ Bacon Burger", "Loaded Fries"],
                "worth_it": True,
                "best_choice": False,
                "reviews_count": 567,
                "tags": ["Comfort Food", "Best Burgers", "Late Night"],
                "open_hours": "11 AM - 11 PM"
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Taco Street",
                "category": ["Street Food", "Non-Veg", "Veg"],
                "cuisine": "Mexican",
                "description": "Authentic street tacos with bold flavors and fresh salsa",
                "image_url": "https://images.unsplash.com/photo-1609501676725-7186f017a4b7",
                "price_range": "$8-$15",
                "price_level": 1,
                "ratings": {"taste": 4.7, "hygiene": 4.0, "portion": 4.5, "value": 5.0},
                "overall_rating": 4.5,
                "address": "789 Food Truck Lane",
                "location": {"lat": 37.7649, "lng": -122.4294},
                "menu_highlights": ["Carne Asada Tacos", "Fish Tacos", "Elote"],
                "worth_it": True,
                "best_choice": False,
                "reviews_count": 892,
                "tags": ["Cheap Eats", "Authentic", "Quick Bite"],
                "open_hours": "10 AM - 10 PM"
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Sweet Dreams Bakery",
                "category": ["Desserts", "Veg"],
                "cuisine": "Bakery & Desserts",
                "description": "Artisanal pastries and cakes made fresh daily",
                "image_url": "https://images.unsplash.com/photo-1680119075982-ca8e7c0c4616",
                "price_range": "$5-$12",
                "price_level": 2,
                "ratings": {"taste": 5.0, "hygiene": 5.0, "portion": 4.0, "value": 4.5},
                "overall_rating": 4.7,
                "address": "234 Sugar Lane",
                "location": {"lat": 37.7949, "lng": -122.3994},
                "menu_highlights": ["Chocolate Croissant", "Cheesecake", "Macarons"],
                "worth_it": True,
                "best_choice": False,
                "reviews_count": 423,
                "tags": ["Pastries", "Coffee", "Cozy"],
                "open_hours": "7 AM - 8 PM"
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Brew & Bean",
                "category": ["Beverages", "Veg"],
                "cuisine": "Coffee Shop",
                "description": "Specialty coffee and artisan drinks in a modern setting",
                "image_url": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085",
                "price_range": "$4-$8",
                "price_level": 2,
                "ratings": {"taste": 4.6, "hygiene": 4.8, "portion": 4.0, "value": 4.3},
                "overall_rating": 4.4,
                "address": "567 Coffee St",
                "location": {"lat": 37.7549, "lng": -122.4394},
                "menu_highlights": ["Flat White", "Cold Brew", "Matcha Latte"],
                "worth_it": False,
                "best_choice": False,
                "reviews_count": 678,
                "tags": ["WiFi", "Study Spot", "Trendy"],
                "open_hours": "6 AM - 10 PM"
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Spice Garden",
                "category": ["Veg", "Vegan"],
                "cuisine": "Indian",
                "description": "Traditional Indian cuisine with modern plant-based options",
                "image_url": "https://images.unsplash.com/photo-1585937421612-70a008356fbe",
                "price_range": "$10-$20",
                "price_level": 2,
                "ratings": {"taste": 4.8, "hygiene": 4.7, "portion": 4.5, "value": 4.6},
                "overall_rating": 4.7,
                "address": "890 Spice Rd",
                "location": {"lat": 37.7449, "lng": -122.4494},
                "menu_highlights": ["Palak Paneer", "Biryani", "Samosas"],
                "worth_it": True,
                "best_choice": False,
                "reviews_count": 734,
                "tags": ["Spicy", "Authentic", "Family-Friendly"],
                "open_hours": "11 AM - 10 PM"
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Ocean's Catch",
                "category": ["Non-Veg"],
                "cuisine": "Seafood",
                "description": "Fresh catch daily with sustainable sourcing",
                "image_url": "https://images.unsplash.com/photo-1559737558-2f5a76fc7ea5",
                "price_range": "$20-$40",
                "price_level": 3,
                "ratings": {"taste": 4.9, "hygiene": 5.0, "portion": 4.5, "value": 4.0},
                "overall_rating": 4.6,
                "address": "123 Harbor View",
                "location": {"lat": 37.8049, "lng": -122.3894},
                "menu_highlights": ["Grilled Salmon", "Lobster Roll", "Oysters"],
                "worth_it": True,
                "best_choice": False,
                "reviews_count": 445,
                "tags": ["Fine Dining", "Sustainable", "Romantic"],
                "open_hours": "5 PM - 11 PM"
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Noodle House",
                "category": ["Non-Veg", "Veg"],
                "cuisine": "Asian Fusion",
                "description": "Hand-pulled noodles and authentic Asian flavors",
                "image_url": "https://images.unsplash.com/photo-1588137378633-dea1336ce1e2",
                "price_range": "$9-$16",
                "price_level": 1,
                "ratings": {"taste": 4.6, "hygiene": 4.3, "portion": 5.0, "value": 4.8},
                "overall_rating": 4.7,
                "address": "345 Noodle Way",
                "location": {"lat": 37.7349, "lng": -122.4594},
                "menu_highlights": ["Dan Dan Noodles", "Pho", "Pad Thai"],
                "worth_it": True,
                "best_choice": False,
                "reviews_count": 1023,
                "tags": ["Comfort Food", "Generous Portions", "Quick Service"],
                "open_hours": "11 AM - 9 PM"
            }
        ]
        await db.restaurants.insert_many(sample_restaurants)
        logger.info(f"Seeded {len(sample_restaurants)} restaurants")