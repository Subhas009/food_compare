import { Star, MapPin, TrendingUp, DollarSign } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export const RestaurantCard = ({ restaurant, onAddToCompare }) => {
  const priceColor =
    restaurant.price_level === 1
      ? "text-green-600 dark:text-green-400"
      : restaurant.price_level === 2
      ? "text-yellow-600 dark:text-yellow-400"
      : "text-orange-600 dark:text-orange-400";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="group relative bg-card border border-border/50 hover:border-primary/30 shadow-sm hover:shadow-xl transition-all duration-500 overflow-hidden rounded-2xl"
      data-testid="restaurant-card"
    >
      <Link to={`/restaurant/${restaurant.id}`} className="block">
        <div className="relative h-56 overflow-hidden">
          <img
            src={restaurant.image_url}
            alt={restaurant.name}
            className="w-full h-full object-cover image-hover"
          />
          {restaurant.best_choice && (
            <div
              className="absolute top-4 right-4 rating-badge text-white px-4 py-2 rounded-lg shadow-lg font-bold text-sm"
              data-testid="best-choice-badge"
            >
              Best Choice
            </div>
          )}
          {restaurant.worth_it && (
            <div
              className="absolute top-4 left-4 bg-secondary text-white px-3 py-1 rounded-lg text-xs font-semibold"
              data-testid="worth-it-badge"
            >
              Worth It!
            </div>
          )}
        </div>

        <div className="p-6">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="font-heading text-xl font-bold mb-1 group-hover:text-primary transition-colors">
                {restaurant.name}
              </h3>
              <p className="text-sm text-muted-foreground">{restaurant.cuisine}</p>
            </div>
            <div className="rating-badge text-white px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold">
              <Star className="w-4 h-4 fill-white" />
              {restaurant.overall_rating}
            </div>
          </div>

          <p className="text-sm text-foreground/80 mb-4 line-clamp-2">{restaurant.description}</p>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-muted-foreground">
              <MapPin className="w-4 h-4" />
              <span className="text-xs">{restaurant.address.split(",")[0]}</span>
            </div>
            <div className={`flex items-center gap-1 font-semibold ${priceColor}`}>
              <DollarSign className="w-4 h-4" />
              {restaurant.price_range}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <TrendingUp className="w-3 h-3" />
            {restaurant.reviews_count} reviews
          </div>
        </div>
        {onAddToCompare && (
          <div className="p-6 pt-0">
            <button
              onClick={(e) => {
                e.preventDefault();
                onAddToCompare(restaurant);
              }}
              className="w-full bg-primary text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-primary/90 transition-all"
              data-testid="add-to-compare-btn"
            >
              Add to Compare
            </button>
          </div>
        )}
      </Link>

      
    </motion.div>
  );
};

export default RestaurantCard;