import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../utils/axios';
import RecipeCard from '../components/RecipeCard';
import { 
  HiMagnifyingGlass, 
  HiOutlineChevronDown,
  HiOutlineFunnel,
  HiOutlineArrowPath,
  HiArrowLeft
} from 'react-icons/hi2';
import toast from 'react-hot-toast';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];
const SORT_OPTIONS = [
  { label: 'Newest Releases', value: '-createdAt' },
  { label: 'Most Popular', value: '-views' },
  { label: 'Top Rated', value: '-avgRating' },
  { label: 'Prep Time (Low to High)', value: 'prepTime' },
];
const RATING_OPTIONS = [
  { label: 'All Ratings', value: '' },
  { label: '4.0 & Above', value: '4' },
  { label: '3.0 & Above', value: '3' },
  { label: '2.0 & Above', value: '2' },
];

const Explore = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Derived states from URL
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const activeCategory = searchParams.get('category') || 'All';
  const difficulty = (searchParams.get('difficulty') || 'All').charAt(0).toUpperCase() + (searchParams.get('difficulty') || 'All').slice(1).toLowerCase();
  const minRating = searchParams.get('minRating') || '';
  const sort = searchParams.get('sort') || '-createdAt';
  const page = parseInt(searchParams.get('page')) || 1;

  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 450);
    return () => clearTimeout(t);
  }, [search]);

  // Function to update filters in URL
  const updateFilters = useCallback((updates) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === undefined || value === 'All' || value === '') {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      });
      // Always reset to page 1 when filters change (unless page itself is being updated)
      if (!('page' in updates)) next.set('page', '1');
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  // Sync search input to URL
  useEffect(() => {
    const currentQ = searchParams.get('q') || '';
    if (debouncedSearch !== currentQ) {
      updateFilters({ q: debouncedSearch });
    }
  }, [debouncedSearch, searchParams, updateFilters]);

  const fetchRecipes = useCallback(async (signal) => {
    console.log('[Explore] Fetching recipes...', { debouncedSearch, activeCategory, difficulty, sort, page, minRating });
    setLoading(true);
    try {
      const apiParams = new URLSearchParams({ page, limit: 12 });
      if (debouncedSearch) apiParams.append('search', debouncedSearch);
      if (activeCategory !== 'All') apiParams.append('category', activeCategory);
      if (difficulty !== 'All') apiParams.append('difficulty', difficulty.toLowerCase());
      if (minRating) apiParams.append('minRating', minRating);
      if (sort) apiParams.append('sort', sort);
      
      const res = await api.get(`/recipes?${apiParams}`, { signal });
      if (res.data.success) {
        const recipesArray = Array.isArray(res.data.data) ? res.data.data : (res.data.data?.recipes || []);
        setRecipes(recipesArray);
        setTotalPages(res.data.meta?.totalPages || 1);
        setTotalCount(res.data.meta?.total || 0);
      } else {
        setRecipes([]);
        setTotalCount(0);
      }
    } catch (err) {
      if (err.name === 'CanceledError') return;
      console.error('[Explore] Fetch error:', err);
      toast.error('Failed to load recipes');
    } finally { 
      setLoading(false); 
    }
  }, [debouncedSearch, activeCategory, difficulty, sort, page, minRating]);

  useEffect(() => {
    console.log('[Explore] fetchRecipes dependency changed, triggering fetch');
    const controller = new AbortController();
    fetchRecipes(controller.signal);
    return () => {
        console.log('[Explore] Aborting previous fetch');
        controller.abort();
    };
  }, [fetchRecipes]);

  const [recentSearches, setRecentSearches] = useState(() => {
    const saved = localStorage.getItem('recentSearches');
    return saved ? JSON.parse(saved) : ['Sourdough', 'Oumami', 'Artisan', 'Healthy'];
  });

  useEffect(() => {
    if (debouncedSearch && debouncedSearch.length > 2) {
      setRecentSearches(prev => {
        const filtered = prev.filter(s => s.toLowerCase() !== debouncedSearch.toLowerCase());
        const updated = [debouncedSearch, ...filtered].slice(0, 5);
        localStorage.setItem('recentSearches', JSON.stringify(updated));
        return updated;
      });
    }
  }, [debouncedSearch]);

  const hasFilters = activeCategory !== 'All' || difficulty !== 'All' || minRating !== '' || sort !== '-createdAt';

  return (
    <div className="min-h-screen bg-white">
      {/* Editorial Search Header */}
      <section className="bg-brand-cream border-b border-brand-cream-dark py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-brand-saffron font-bold tracking-[0.2em] text-xs uppercase mb-4 block"
            >
              Curated Collections
            </motion.span>
            <motion.h1 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-6xl font-serif text-brand-charcoal font-bold italic mb-10"
            >
              Discover Perfection
            </motion.h1>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="relative max-w-2xl mx-auto"
            >
              <HiMagnifyingGlass className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-brand-charcoal/40" />
              <input 
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by ingredient, cuisine, or mood..."
                className="w-full bg-white border-2 border-transparent focus:border-brand-saffron rounded-full py-6 pl-16 pr-8 text-lg font-medium shadow-2xl shadow-brand-saffron/5 outline-none transition-all placeholder:text-gray-300"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className={`p-3 rounded-full transition-all ${showFilters ? 'bg-brand-charcoal text-white' : 'bg-brand-cream-dark text-brand-charcoal hover:bg-brand-charcoal hover:text-white'}`}
                >
                  <HiOutlineFunnel className="w-5 h-5" />
                </button>
              </div>
            </motion.div>

            {recentSearches.length > 0 && !search && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-8 flex flex-wrap justify-center gap-3"
              >
                <span className="text-gray-400 text-sm font-bold uppercase tracking-widest mr-2 self-center">Trending:</span>
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    onClick={() => setSearch(term)}
                    className="text-sm font-bold text-brand-charcoal/60 hover:text-brand-saffron transition-colors border-b border-transparent hover:border-brand-saffron pb-0.5"
                  >
                    #{term}
                  </button>
                ))}
              </motion.div>
            )}
        </div>
      </section>

      {/* Main Exploration Area */}
      <main className="max-w-7xl mx-auto px-6 py-16 flex flex-col md:flex-row gap-12">
        
        {/* Editorial Sidebar Filters */}
        <aside className={`md:w-72 shrink-0 ${showFilters ? 'block' : 'hidden md:block'}`}>
          <div className="sticky top-32 space-y-12 bg-brand-cream/30 p-8 rounded-[3rem] border border-brand-cream-dark shadow-sm">
            
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-brand-charcoal font-serif text-2xl font-bold tracking-tight">Filters</h3>
                {hasFilters && (
                    <button 
                      onClick={() => {
                        updateFilters({
                          category: 'All',
                          difficulty: 'All',
                          minRating: '',
                          sort: '-createdAt',
                          q: ''
                        });
                        setSearch('');
                      }}
                      className="text-brand-saffron text-xs font-bold uppercase tracking-widest flex items-center gap-1 hover:underline"
                    >
                      <HiOutlineArrowPath className="w-3 h-3" /> Reset
                    </button>
                )}
              </div>
              
              <div className="space-y-10">
                {/* Category Selection */}
                <section>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-4 block">Cuisine Category</span>
                  <div className="flex flex-col gap-2">
                    {['All', 'Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Vegan', 'Snack'].map(cat => (
                      <button 
                        key={cat}
                        onClick={() => updateFilters({ category: cat })}
                        className={`px-6 py-2 rounded-full text-sm font-bold transition-all border whitespace-nowrap ${
                          activeCategory === cat 
                            ? 'bg-brand-charcoal text-white border-brand-charcoal' 
                            : 'bg-white text-gray-400 border-brand-cream-dark hover:border-brand-saffron'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </section>

                {/* Difficulty */}
                <section>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-4 block">Skill Level</span>
                  <div className="grid grid-cols-2 gap-2">
                    {DIFFICULTIES.map(d => (
                      <button 
                        key={d}
                        onClick={() => updateFilters({ difficulty: d })}
                        className={`px-4 py-3 rounded-2xl text-xs font-bold transition-all border-2 ${difficulty === d ? 'bg-brand-saffron text-white border-brand-saffron' : 'text-gray-400 border-brand-cream-dark hover:border-brand-saffron hover:text-brand-saffron'}`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </section>

                {/* Ratings */}
                <section>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-4 block">Global Rating</span>
                  <div className="space-y-2">
                    {RATING_OPTIONS.map(r => (
                      <button 
                        key={r.value}
                        onClick={() => updateFilters({ minRating: r.value })}
                        className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-bold transition-all border-2 ${minRating === r.value ? 'bg-brand-forest text-white border-brand-forest' : 'text-gray-400 border-brand-cream-dark hover:border-brand-forest hover:text-brand-forest'}`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </section>
              </div>
            </div>

          </div>
        </aside>

        {/* Content Explorer */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-6 border-b border-brand-cream-dark">
            <div>
               <h2 className="text-3xl font-serif text-brand-charcoal font-bold tracking-tight mb-2">
                  {debouncedSearch ? `Search Results for "${debouncedSearch}"` : `${activeCategory} Collection`}
               </h2>
               <p className="text-gray-400 font-medium">Discovering {totalCount} exquisite culinary narratives</p>
            </div>
            
            <div className="relative group">
              <select 
                value={sort}
                onChange={(e) => updateFilters({ sort: e.target.value })}
                className="appearance-none bg-brand-cream border-none rounded-2xl py-4 pl-6 pr-12 text-sm font-bold text-brand-charcoal focus:ring-2 ring-brand-saffron/20 transition-all cursor-pointer"
              >
                {SORT_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
              <HiOutlineChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-charcoal w-5 h-5 pointer-events-none" />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading" 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
              >
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="aspect-[4/5] rounded-[2.5rem] bg-brand-cream animate-pulse" />
                ))}
              </motion.div>
            ) : recipes.length === 0 ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-32 text-center"
              >
                <div className="w-24 h-24 bg-brand-cream rounded-[2rem] flex items-center justify-center mb-8 rotate-12 shadow-luxury">
                  <HiMagnifyingGlass className="w-10 h-10 text-brand-saffron" />
                </div>
                <h3 className="text-3xl font-serif font-bold text-brand-charcoal mb-4">No Recipes Found</h3>
                <p className="text-gray-400 max-w-sm mb-10 leading-relaxed">
                   The flavor you are looking for is currently elusive. Perhaps try adjusting your filters or expanding your search horizons.
                </p>
                <button 
                  onClick={() => {
                    updateFilters({
                        category: 'All',
                        difficulty: 'All',
                        q: '',
                        minRating: '',
                        sort: '-createdAt'
                    });
                    setSearch('');
                  }}
                  className="px-8 py-4 bg-brand-charcoal text-white rounded-full font-bold hover:shadow-xl transition-all"
                >
                  Reset Discovery
                </button>
              </motion.div>
            ) : (
              <motion.div 
                key="results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
              >
                {recipes.map((recipe, idx) => (
                  <RecipeCard key={recipe._id} recipe={recipe} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Editorial Pagination */}
          {totalPages > 1 && !loading && (
            <div className="flex justify-center items-center gap-6 mt-20 pt-10 border-t border-brand-cream-dark">
              <button
                onClick={() => updateFilters({ page: Math.max(1, page - 1) })}
                disabled={page === 1}
                className="w-12 h-12 rounded-full border-2 border-brand-cream-dark flex items-center justify-center text-brand-charcoal disabled:opacity-30 hover:bg-brand-charcoal hover:text-white transition-all group"
              >
                <HiArrowLeft className="group-hover:-translate-x-1 transition-transform" />
              </button>
              
              <div className="flex items-center gap-4 font-serif italic text-xl">
                 <span className="text-brand-saffron font-bold text-2xl">{page}</span>
                 <span className="text-brand-cream-dark underline">of</span>
                 <span className="text-brand-charcoal">{totalPages}</span>
              </div>

              <button
                onClick={() => updateFilters({ page: Math.min(totalPages, page + 1) })}
                disabled={page === totalPages}
                className="w-12 h-12 rounded-full border-2 border-brand-cream-dark flex items-center justify-center text-brand-charcoal disabled:opacity-30 hover:bg-brand-charcoal hover:text-white transition-all group"
              >
                <HiArrowLeft className="rotate-180 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Explore;
