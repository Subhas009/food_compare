import { useState, useEffect } from "react";
import { Search, MapPin, TrendingUp, DollarSign, Sparkles } from "lucide-react";
import axios from "axios";
import { motion } from "framer-motion";
import RestaurantCard from "../components/RestaurantCard";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import { Link } from "react-router-dom";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function HomePage({ userId }) {
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [userLocation, setUserLocation] = useState(null);
  const [nearbyRestaurants, setNearbyRestaurants] = useState([]);
  const [bestRated, setBestRated] = useState([]);
  const [budgetOptions, setBudgetOptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    getUserLocation();
  }, []);

  const fetchData = async () => {
    try {
      const [restaurantsRes, categoriesRes, bestRatedRes, budgetRes] = await Promise.all([
        axios.get(`${API}/restaurants?limit=8`),
        axios.get(`${API}/categories`),
        axios.get(`${API}/recommendations/best-rated?limit=4`),
        axios.get(`${API}/recommendations/budget?limit=4`),
      ]);

      setRestaurants(restaurantsRes.data);
      setCategories(categoriesRes.data);
      setBestRated(bestRatedRes.data);
      setBudgetOptions(budgetRes.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load data");
      setLoading(false);
    }
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          
          try {
            const response = await axios.get(
              `${API}/restaurants/nearby?lat=${latitude}&lng=${longitude}&radius=10&limit=4`
            );
            setNearbyRestaurants(response.data);
          } catch (error) {
            console.error("Error fetching nearby restaurants:", error);
          }
        },
        (error) => {
          console.log("Location access denied:", error);
        }
      );
    }
  };

  const filteredRestaurants = restaurants.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.cuisine.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading-spinner">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20">
      <section
        className="relative h-[600px] flex items-center justify-center overflow-hidden"
        data-testid="hero-section"
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1662211332151-7e22b88ae260')",
          }}
        >
          <div className="hero-gradient absolute inset-0"></div>
        </div>

        <div className="relative z-10 text-center px-6 max-w-4xl">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 tracking-tight"
          >
            Discover the Best Food Near You
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg md:text-xl text-white/90 mb-10"
          >
            Smart recommendations • Price transparency • Quality ratings
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex gap-4 max-w-2xl mx-auto"
          >
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search for restaurants or cuisines..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 rounded-full bg-white dark:bg-card border-0 shadow-2xl text-base"
                data-testid="search-input"
              />
            </div>
            <Button
              size="lg"
              className="rounded-full px-8 h-14 bg-primary hover:bg-primary/90 shadow-2xl font-semibold"
              data-testid="search-button"
            >
              Search
            </Button>
          </motion.div>
        </div>
      </section>

      <section className="py-20 px-6 lg:px-12 max-w-7xl mx-auto" data-testid="categories-section">
        <h2 className="font-heading text-4xl font-bold mb-12 text-center">Browse by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.map((category) => (
            <Link
              key={category.name}
              to={`/category/${category.name}`}
              className="group"
              data-testid={`category-${category.name.toLowerCase().replace(/ /g, '-')}`}
            >
              <div
                className="aspect-square rounded-2xl overflow-hidden relative cursor-pointer transition-all duration-500 hover:shadow-2xl"
                style={{ backgroundColor: category.color + "20" }}
              >
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-gradient-to-t from-black/60 to-transparent group-hover:from-black/70 transition-all">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center mb-2 font-bold text-2xl"
                    style={{ backgroundColor: category.color, color: "white" }}
                  >
                    {category.name[0]}
                  </div>
                  <span className="text-white font-semibold text-center text-sm">
                    {category.name}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {nearbyRestaurants.length > 0 && (
        <section
          className="py-20 px-6 lg:px-12 max-w-7xl mx-auto"
          data-testid="nearby-section"
        >
          <div className="flex items-center gap-3 mb-12">
            <MapPin className="w-8 h-8 text-primary" />
            <h2 className="font-heading text-4xl font-bold">Near You</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {nearbyRestaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        </section>
      )}

      <section className="py-20 px-6 lg:px-12 max-w-7xl mx-auto" data-testid="best-rated-section">
        <div className="flex items-center gap-3 mb-12">
          <TrendingUp className="w-8 h-8 text-primary" />
          <h2 className="font-heading text-4xl font-bold">Best Rated Today</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {bestRated.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      </section>

      <section className="py-20 px-6 lg:px-12 max-w-7xl mx-auto" data-testid="budget-section">
        <div className="flex items-center gap-3 mb-12">
          <DollarSign className="w-8 h-8 text-secondary" />
          <h2 className="font-heading text-4xl font-bold">Best Budget Options</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {budgetOptions.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      </section>

      <section className="py-20 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-12">
          <Sparkles className="w-8 h-8 text-primary" />
          <h2 className="font-heading text-4xl font-bold">All Restaurants</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredRestaurants.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      </section>
    </div>
  );
}