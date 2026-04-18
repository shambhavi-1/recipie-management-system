import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../utils/axios';
import { useAuth } from '../context/AuthContext';
import { HiOutlinePlus, HiOutlineBookmark, HiOutlineArrowRight } from 'react-icons/hi2';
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
        if (res.data.success) {
          const data = res.data.data;
          setRecent(Array.isArray(data) ? data : (data?.recipes || []));
        }
      } catch { /* silent */ } finally { setLoadingRecent(false); }
    };
    fetchTrending();
    fetchRecent();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="bg-brand-cream min-h-screen">
      {/* ── Section 1: Editorial Hero ── */}
      <div className="relative h-[70vh] lg:h-[85vh] overflow-hidden bg-brand-charcoal">
        <motion.img
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.7 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          src="https://images.unsplash.com/photo-1547514701-42782101795e?q=80&w=2000&auto=format&fit=crop"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal via-brand-charcoal/20 to-transparent" />

        <div className="absolute inset-0 flex flex-col justify-center px-6 lg:px-24">
          <div className="max-w-[1440px] mx-auto w-full">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-2xl"
            >
              <span className="inline-block text-xs font-bold text-brand-saffron tracking-[0.4em] uppercase mb-6">
                Editorial Issue • Vol. 01
              </span>
              <h1 className="text-4xl md:text-8xl font-serif text-white leading-tight mb-8">
                The Art of <br />
                <span className="italic">Slow Cooking</span>
              </h1>
              <p className="text-white/60 text-lg mb-12 max-w-md leading-relaxed font-serif">
                Discover the secret ingredients and techniques behind the season's most celebrated dishes.
              </p>

              <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
                <button
                  onClick={() => navigate('/explore')}
                  className="bg-brand-saffron text-white px-10 py-5 rounded-sm font-bold uppercase tracking-widest hover:bg-white hover:text-brand-charcoal transition-all duration-500 shadow-2xl shadow-brand-saffron/20"
                >
                  Browse Recipes
                </button>
                <div className="flex -space-x-3 overflow-hidden">
                  {[1, 2, 3, 4].map(i => (
                    <img key={i} className="inline-block h-10 w-10 rounded-full ring-2 ring-brand-charcoal" src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="" />
                  ))}
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-brand-charcoal ring-2 ring-brand-charcoal text-[10px] text-white font-bold">
                    +2K
                  </div>
                  <span className="ml-4 text-white/40 text-xs font-bold uppercase tracking-widest self-center">Joined the community</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

      </div>

      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 mt-16 lg:mt-32 pb-32">

        {/* ── Section 2: Weekly Curated ── */}
        <section className="mb-16 lg:mb-32">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold text-brand-saffron tracking-[0.4em] uppercase mb-4 block">Seasonal Spotlight</span>
              <h2 className="text-3xl lg:text-5xl font-serif text-brand-charcoal leading-tight mb-6 lg:mb-8">
                Truffle Harvest & <br className="hidden lg:block" />Mountain Mornings
              </h2>
              <p className="text-brand-charcoal/60 leading-relaxed mb-10 text-lg italic">
                "There's a specific kind of magic that happens when the earth cools and the forest floor awakens. This collection is a tribute to those quiet, flavor-dense moments."
              </p>
              <div className="flex items-center gap-6">
                <button onClick={() => navigate('/explore?category=Seasonal')} className="bg-brand-charcoal text-white px-8 py-4 rounded-sm font-bold uppercase tracking-widest hover:bg-brand-saffron transition-colors">
                  See Recipes
                </button>
                <span className="text-xs font-bold text-brand-charcoal/30 uppercase tracking-[0.2em]">8 Min Read</span>
              </div>
            </div>
            <div className="lg:col-span-7 grid grid-cols-2 gap-6">
              <div className="aspect-[3/4] rounded-sm overflow-hidden group relative">
                <img src="https://images.unsplash.com/photo-1473093226795-af9932fe5856?q=80&w=600" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 scale-110 group-hover:scale-100" />
                <div className="absolute inset-0 bg-brand-saffron/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="aspect-[3/4] rounded-sm overflow-hidden translate-y-12 group relative">
                <img src="https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=600" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 scale-110 group-hover:scale-100" />
                <div className="absolute inset-0 bg-brand-saffron/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </div>
        </section>

        {/* ── Section 3: Categories ── */}
        <section className="mb-24">
          <div className="flex flex-col items-center text-center mb-12">
            <span className="text-[10px] font-bold text-brand-saffron tracking-[.5em] uppercase mb-4">Categories</span>
              <h3 className="text-4xl font-serif text-brand-charcoal">Browse by Category</h3>
          </div>
          <CategoryChips active={activeCategory} onChange={handleCategoryChange} />
        </section>

        {/* ── Section 4: Trending Carousel ── */}
        <RecipeCarousel
          title="Trending Recipes"
          recipes={trending}
          loading={loadingTrending}
          seeAllLink="/explore"
        />

        {/* ── Section 5: Premium CTA (Refined) ── */}
        <section className="my-32">
          <div className="bg-brand-charcoal rounded-sm p-12 lg:p-24 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-1/2 h-full hidden lg:block">
              <img src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=1000" className="w-full h-full object-cover opacity-50 mix-blend-overlay" />
            </div>
            <div className="relative z-10 max-w-xl">
              <span className="text-xs font-bold text-brand-saffron tracking-[0.4em] uppercase mb-6 block">For Everyone</span>
              <h2 className="text-3xl lg:text-6xl font-serif text-white leading-tight mb-8">Take Your Cooking<br /><span className="italic text-brand-saffron font-serif">To The Next Level</span></h2>
              <p className="text-white/50 text-lg mb-10 leading-relaxed">
                Share and discover recipes, get inspired by the community, and track your cooking journey.
              </p>
              <button onClick={() => navigate(user ? '/dashboard' : '/register')} className="bg-brand-saffron text-white px-10 py-5 rounded-sm font-bold uppercase tracking-widest hover:bg-white hover:text-brand-charcoal transition-all duration-500">
                Get Started
              </button>
            </div>
          </div>
        </section>

        {/* ── Section 6: Freshly Added (Bento Grid) ── */}
        <section>
          <div className="flex justify-between items-end mb-12">
            <div>
              <span className="text-[10px] font-bold text-brand-saffron tracking-[.4em] uppercase mb-2 block">New Arrivals</span>
              <h3 className="text-4xl font-serif text-brand-charcoal">Newly Added</h3>
            </div>
            <button onClick={() => navigate('/explore')} className="text-xs font-bold uppercase tracking-widest text-brand-charcoal/40 border-b border-brand-charcoal/10 pb-1 hover:text-brand-saffron hover:border-brand-saffron transition-all">
              View All
            </button>
          </div>

          {loadingRecent ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="aspect-[4/5] rounded-3xl bg-brand-charcoal/5 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {recent.map((recipe, idx) => (
                <motion.div
                  key={recipe._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                >
                  <RecipeCard recipe={recipe} size="md" />
                </motion.div>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
};

export default Home;
