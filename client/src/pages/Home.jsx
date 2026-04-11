import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../utils/axios';
import { useAuth } from '../context/AuthContext';
import { HiOutlinePlus, HiOutlineBookmark } from 'react-icons/hi2';
import SearchBar from '../components/SearchBar';
import CategoryChips from '../components/CategoryChips';
import RecipeCarousel from '../components/RecipeCarousel';
import RecipeCard from '../components/RecipeCard';

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trending, setTrending] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    if (category !== 'All') {
      navigate(`/explore?category=${encodeURIComponent(category)}`);
    } else {
      navigate('/explore');
    }
  };

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const res = await api.get('/recipes/trending');
        if (res.data.success) setTrending(res.data.data.recipes.slice(0, 6));
      } catch { /* silent */ } finally { setLoadingTrending(false); }
    };
    const fetchRecent = async () => {
      try {
        const res = await api.get('/recipes?sort=-createdAt&limit=4');
        if (res.data.success) setRecent(res.data.data?.recipes || []);
      } catch { /* silent */ } finally { setLoadingRecent(false); }
    };
    fetchTrending();
    fetchRecent();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="flex flex-col w-full md:max-w-5xl md:mx-auto bg-background min-h-screen">

      {/* ── Orange Hero ── */}
      <div className="bg-primary px-5 pt-12 pb-16 relative shadow-sm">
        {/* Top Row */}
        <div className="flex justify-between items-center mb-7">
          <div className="flex items-center gap-3">
            <img
              src={
                user?.avatar ||
                user?.profilePicture ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.displayName || 'Guest')}&background=fff&color=ea9121`
              }
              alt="Avatar"
              className="w-12 h-12 rounded-full border-2 border-white object-cover"
            />
            <div>
              <p className="text-white/80 text-sm font-medium">{user?.displayName || 'Hello, Guest!'}</p>
              <p className="text-xs text-white/60">{greeting} 👋</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate(user ? '/create' : '/login')}
              className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm active:scale-90 transition-transform"
            >
              <HiOutlinePlus className="w-5 h-5 text-white" />
            </button>
            <button
              onClick={() => navigate(user ? '/dashboard' : '/login')}
              className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm active:scale-90 transition-transform"
            >
              <HiOutlineBookmark className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-3xl md:text-4xl font-serif text-white leading-snug"
        >
          Feeling hungry?<br />What are we cooking today?
        </motion.h1>
      </div>

      {/* ── Overlapping Search Bar ── */}
      <div className="px-5 -mt-6 relative z-10">
        <div onClick={() => navigate('/explore')} className="cursor-text">
          <SearchBar readOnly placeholder="Search recipe..." showFilter />
        </div>
      </div>

      <div className="px-5 mt-7 flex flex-col gap-8 pb-8">

        {/* ── Premium Banner ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-secondary rounded-3xl p-5 relative overflow-hidden flex justify-between items-center shadow-lg"
        >
          <div className="relative z-10 max-w-[58%]">
            <h2 className="text-primary font-bold text-base mb-1">Go to premium now!</h2>
            <p className="text-white/65 text-xs mb-4 leading-relaxed">Cook with love, bring the flavors of the world to your table.</p>
            <button className="bg-primary text-white text-xs font-semibold px-4 py-2 rounded-full active:scale-95 transition-transform hover:bg-primary/90">
              Start 5-day FREE Trial
            </button>
          </div>
          <div className="absolute right-[-16px] top-[-16px] w-44 h-44 opacity-80">
            <img
              src="https://images.unsplash.com/photo-1544025162-8315ea07fc71?q=80&w=300&auto=format&fit=crop"
              alt="Premium"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
        </motion.div>

        {/* ── Category Chips ── */}
        <CategoryChips active={activeCategory} onChange={handleCategoryChange} />

        {/* ── Trending Carousel ── */}
        <RecipeCarousel
          title="🔥 Trending Recipes"
          recipes={trending}
          loading={loadingTrending}
          seeAllLink="/explore"
        />

        {/* ── Recently Added Grid ── */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-bold text-textBase">Recently Added</h2>
            <button onClick={() => navigate('/explore')} className="text-xs font-semibold text-primary hover:text-primary/80">See All</button>
          </div>

          {loadingRecent ? (
            <div className="grid grid-cols-2 gap-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-56 rounded-3xl bg-white animate-pulse border border-borderLight" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {recent.map((recipe, idx) => (
                <motion.div
                  key={recipe._id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: idx * 0.07 }}
                >
                  <RecipeCard recipe={recipe} size="md" />
                </motion.div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Home;
