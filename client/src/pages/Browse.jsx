import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/axios';
import { resolveImageUrl } from '../utils/imageUrl';
import { HiOutlineMagnifyingGlass, HiStar, HiHeart, HiOutlineClock, HiOutlineFire } from 'react-icons/hi2';

const recentSearches = ['Pasta', 'Salad', 'Earthy', 'Healthy', 'Vegan'];

const Browse = () => {
  const navigate = useNavigate();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Debounce search
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch Recipes
  useEffect(() => {
    const fetchRecipes = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page,
          limit: 12,
          sort: '-createdAt'
        });
        if (debouncedSearch) params.append('search', debouncedSearch);

        const res = await api.get(`/recipes?${params.toString()}`);
        if (res.data.success) {
          setRecipes(res.data.data?.recipes || []);
          setTotalPages(res.data.pagination?.pages || 1);
        }
      } catch (error) {
        console.error('Failed to fetch recipes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipes();
  }, [debouncedSearch, page]);

  return (
    <div className="flex flex-col mx-auto w-full md:max-w-5xl px-6 pt-12 pb-24 md:pb-12 bg-background min-h-screen">
      
      {/* Search Bar */}
      <h1 className="text-2xl md:text-3xl font-serif text-textBase font-bold mb-6 text-center">Search Recipes</h1>
      
      <div className="relative z-10 mb-8 max-w-xl mx-auto w-full">
        <div className="bg-white rounded-2xl p-3 flex items-center gap-3 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-borderLight">
          <HiOutlineMagnifyingGlass className="w-6 h-6 text-textDim ml-2" />
          <input 
            type="text" 
            placeholder="Search recipe..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-grow bg-transparent outline-none text-textBase placeholder:text-textDim text-base"
          />
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary cursor-pointer hover:bg-primary/20 transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 6H20M4 12H20M4 18H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="8" cy="6" r="2" fill="white" stroke="currentColor" strokeWidth="2"/>
              <circle cx="16" cy="12" r="2" fill="white" stroke="currentColor" strokeWidth="2"/>
              <circle cx="8" cy="18" r="2" fill="white" stroke="currentColor" strokeWidth="2"/>
            </svg>
          </div>
        </div>
      </div>

      {/* Recently Search */}
      {!debouncedSearch && (
        <div className="mb-10 max-w-xl mx-auto w-full">
          <h2 className="text-lg font-bold text-textBase mb-4">Recently Search</h2>
          <div className="flex flex-wrap gap-3">
            {recentSearches.map(term => (
              <button 
                key={term}
                onClick={() => setSearch(term)}
                className="px-4 py-2 rounded-full border border-borderLight bg-white text-textMuted text-sm font-medium hover:border-primary hover:text-primary transition-colors shadow-sm"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Recommend Recipe */}
      <div className="w-full">
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-xl font-bold text-textBase">
            {debouncedSearch ? 'Search Results' : 'Recommend Recipe'}
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-white rounded-3xl animate-pulse border border-borderLight shadow-sm"></div>
            ))}
          </div>
        ) : recipes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-6xl mb-4">🫙</div>
            <h3 className="text-xl font-serif text-textBase mb-2">No recipes found</h3>
            <p className="text-textMuted text-sm max-w-sm">We couldn't find anything matching "{debouncedSearch}".</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {recipes.map((recipe, idx) => (
              <motion.div
                key={recipe._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                onClick={() => navigate(`/recipes/${recipe.slug}`)}
                className="group relative h-64 md:h-72 rounded-3xl overflow-hidden cursor-pointer shadow-sm hover:shadow-md border border-borderLight"
              >
                <img 
                  src={resolveImageUrl(recipe.images?.[0]?.url) || 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=400&q=80'} 
                  alt={recipe.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                
                {/* Floating Top Elements */}
                <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-20">
                    <div className="bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full text-white text-[10px] font-medium flex items-center gap-1 shadow-sm">
                      <HiStar className="text-yellow-400 w-3 h-3"/> {recipe.avgRating ? recipe.avgRating.toFixed(1) : '4.5'}
                    </div>
                    <button className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white/80 hover:text-red-400 transition-colors shadow-sm" onClick={(e) => { e.stopPropagation(); }}>
                      <HiHeart className="w-4 h-4" />
                    </button>
                </div>

                {/* Gradient & Bottom Text */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 flex flex-col justify-end p-5">
                  <h3 className="font-semibold text-white leading-tight mb-2 text-lg line-clamp-1">{recipe.title}</h3>
                  <div className="flex gap-4 text-xs text-white/80 font-medium">
                    <span className="flex items-center gap-1"><HiOutlineClock className="w-3.5 h-3.5" /> {recipe.prepTime + recipe.cookTime} Mins</span>
                    <span className="flex items-center gap-1"><HiOutlineFire className="w-3.5 h-3.5" /> {Math.floor((recipe.prepTime + recipe.cookTime) * 12)} cal</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && !loading && (
          <div className="flex justify-center items-center gap-4 mt-12">
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-full border border-borderLight text-textMuted disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white transition-colors text-sm"
            >
              Prev
            </button>
            <div className="font-medium text-sm text-textBase">
              {page} / {totalPages}
            </div>
            <button 
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 rounded-full border border-borderLight text-textMuted disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white transition-colors text-sm"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Browse;
