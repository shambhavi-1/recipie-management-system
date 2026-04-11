import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../utils/axios';
import SearchBar from '../components/SearchBar';
import CategoryChips from '../components/CategoryChips';
import RecipeCard from '../components/RecipeCard';
import { HiAdjustmentsHorizontal, HiXMark } from 'react-icons/hi2';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];
const SORT_OPTIONS = [
  { label: 'Newest', value: '-createdAt' },
  { label: 'Popular', value: '-views' },
  { label: 'Top Rated', value: '-avgRating' },
  { label: 'Quickest', value: 'prepTime' },
];
const RATING_OPTIONS = [
  { label: 'All Ratings', value: '' },
  { label: '4+ Stars', value: '4' },
  { label: '3+ Stars', value: '3' },
  { label: '2+ Stars', value: '2' },
];

const Explore = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'All');
  const [difficulty, setDifficulty] = useState('All');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [sort, setSort] = useState('-createdAt');
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 450);
    return () => clearTimeout(t);
  }, [search]);

  // Reset page when filters change
  useEffect(() => { setPage(1); }, [debouncedSearch, activeCategory, difficulty, sort]);

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12, sort });
      if (debouncedSearch) params.append('search', debouncedSearch);
      if (activeCategory !== 'All') params.append('category', activeCategory);
      if (difficulty !== 'All') params.append('difficulty', difficulty.toLowerCase());
      if (minRating) params.append('minRating', minRating);
      if (sort) params.append('sort', sort);
      const res = await api.get(`/recipes?${params}`);
      if (res.data.success) {
        // Backend returns data as array directly, or nested in recipes
        const recipesArray = Array.isArray(res.data.data) ? res.data.data : (res.data.data?.recipes || []);
        setRecipes(recipesArray);
        setTotalPages(res.data.meta?.totalPages || 1);
        setTotalCount(res.data.meta?.total || 0);
      }
    } catch (err) {
      console.error('Failed to fetch recipes:', err);
      toast.error('Failed to load recipes');
    } finally { setLoading(false); }
  }, [debouncedSearch, activeCategory, difficulty, sort, page, minRating]);

  useEffect(() => { fetchRecipes(); }, [fetchRecipes]);

  // Recent searches from localStorage
  const [recentSearches, setRecentSearches] = useState(() => {
    const saved = localStorage.getItem('recentSearches');
    return saved ? JSON.parse(saved) : ['Pasta', 'Salad', 'Vegan', 'Healthy'];
  });

  // Save search to recent when user searches
  useEffect(() => {
    if (debouncedSearch && debouncedSearch.length > 2) {
      setRecentSearches(prev => {
        const filtered = prev.filter(s => s.toLowerCase() !== debouncedSearch.toLowerCase());
        const updated = [debouncedSearch, ...filtered].slice(0, 8);
        localStorage.setItem('recentSearches', JSON.stringify(updated));
        return updated;
      });
    }
  }, [debouncedSearch]);
  const hasFilters = activeCategory !== 'All' || difficulty !== 'All' || sort !== '-createdAt';

  return (
    <div className="min-h-screen bg-background">
      {/* ── Sticky Header ── */}
      <div className="sticky top-0 z-30 bg-background/90 backdrop-blur-md border-b border-borderLight">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="md:hidden w-9 h-9 rounded-full border border-borderLight bg-white flex items-center justify-center text-textMuted">
            <HiXMark className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <SearchBar
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search recipes..."
              showFilter={false}
            />
          </div>
          <button
            onClick={() => setShowFilterModal(true)}
            className={`md:hidden w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${hasFilters ? 'bg-primary text-white border-primary' : 'border-borderLight bg-white text-textMuted'}`}
          >
            <HiAdjustmentsHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 flex gap-6">

        {/* ── Desktop Sidebar Filters ── */}
        <aside className="hidden md:block w-56 shrink-0">
          <div className="bg-white rounded-2xl border border-borderLight p-5 sticky top-24 space-y-6">
            <div>
              <h3 className="text-xs font-mono text-textDim uppercase tracking-wider mb-3">Category</h3>
              <div className="space-y-1">
                {['All', 'Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Vegan'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${activeCategory === cat ? 'bg-primary text-white' : 'text-textMuted hover:bg-surfaceHover hover:text-textBase'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-mono text-textDim uppercase tracking-wider mb-3">Difficulty</h3>
              <div className="space-y-1">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${difficulty === d ? 'bg-primary text-white' : 'text-textMuted hover:bg-surfaceHover'}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-mono text-textDim uppercase tracking-wider mb-3">Rating</h3>
              <div className="space-y-1">
                {RATING_OPTIONS.map((r) => (
                  <button
                    key={r.value}
                    onClick={() => setMinRating(r.value)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${minRating === r.value ? 'bg-primary text-white' : 'text-textMuted hover:bg-surfaceHover'}`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-mono text-textDim uppercase tracking-wider mb-3">Sort By</h3>
              <div className="space-y-1">
                {SORT_OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    onClick={() => setSort(o.value)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${sort === o.value ? 'bg-primary text-white' : 'text-textMuted hover:bg-surfaceHover'}`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
            {hasFilters && (
              <button
                onClick={() => { setActiveCategory('All'); setDifficulty('All'); setSort('-createdAt'); }}
                className="w-full py-2 rounded-xl border border-borderLight text-xs font-medium text-textMuted hover:text-red-500 hover:border-red-200 transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        </aside>

        {/* ── Main Content ── */}
        <div className="flex-1 min-w-0">
          {/* Mobile Category Chips */}
          <div className="md:hidden mb-4">
            <CategoryChips active={activeCategory} onChange={setActiveCategory} />
          </div>

          {/* Recent Searches */}
          {recentSearches.length > 0 && !debouncedSearch && (
            <div className="mb-6">
              <h3 className="text-xs font-mono text-textDim uppercase tracking-wider mb-3">Recently Search</h3>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    onClick={() => setSearch(term)}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-borderLight rounded-xl text-sm text-textBase hover:border-primary hover:text-primary transition-colors"
                  >
                    <span className="text-lg">🔍</span>
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* Results Header */}
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-textBase">
              {debouncedSearch ? `Results for "${debouncedSearch}"` : 'Recommended Recipes'}
              {!loading && <span className="text-textDim font-normal text-sm ml-2">({totalCount})</span>}
            </h2>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 bg-white rounded-3xl animate-pulse border border-borderLight" />
              ))}
            </div>
          ) : recipes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="text-6xl mb-4">🫙</div>
              <h3 className="text-xl font-serif text-textBase mb-2">No recipes found</h3>
              <p className="text-textMuted text-sm max-w-sm">
                {debouncedSearch ? `Nothing matching "${debouncedSearch}".` : 'No recipes available yet.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {recipes.map((recipe, idx) => (
                <motion.div
                  key={recipe._id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                >
                  <RecipeCard recipe={recipe} size="md" />
                </motion.div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && !loading && (
            <div className="flex justify-center items-center gap-3 mt-10">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-5 py-2 rounded-full border border-borderLight text-textMuted text-sm disabled:opacity-30 hover:bg-white transition-colors"
              >
                ← Prev
              </button>
              <span className="text-sm font-medium text-textBase">{page} / {totalPages}</span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-5 py-2 rounded-full border border-borderLight text-textMuted text-sm disabled:opacity-30 hover:bg-white transition-colors"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Mobile Filter Modal ── */}
      <AnimatePresence>
        {showFilterModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowFilterModal(false)}
              className="fixed inset-0 bg-black/40 z-40"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl p-6 pb-10 space-y-5"
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg text-textBase">Filters</h3>
                <button onClick={() => setShowFilterModal(false)}>
                  <HiXMark className="w-6 h-6 text-textMuted" />
                </button>
              </div>
              <div>
                <p className="text-xs font-mono text-textDim uppercase tracking-wider mb-3">Difficulty</p>
                <div className="flex flex-wrap gap-2">
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={`px-4 py-2 rounded-full border text-sm font-medium transition-colors ${difficulty === d ? 'bg-primary text-white border-primary' : 'border-borderLight text-textMuted'}`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-mono text-textDim uppercase tracking-wider mb-3">Sort By</p>
                <div className="flex flex-wrap gap-2">
                  {SORT_OPTIONS.map((o) => (
                    <button
                      key={o.value}
                      onClick={() => setSort(o.value)}
                      className={`px-4 py-2 rounded-full border text-sm font-medium transition-colors ${sort === o.value ? 'bg-primary text-white border-primary' : 'border-borderLight text-textMuted'}`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setShowFilterModal(false)}
                className="w-full btn-primary py-3"
              >
                Apply Filters
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Explore;
