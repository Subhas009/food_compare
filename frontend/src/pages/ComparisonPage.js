import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Star, ArrowRight, X } from "lucide-react";
import { Button } from "../components/ui/button";
import RestaurantCard from "../components/RestaurantCard";
import { Progress } from "../components/ui/progress";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function ComparisonPage({ userId }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [allRestaurants, setAllRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRestaurants();
    fetchAllRestaurants();
  }, [searchParams]);

  const fetchRestaurants = async () => {
    const ids = searchParams.get("ids")?.split(",") || [];
    if (ids.length === 0) {
      setLoading(false);
      return;
    }

    try {
      const promises = ids.map((id) => axios.get(`${API}/restaurants/${id}`));
      const responses = await Promise.all(promises);
      setRestaurants(responses.map((r) => r.data));
      setLoading(false);
    } catch (error) {
      console.error("Error fetching restaurants:", error);
      toast.error("Failed to load restaurants");
      setLoading(false);
    }
  };

  const fetchAllRestaurants = async () => {
    try {
      const response = await axios.get(`${API}/restaurants?limit=50`);
      setAllRestaurants(response.data);
    } catch (error) {
      console.error("Error fetching restaurants:", error);
    }
  };

  const addToCompare = (restaurant) => {
    if (restaurants.length >= 3) {
      toast.error("Maximum 3 restaurants can be compared");
      return;
    }
    if (restaurants.find((r) => r.id === restaurant.id)) {
      toast.error("Restaurant already in comparison");
      return;
    }
    const newIds = [...restaurants.map((r) => r.id), restaurant.id].join(",");
    navigate(`/compare?ids=${newIds}`);
  };

  const removeFromCompare = (restaurantId) => {
    const newIds = restaurants
      .filter((r) => r.id !== restaurantId)
      .map((r) => r.id)
      .join(",");
    if (newIds) {
      navigate(`/compare?ids=${newIds}`);
    } else {
      navigate("/compare");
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
    <div className="min-h-screen pt-32 px-6 lg:px-12 max-w-7xl mx-auto" data-testid="comparison-page">
      <h1 className="font-heading text-5xl font-bold mb-4">Compare Restaurants</h1>
      <p className="text-lg text-muted-foreground mb-12">
        Side-by-side comparison to help you decide faster
      </p>

      {restaurants.length === 0 ? (
        <div data-testid="empty-comparison">
          <div className="text-center py-12 bg-card border border-border rounded-2xl mb-12">
            <p className="text-lg text-muted-foreground mb-6">
              No restaurants selected for comparison. Add up to 3 restaurants to compare.
            </p>
          </div>

          <h2 className="font-heading text-3xl font-bold mb-8">Select Restaurants to Compare</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {allRestaurants.slice(0, 9).map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
                onAddToCompare={addToCompare}
              />
            ))}
          </div>
        </div>
      ) : (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {restaurants.map((restaurant) => (
              <div key={restaurant.id} className="relative" data-testid="comparison-card">
                <button
                  onClick={() => removeFromCompare(restaurant.id)}
                  className="absolute -top-3 -right-3 z-10 bg-destructive text-white rounded-full p-2 hover:bg-destructive/90 transition-colors"
                  data-testid="remove-comparison-btn"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="bg-card border border-border rounded-2xl overflow-hidden">
                  <img
                    src={restaurant.image_url}
                    alt={restaurant.name}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="font-heading text-2xl font-bold">{restaurant.name}</h3>
                      <div className="rating-badge text-white px-3 py-1 rounded-lg flex items-center gap-1">
                        <Star className="w-4 h-4 fill-white" />
                        {restaurant.overall_rating}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold">Taste</span>
                          <span className="text-sm font-bold text-primary">
                            {restaurant.ratings.taste}/5
                          </span>
                        </div>
                        <Progress value={restaurant.ratings.taste * 20} className="h-2" />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold">Hygiene</span>
                          <span className="text-sm font-bold text-primary">
                            {restaurant.ratings.hygiene}/5
                          </span>
                        </div>
                        <Progress value={restaurant.ratings.hygiene * 20} className="h-2" />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold">Value</span>
                          <span className="text-sm font-bold text-primary">
                            {restaurant.ratings.value}/5
                          </span>
                        </div>
                        <Progress value={restaurant.ratings.value * 20} className="h-2" />
                      </div>

                      <div className="pt-4 border-t border-border">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold">Price Range</span>
                          <span className="text-sm font-bold">{restaurant.price_range}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold">Reviews</span>
                          <span className="text-sm">{restaurant.reviews_count}</span>
                        </div>
                      </div>

                      <Button
                        onClick={() => navigate(`/restaurant/${restaurant.id}`)}
                        className="w-full rounded-full mt-4"
                        data-testid="view-details-btn"
                      >
                        View Details
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {restaurants.length < 3 && (
            <div>
              <h2 className="font-heading text-3xl font-bold mb-8">
                Add More Restaurants ({restaurants.length}/3)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {allRestaurants
                  .filter((r) => !restaurants.find((cr) => cr.id === r.id))
                  .slice(0, 6)
                  .map((restaurant) => (
                    <RestaurantCard
                      key={restaurant.id}
                      restaurant={restaurant}
                      onAddToCompare={addToCompare}
                    />
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}