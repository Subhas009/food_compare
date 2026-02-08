import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";
import "@/App.css";
import HomePage from "./pages/HomePage";
import CategoryPage from "./pages/CategoryPage";
import RestaurantDetailPage from "./pages/RestaurantDetailPage";
import ComparisonPage from "./pages/ComparisonPage";
import HowItWorksPage from "./pages/HowItWorksPage";
import FavoritesPage from "./pages/FavoritesPage";
import Navbar from "./components/Navbar";
import { Toaster } from "./components/ui/sonner";

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [userId] = useState("user_" + Math.random().toString(36).substr(2, 9));

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  return (
    <div className="App">
      <BrowserRouter>
        <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
        <Routes>
          <Route path="/" element={<HomePage userId={userId} />} />
          <Route path="/category/:category" element={<CategoryPage userId={userId} />} />
          <Route path="/restaurant/:id" element={<RestaurantDetailPage userId={userId} />} />
          <Route path="/compare" element={<ComparisonPage userId={userId} />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/favorites" element={<FavoritesPage userId={userId} />} />
        </Routes>
        <Toaster position="top-right" />
      </BrowserRouter>
    </div>
  );
}

export default App;