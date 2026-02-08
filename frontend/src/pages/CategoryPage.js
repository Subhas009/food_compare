import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import RestaurantCard from "../components/RestaurantCard";
import { Filter } from "lucide-react";
import { Button } from "../components/ui/button";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function CategoryPage({ userId }) {
  const { category } = useParams();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [priceFilter, setPriceFilter] = useState(null);

  useEffect(() => {
    fetchRestaurants();
  }, [category]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/restaurants`, {
        params: {
          category,
          limit: 50,
        },
      });
      setRestaurants(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching restaurants:", error);
      toast.error("Failed to load restaurants");
      setLoading(false);
    }
  };

  const filteredRestaurants = priceFilter
    ? restaurants.filter((r) => r.price_level === priceFilter)
    : restaurants;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20" data-testid="loading-spinner">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 px-6 lg:px-12 max-w-7xl mx-auto" data-testid="category-page">
      <div className="mb-12">
        <h1 className="font-heading text-5xl font-bold mb-4">{category} Restaurants</h1>
        <p className="text-lg text-muted-foreground">
          Explore the best {category.toLowerCase()} options near you
        </p>
      </div>

      <div className="flex items-center gap-4 mb-8" data-testid="filter-section">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-muted-foreground" />
          <span className="font-semibold">Filter by Price:</span>
        </div>
        <Button
          variant={priceFilter === null ? "default" : "outline"}
          onClick={() => setPriceFilter(null)}
          className="rounded-full"
          data-testid="filter-all"
        >
          All
        </Button>
        <Button
          variant={priceFilter === 1 ? "default" : "outline"}
          onClick={() => setPriceFilter(1)}
          className="rounded-full"
          data-testid="filter-budget"
        >
          $ Budget
        </Button>
        <Button
          variant={priceFilter === 2 ? "default" : "outline"}
          onClick={() => setPriceFilter(2)}
          className="rounded-full"
          data-testid="filter-moderate"
        >
          $$ Moderate
        </Button>
        <Button
          variant={priceFilter === 3 ? "default" : "outline"}
          onClick={() => setPriceFilter(3)}
          className="rounded-full"
          data-testid="filter-premium"
        >
          $$$ Premium
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredRestaurants.map((restaurant) => (
          <RestaurantCard key={restaurant.id} restaurant={restaurant} />
        ))}
      </div>

      {filteredRestaurants.length === 0 && (
        <div className="text-center py-20" data-testid="no-results">
          <p className="text-lg text-muted-foreground">No restaurants found in this category</p>
        </div>
      )}
    </div>
  );
}