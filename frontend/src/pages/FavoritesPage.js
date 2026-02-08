import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import axios from "axios";
import RestaurantCard from "../components/RestaurantCard";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function FavoritesPage({ userId }) {
  const [favorites, setFavorites] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, [userId]);

  const fetchFavorites = async () => {
    try {
      const favoritesRes = await axios.get(`${API}/favorites/${userId}`);
      const restaurantIds = favoritesRes.data;

      if (restaurantIds.length === 0) {
        setLoading(false);
        return;
      }

      const restaurantPromises = restaurantIds.map((id) =>
        axios.get(`${API}/restaurants/${id}`).catch(() => null)
      );
      const restaurantResponses = await Promise.all(restaurantPromises);
      const validRestaurants = restaurantResponses
        .filter((r) => r !== null)
        .map((r) => r.data);

      setRestaurants(validRestaurants);
      setFavorites(restaurantIds);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      toast.error("Failed to load favorites");
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20" data-testid="loading-spinner">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 px-6 lg:px-12 max-w-7xl mx-auto" data-testid="favorites-page">
      <div className="flex items-center gap-4 mb-12">
        <Heart className="w-10 h-10 text-primary fill-primary" />
        <div>
          <h1 className="font-heading text-5xl font-bold">My Favorites</h1>
          <p className="text-lg text-muted-foreground mt-2">
            {restaurants.length} saved {restaurants.length === 1 ? "restaurant" : "restaurants"}
          </p>
        </div>
      </div>

      {restaurants.length === 0 ? (
        <div className="text-center py-20" data-testid="empty-favorites">
          <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="font-heading text-2xl font-bold mb-2">No favorites yet</h2>
          <p className="text-lg text-muted-foreground">
            Start exploring and save your favorite restaurants
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {restaurants.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      )}
    </div>
  );
}