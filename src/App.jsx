import { useState, useEffect } from 'react';
import {
  Search, Heart, Bookmark, Clock, Flame, Bot,
  Sparkles, ChefHat, X, Star, Send,
  Moon, Sun, Home, Plus
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

// Sample recipe data
const sampleRecipes = [
  {
    id: 1,
    title: "Honey Garlic Chicken",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=400&fit=crop",
    time: 25,
    calories: 380,
    rating: 4.8,
    likes: 234,
    badges: ["AI Recommended", "Popular"],
    ingredients: ["Chicken", "Honey", "Garlic", "Soy sauce", "Ginger"],
    instructions: [
      "Marinate chicken with soy sauce and ginger for 15 minutes",
      "Heat pan and cook chicken until golden brown",
      "Add honey and garlic, simmer for 5 minutes",
      "Serve hot with rice"
    ],
    cuisine: "Asian",
    diet: "Non-Vegetarian"
  },
  {
    id: 2,
    title: "Mediterranean Bowl",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=400&fit=crop",
    time: 15,
    calories: 450,
    rating: 4.9,
    likes: 189,
    badges: ["Vegetarian", "Healthy"],
    ingredients: ["Quinoa", "Chickpeas", "Cucumber", "Feta", "Olives", "Lemon"],
    instructions: [
      "Cook quinoa according to package instructions",
      "Chop cucumber and tomatoes",
      "Combine all ingredients in a bowl",
      "Drizzle with lemon juice and olive oil"
    ],
    cuisine: "Mediterranean",
    diet: "Vegetarian"
  },
  {
    id: 3,
    title: "Margherita Pizza",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop",
    time: 35,
    calories: 520,
    rating: 4.7,
    likes: 567,
    badges: ["AI Generated", "Italian"],
    ingredients: ["Pizza dough", "Tomato sauce", "Mozzarella", "Fresh basil", "Olive oil"],
    instructions: [
      "Roll out pizza dough on floured surface",
      "Spread tomato sauce evenly",
      "Top with mozzarella and basil",
      "Bake at 450°F for 12-15 minutes"
    ],
    cuisine: "Italian",
    diet: "Vegetarian"
  },
  {
    id: 4,
    title: "Creamy Garlic Pasta",
    image: "https://images.unsplash.com/photo-1645112411344-0e6f6f6b2a3f?w=600&h=400&fit=crop",
    time: 20,
    calories: 580,
    rating: 4.6,
    likes: 342,
    badges: ["Quick", "Comfort Food"],
    ingredients: ["Pasta", "Garlic", "Cream", "Parmesan", "Parsley"],
    instructions: [
      "Cook pasta according to package",
      "Sauté garlic in butter",
      "Add cream and parmesan, simmer",
      "Mix with pasta and garnish with parsley"
    ],
    cuisine: "Italian",
    diet: "Vegetarian"
  },
  {
    id: 5,
    title: "Avocado Toast",
    image: "https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=600&h=400&fit=crop",
    time: 10,
    calories: 320,
    rating: 4.5,
    likes: 456,
    badges: ["Breakfast", "Healthy"],
    ingredients: ["Bread", "Avocado", "Lemon", "Chili flakes", "Salt"],
    instructions: [
      "Toast bread until golden",
      "Mash avocado with lemon and salt",
      "Spread on toast",
      "Sprinkle with chili flakes"
    ],
    cuisine: "International",
    diet: "Vegetarian"
  },
  {
    id: 6,
    title: "Beef Stir Fry",
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&h=400&fit=crop",
    time: 30,
    calories: 490,
    rating: 4.8,
    likes: 678,
    badges: ["High Protein", "Quick"],
    ingredients: ["Beef", "Broccoli", "Bell peppers", "Soy sauce", "Garlic"],
    instructions: [
      "Slice beef thinly against the grain",
      "Stir-fry beef until browned, remove",
      "Cook vegetables until tender-crisp",
      "Combine with sauce and serve"
    ],
    cuisine: "Asian",
    diet: "Non-Vegetarian"
  }
];

const categories = ["All", "Breakfast", "Lunch", "Dinner", "Vegetarian", "Quick", "High Protein"];

export default function App() {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');
  const [recipes] = useState(sampleRecipes);
  const [filteredRecipes, setFilteredRecipes] = useState(sampleRecipes);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [ingredientsInput, setIngredientsInput] = useState("");
  const [savedRecipes, setSavedRecipes] = useState(() => {
    const saved = localStorage.getItem('savedRecipes');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [showAIChat, setShowAIChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { role: 'ai', content: "Hello! I'm your AI chef assistant. Tell me what ingredients you have, and I'll suggest recipes! 🍳" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [mobileTab, setMobileTab] = useState("home");

  // Dark mode effect
  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  // Save recipes to localStorage
  useEffect(() => {
    localStorage.setItem('savedRecipes', JSON.stringify(savedRecipes));
  }, [savedRecipes]);

  // Filter recipes
  useEffect(() => {
    let filtered = recipes;

    if (selectedCategory !== "All") {
      filtered = filtered.filter(r =>
        r.badges.includes(selectedCategory) ||
        r.cuisine === selectedCategory ||
        r.diet === selectedCategory
      );
    }

    if (searchQuery) {
      filtered = filtered.filter(r =>
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.ingredients.some(i => i.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    setFilteredRecipes(filtered);
  }, [selectedCategory, searchQuery, recipes]);

  // AI Search by ingredients
  const handleAISearch = () => {
    if (!ingredientsInput.trim()) {
      toast.error("Please enter some ingredients!");
      return;
    }

    const ingredients = ingredientsInput.toLowerCase().split(',');
    const matched = recipes.filter(recipe =>
      ingredients.some(ing =>
        recipe.ingredients.some(ri => ri.toLowerCase().includes(ing.trim()))
      )
    );

    if (matched.length > 0) {
      setFilteredRecipes(matched);
      toast.success(`Found ${matched.length} recipes with your ingredients!`);
    } else {
      toast.error("No recipes found. Try different ingredients!");
    }
  };

  // Save/unsave recipe
  const toggleSave = (recipe) => {
    if (savedRecipes.some(r => r.id === recipe.id)) {
      setSavedRecipes(savedRecipes.filter(r => r.id !== recipe.id));
      toast.success("Removed from favorites");
    } else {
      setSavedRecipes([...savedRecipes, recipe]);
      toast.success("Added to favorites!");
    }
  };

  // AI Chat handler
  const handleChatSend = () => {
    if (!chatInput.trim()) return;

    setChatMessages([...chatMessages, { role: 'user', content: chatInput }]);

    setTimeout(() => {
      const ingredients = chatInput.toLowerCase();
      const matchedRecipes = recipes.filter(recipe =>
        recipe.ingredients.some(ing => ingredients.includes(ing.toLowerCase()))
      );

      let response = "";
      if (matchedRecipes.length > 0) {
        response = `I found ${matchedRecipes.length} recipes you can make! Try "${matchedRecipes[0].title}" - it uses ingredients you have. Want me to show you the recipe?`;
      } else {
        response = "Based on your ingredients, I recommend trying a simple stir-fry or pasta dish. Could you tell me more about what you have?";
      }

      setChatMessages(prev => [...prev, { role: 'ai', content: response }]);
    }, 1000);

    setChatInput("");
  };

  // Recipe Card Component
  const RecipeCard = ({ recipe }) => (
    <div className="recipe-card bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10 hover:border-orange-500/30 transition-all group">
      <div className="relative h-48 overflow-hidden cursor-pointer" onClick={() => setSelectedRecipe(recipe)}>
        <img src={recipe.image} alt={recipe.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm rounded-full px-2 py-1 text-xs flex items-center gap-1">
          <Heart className={`w-3 h-3 ${savedRecipes.some(r => r.id === recipe.id) ? 'fill-red-500 text-red-500' : 'text-white'}`} />
          <span>{recipe.likes}</span>
        </div>
        <div className="absolute bottom-3 left-3 flex gap-1">
          <span className="bg-black/60 text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
            <Clock className="w-3 h-3" /> {recipe.time} min
          </span>
          <span className="bg-black/60 text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" /> {recipe.rating}
          </span>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center gap-1 text-xs text-gray-400 mb-2">
          {recipe.badges.includes("AI Recommended") && <Bot className="w-3 h-3 text-orange-400" />}
          {recipe.badges.includes("Vegetarian") && <ChefHat className="w-3 h-3 text-green-400" />}
          <span>{recipe.badges[0]}</span>
        </div>
        <h3 className="font-semibold text-lg mb-1">{recipe.title}</h3>
        <p className="text-gray-400 text-sm mb-3 line-clamp-1">{recipe.ingredients.slice(0, 3).join(", ")}...</p>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span><Flame className="w-3 h-3 inline mr-1" /> {recipe.calories} cal</span>
          </div>
          <button
            onClick={() => toggleSave(recipe)}
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition text-sm"
          >
            <Bookmark className={`w-4 h-4 ${savedRecipes.some(r => r.id === recipe.id) ? 'fill-orange-400 text-orange-400' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );

  // Recipe Detail Modal
  const RecipeModal = ({ recipe, onClose }) => (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-gray-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <img src={recipe.image} alt={recipe.title} className="w-full h-64 object-cover rounded-t-2xl" />
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-2xl font-bold">{recipe.title}</h2>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex gap-4 mb-6 text-sm">
            <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {recipe.time} mins</span>
            <span className="flex items-center gap-1"><Flame className="w-4 h-4" /> {recipe.calories} cal</span>
            <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-yellow-400" /> {recipe.rating}</span>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold mb-2">🛒 Ingredients</h3>
            <ul className="list-disc list-inside text-gray-300 space-y-1">
              {recipe.ingredients.map((ing, i) => (
                <li key={i}>{ing}</li>
              ))}
            </ul>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold mb-2">📖 Instructions</h3>
            <ol className="list-decimal list-inside text-gray-300 space-y-2">
              {recipe.instructions.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          <button
            onClick={() => toggleSave(recipe)}
            className="w-full gradient-bg py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
          >
            <Bookmark className="w-4 h-4" />
            {savedRecipes.some(r => r.id === recipe.id) ? "Saved to Favorites" : "Save Recipe"}
          </button>
        </div>
      </div>
    </div>
  );

  // AI Chat Modal - FIXED VERSION
  const AIChatModal = () => {
    const [localChatInput, setLocalChatInput] = useState("");

    const handleSend = () => {
      if (!localChatInput.trim()) return;

      setChatMessages([...chatMessages, { role: 'user', content: localChatInput }]);

      setTimeout(() => {
        const ingredients = localChatInput.toLowerCase();
        const matchedRecipes = recipes.filter(recipe =>
          recipe.ingredients.some(ing => ingredients.includes(ing.toLowerCase()))
        );

        let response = "";
        if (matchedRecipes.length > 0) {
          response = `I found ${matchedRecipes.length} recipes you can make! Try "${matchedRecipes[0].title}" - it uses ingredients you have. Want me to show you the recipe?`;
        } else {
          response = "Based on your ingredients, I recommend trying a simple stir-fry or pasta dish. Could you tell me more about what you have?";
        }

        setChatMessages(prev => [...prev, { role: 'ai', content: response }]);
      }, 1000);

      setLocalChatInput("");
    };

    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={() => setShowAIChat(false)}>
        <div className="bg-gray-900 rounded-2xl max-w-md w-full h-[500px] flex flex-col" onClick={(e) => e.stopPropagation()}>
          <div className="p-4 border-b border-white/10 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-orange-400" />
              <h3 className="font-semibold">AI Chef Assistant</h3>
            </div>
            <button onClick={() => setShowAIChat(false)} className="p-1 hover:bg-white/10 rounded-lg">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl ${msg.role === 'user' ? 'bg-orange-500' : 'bg-white/10'}`}>
                  <p className="text-sm">{msg.content}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-white/10 flex gap-2">
            <input
              type="text"
              value={localChatInput}
              onChange={(e) => setLocalChatInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask the AI chef..."
              className="flex-1 px-4 py-2 rounded-xl bg-white/10 border border-white/20 focus:outline-none focus:border-orange-400"
              autoFocus
            />
            <button onClick={handleSend} className="px-4 py-2 bg-orange-500 rounded-xl hover:bg-orange-600 transition">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };
  return (
    <div className={`min-h-screen transition-all duration-300 ${darkMode ? 'dark' : ''}`}>
      <Toaster position="top-right" />

      {/* Navigation */}
      <nav className="sticky top-0 z-40 backdrop-blur-xl bg-black/40 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Bot className="w-6 h-6 text-orange-400" />
            <span className="text-xl font-bold bg-gradient-to-r from-orange-400 to-pink-500 bg-clip-text text-transparent">AI<span className="text-white">Recipe</span></span>
          </div>

          <div className="hidden md:flex gap-6 text-sm">
            <button onClick={() => setMobileTab("home")} className={`hover:text-orange-400 transition ${mobileTab === "home" ? 'text-orange-400' : 'text-gray-300'}`}>Home</button>
            <button onClick={() => setMobileTab("saved")} className={`hover:text-orange-400 transition ${mobileTab === "saved" ? 'text-orange-400' : 'text-gray-300'}`}>Favorites</button>
            <button onClick={() => setShowAIChat(true)} className="hover:text-orange-400 transition text-gray-300">AI Chef</button>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition">
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button onClick={() => setShowAIChat(true)} className="md:hidden p-2 rounded-lg bg-orange-500/20">
              <Bot className="w-4 h-4 text-orange-400" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16">
        <div className="absolute top-20 left-10 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-10 w-80 h-80 bg-pink-500/20 rounded-full blur-3xl"></div>

        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm border border-white/20 mb-6">
              <Sparkles className="w-3 h-3 text-yellow-400" />
              <span>Powered by AI</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              What's in your <span className="bg-gradient-to-r from-orange-400 to-pink-500 bg-clip-text text-transparent">kitchen</span>?
            </h1>
            <p className="text-gray-300 text-lg mb-8">
              Tell me what ingredients you have, and I'll create delicious recipes just for you!
            </p>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-2 glass-card rounded-2xl p-1.5 shadow-2xl">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={ingredientsInput}
                    onChange={(e) => setIngredientsInput(e.target.value)}
                    placeholder="e.g., chicken, rice, tomatoes, cheese..."
                    className="w-full bg-transparent pl-11 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none rounded-xl"
                  />
                </div>
                <button
                  onClick={handleAISearch}
                  className="bg-gradient-to-r from-orange-500 to-pink-500 px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> AI Generate
                </button>
              </div>
              <div className="flex flex-wrap gap-2 justify-center mt-4">
                <span className="text-xs text-gray-400">Try:</span>
                <button onClick={() => setIngredientsInput("tomato, cheese, basil")} className="text-xs bg-white/5 hover:bg-white/10 px-3 py-1 rounded-full transition">🍅 Tomato, 🧀 Cheese, 🌿 Basil</button>
                <button onClick={() => setIngredientsInput("chicken, broccoli, rice")} className="text-xs bg-white/5 hover:bg-white/10 px-3 py-1 rounded-full transition">🍗 Chicken, 🥦 Broccoli, 🍚 Rice</button>
                <button onClick={() => setIngredientsInput("avocado, bread, egg")} className="text-xs bg-white/5 hover:bg-white/10 px-3 py-1 rounded-full transition">🥑 Avocado, 🍞 Bread, 🥚 Egg</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm transition ${selectedCategory === cat
                ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white'
                : 'bg-white/5 hover:bg-white/10 text-gray-300'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input for text search */}
        <div className="mb-8 max-w-md mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or ingredient..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-orange-400"
            />
          </div>
        </div>

        {/* Recipe Grid */}
        {mobileTab === "home" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRecipes.map(recipe => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
            {filteredRecipes.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-400">No recipes found. Try different ingredients or search term!</p>
              </div>
            )}
          </>
        )}

        {/* Saved Recipes Tab */}
        {mobileTab === "saved" && (
          <div>
            <h2 className="text-2xl font-bold mb-6">❤️ Your Favorite Recipes</h2>
            {savedRecipes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedRecipes.map(recipe => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Bookmark className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400">No saved recipes yet. Click the bookmark icon on any recipe to save it!</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur-xl border-t border-white/10 z-40">
        <div className="flex justify-around py-2">
          <button onClick={() => setMobileTab("home")} className={`flex flex-col items-center p-2 ${mobileTab === "home" ? 'text-orange-400' : 'text-gray-400'}`}>
            <Home className="w-5 h-5" />
            <span className="text-xs mt-1">Home</span>
          </button>
          <button onClick={() => setMobileTab("saved")} className={`flex flex-col items-center p-2 ${mobileTab === "saved" ? 'text-orange-400' : 'text-gray-400'}`}>
            <Heart className="w-5 h-5" />
            <span className="text-xs mt-1">Saved</span>
          </button>
          <button onClick={() => setShowAIChat(true)} className="flex flex-col items-center p-2 text-orange-400">
            <Bot className="w-5 h-5" />
            <span className="text-xs mt-1">AI Chef</span>
          </button>
        </div>
      </div>

      {/* Modals */}
      {selectedRecipe && <RecipeModal recipe={selectedRecipe} onClose={() => setSelectedRecipe(null)} />}
      {showAIChat && <AIChatModal />}
    </div>
  );
}