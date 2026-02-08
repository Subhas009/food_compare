import { CheckCircle, Star, Sparkles, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

export default function HowItWorksPage() {
  const features = [
    {
      icon: Star,
      title: "Aggregated Ratings",
      description:
        "We collect ratings from multiple reviewers and aggregate them into clear quality scores for taste, hygiene, portion size, and value-for-money.",
    },
    {
      icon: TrendingUp,
      title: "Smart Recommendations",
      description:
        "Our algorithm analyzes ratings, reviews, prices, and location to recommend the best places based on your preferences and budget.",
    },
    {
      icon: Sparkles,
      title: "AI-Powered Insights",
      description:
        "Get personalized explanations about why a restaurant is recommended, powered by advanced AI that understands food quality and value.",
    },
  ];

  const steps = [
    {
      number: "1",
      title: "Search or Browse",
      description: "Find restaurants by category, cuisine, or search for specific places.",
    },
    {
      number: "2",
      title: "Compare Quality & Price",
      description: "See detailed ratings and price transparency to make informed decisions.",
    },
    {
      number: "3",
      title: "Get AI Recommendations",
      description: "Understand why a place is recommended with AI-generated insights.",
    },
    {
      number: "4",
      title: "Save Time, Eat Better",
      description: "Make quick decisions and discover the best food experiences.",
    },
  ];

  return (
    <div className="min-h-screen pt-32 px-6 lg:px-12 max-w-7xl mx-auto" data-testid="how-it-works-page">
      <div className="text-center mb-20">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="font-heading text-5xl md:text-6xl font-bold mb-6"
        >
          How EatWise Works
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-xl text-muted-foreground max-w-3xl mx-auto"
        >
          We help you decide where to eat by providing clear comparisons, transparent pricing, and
          smart recommendations
        </motion.p>
      </div>

      <section className="mb-20">
        <h2 className="font-heading text-4xl font-bold mb-12 text-center">Key Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="bg-card border border-border rounded-2xl p-8 hover:shadow-xl transition-shadow"
                data-testid={`feature-${index}`}
              >
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                  <Icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-heading text-2xl font-bold mb-4">{feature.title}</h3>
                <p className="text-foreground/80 leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="mb-20">
        <h2 className="font-heading text-4xl font-bold mb-12 text-center">Simple Steps</h2>
        <div className="max-w-4xl mx-auto space-y-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="flex gap-6 items-start"
              data-testid={`step-${index}`}
            >
              <div className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center font-heading text-2xl font-bold flex-shrink-0">
                {step.number}
              </div>
              <div className="flex-1 pt-2">
                <h3 className="font-heading text-2xl font-bold mb-2">{step.title}</h3>
                <p className="text-lg text-foreground/80">{step.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mb-20">
        <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl p-12 text-center">
          <h2 className="font-heading text-4xl font-bold mb-6">Rating System Explained</h2>
          <div className="max-w-3xl mx-auto space-y-6 text-left">
            <div className="flex items-start gap-4">
              <CheckCircle className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-bold mb-2">Overall Rating (1-5 stars)</h4>
                <p className="text-foreground/80">
                  Combines all quality metrics into a single score for quick decision-making
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <CheckCircle className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-bold mb-2">Taste Score</h4>
                <p className="text-foreground/80">
                  Food quality, flavor, and preparation based on reviewer feedback
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <CheckCircle className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-bold mb-2">Hygiene Score</h4>
                <p className="text-foreground/80">
                  Cleanliness, food safety, and overall sanitation standards
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <CheckCircle className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-bold mb-2">Value Score</h4>
                <p className="text-foreground/80">
                  Price-to-quality ratio - are you getting what you pay for?
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <CheckCircle className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-bold mb-2">Worth It Badge</h4>
                <p className="text-foreground/80">
                  Awarded when a restaurant offers exceptional value relative to its price
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}