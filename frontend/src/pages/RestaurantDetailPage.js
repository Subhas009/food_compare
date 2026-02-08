import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Star,
  MapPin,
  Clock,
  Heart,
  Share2,
  ArrowLeft,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Progress } from "../components/ui/progress";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function RestaurantDetailPage({ userId }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [aiExplanation, setAiExplanation] = useState("");
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    fetchRestaurant();
    checkFavorite();
  }, [id]);

  const fetchRestaurant = async () => {
    try {
      const response = await axios.get(`${API}/restaurants/${id}`);
      setRestaurant(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching restaurant:", error);
      toast.error("Restaurant not found");
      navigate("/");
    }
  };

  const checkFavorite = async () => {
    try {
      const response = await axios.get(`${API}/favorites/${userId}`);
      setIsFavorite(response.data.includes(id));
    } catch (error) {
      console.error("Error checking favorites:", error);
    }
  };

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        await axios.delete(`${API}/favorites/${userId}/${id}`);
        setIsFavorite(false);
        toast.success("Removed from favorites");
      } else {
        await axios.post(`${API}/favorites`, {
          user_id: userId,
          restaurant_id: id,
        });
        setIsFavorite(true);
        toast.success("Added to favorites");
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
      toast.error("Failed to update favorites");
    }
  };

  const getAIExplanation = async () => {
    if (!restaurant) return;
    
    try {
      setLoadingAI(true);
      const response = await axios.post(`${API}/ai/explain`, {
        restaurant_name: restaurant.name,
        ratings: restaurant.ratings,
        price_range: restaurant.price_range,
        overall_rating: restaurant.overall_rating,
        cuisine: restaurant.cuisine,
      });
      setAiExplanation(response.data.explanation);
    } catch (error) {
      console.error("Error getting AI explanation:", error);
      toast.error("Failed to get AI explanation");
    } finally {
      setLoadingAI(false);
    }
  };

  if (loading || !restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading-spinner">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20" data-testid="restaurant-detail-page">
      <div className="relative h-[500px] overflow-hidden">
        <img
          src={restaurant.image_url}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
        <div className="hero-gradient absolute inset-0"></div>

        <div className="absolute top-8 left-8">
          <Button
            onClick={() => navigate(-1)}
            variant="secondary"
            size="icon"
            className="rounded-full"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </div>

        <div className="absolute bottom-8 left-8 right-8 text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-heading text-5xl md:text-6xl font-bold mb-4">
              {restaurant.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-lg">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                <span>{restaurant.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span>{restaurant.open_hours}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center gap-4">
              <div className="rating-badge text-white px-6 py-3 rounded-2xl flex items-center gap-2 text-2xl font-bold">
                <Star className="w-6 h-6 fill-white" />
                {restaurant.overall_rating}
              </div>
              <div className="text-muted-foreground">{restaurant.reviews_count} reviews</div>
              {restaurant.best_choice && (
                <div className="bg-primary text-white px-4 py-2 rounded-full font-semibold" data-testid="best-choice-badge">
                  Best Overall Choice
                </div>
              )}
              {restaurant.worth_it && (
                <div className="bg-secondary text-white px-4 py-2 rounded-full font-semibold" data-testid="worth-it-badge">
                  Worth It!
                </div>
              )}
            </div>

            <div>
              <h2 className="font-heading text-3xl font-bold mb-4">About</h2>
              <p className="text-lg text-foreground/80 leading-relaxed">{restaurant.description}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                {restaurant.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-muted rounded-full text-sm font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-heading text-3xl font-bold mb-6">Quality Ratings</h2>
              <div className="space-y-4">
                {Object.entries(restaurant.ratings).map(([key, value]) => (
                  <div key={key}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold capitalize">{key}</span>
                      <span className="text-primary font-bold">{value}/5</span>
                    </div>
                    <Progress value={value * 20} className="h-2" />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-heading text-3xl font-bold mb-4">Menu Highlights</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {restaurant.menu_highlights.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 p-4 bg-card border border-border rounded-xl"
                  >
                    <UtensilsCrossed className="w-5 h-5 text-primary" />
                    <span className="font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6 rounded-2xl" data-testid="ai-explanation-section">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles className="w-6 h-6 text-primary" />
                <h2 className="font-heading text-2xl font-bold">Why This Place?</h2>
              </div>
              {!aiExplanation ? (
                <Button
                  onClick={getAIExplanation}
                  disabled={loadingAI}
                  className="rounded-full"
                  data-testid="get-ai-explanation-btn"
                >
                  {loadingAI ? "Generating..." : "Get AI Recommendation"}
                </Button>
              ) : (
                <p className="text-lg leading-relaxed" data-testid="ai-explanation-text">{aiExplanation}</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-28 bg-card border border-border rounded-2xl p-6 space-y-6">
              <div>
                <h3 className="font-heading text-2xl font-bold mb-4">Price Range</h3>
                <div className="text-3xl font-bold text-primary">{restaurant.price_range}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {restaurant.price_level === 1
                    ? "Budget-Friendly"
                    : restaurant.price_level === 2
                    ? "Moderate"
                    : "Premium"}
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={toggleFavorite}
                  variant={isFavorite ? "default" : "outline"}
                  className="w-full rounded-full h-12 text-base font-semibold"
                  data-testid="favorite-button"
                >
                  <Heart className={`w-5 h-5 mr-2 ${isFavorite ? "fill-white" : ""}`} />
                  {isFavorite ? "Saved" : "Save to Favorites"}
                </Button>

                <Button
                  variant="outline"
                  className="w-full rounded-full h-12 text-base font-semibold"
                  data-testid="share-button"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    toast.success("Link copied to clipboard");
                  }}
                >
                  <Share2 className="w-5 h-5 mr-2" />
                  Share
                </Button>
              </div>

              <div className="pt-6 border-t border-border">
                <h4 className="font-semibold mb-3">Categories</h4>
                <div className="flex flex-wrap gap-2">
                  {restaurant.category.map((cat) => (
                    <span
                      key={cat}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}