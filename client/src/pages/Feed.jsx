import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import RecipeCard from '../components/RecipeCard';
import {
  HiOutlineRss, HiOutlineUsers, HiOutlineArrowPath, HiOutlineSparkles
} from 'react-icons/hi2';

const PAGE_SIZE = 12;

const Feed = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [recipes, setRecipes]       = useState([]);
  const [page, setPage]             = useState(1);
  const [hasMore, setHasMore]       = useState(true);
  const [loading, setLoading]       = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [followingCount, setFollowingCount] = useState(null);

  // ── Fetch feed page ───────────────────────────────────────────────────────
  const fetchFeed = useCallback(async (pageNum = 1, append = false) => {
    pageNum === 1 ? setLoading(true) : setLoadingMore(true);
    try {
      const res = await api.get(`/social/feed?page=${pageNum}&limit=${PAGE_SIZE}`);
      const items = Array.isArray(res.data?.data) ? res.data.data : [];
      const meta  = res.data?.meta || {};

      setRecipes(prev => append ? [...prev, ...items] : items);
      setHasMore(pageNum < (meta.totalPages || 1));

      // Count how many people this user follows (from meta or first-load)
      if (pageNum === 1 && meta.total === 0) {
        // fetch following count to show helpful empty state
        try {
          const flwRes = await api.get(`/social/following/${user._id}`);
          setFollowingCount(flwRes.data?.meta?.total ?? 0);
        } catch { setFollowingCount(0); }
      }
    } catch (err) {
      if (err.response?.status !== 401) toast.error('Failed to load feed');
    } finally {
      pageNum === 1 ? setLoading(false) : setLoadingMore(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) { navigate('/auth?mode=login'); return; }
    fetchFeed(1, false);
  }, [user, fetchFeed]);

  const handleLoadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchFeed(next, true);
  };

  const handleRefresh = () => {
    setPage(1);
    setRecipes([]);
    fetchFeed(1, false);
  };

  // ── Loading skeleton ─────────────────────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen bg-[#FDFBF7]">
      <FeedHeader onRefresh={null} />
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="aspect-[4/5] rounded-[2rem] bg-gray-100 animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );

  // ── Empty state — following nobody ──────────────────────────────────────
  if (!loading && recipes.length === 0) return (
    <div className="min-h-screen bg-[#FDFBF7]">
      <FeedHeader onRefresh={handleRefresh} />
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-10"
        >
          <div className="w-28 h-28 bg-brand-cream rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <HiOutlineUsers className="w-14 h-14 text-brand-saffron/50" />
          </div>
          <h2 className="text-3xl font-serif font-bold text-gray-800 mb-3">Your feed is empty</h2>
          <p className="text-gray-500 leading-relaxed mb-8">
            {followingCount === 0
              ? "You're not following anyone yet. Discover chefs and follow them to see their latest recipes here."
              : "The chefs you follow haven't posted any recipes yet. Check back later or explore new creators."}
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-3 px-10 py-4 bg-brand-saffron text-white rounded-full font-bold text-[10px] uppercase tracking-[0.3em] hover:bg-brand-saffron/90 shadow-xl shadow-brand-saffron/20 transition-all"
          >
            <HiOutlineSparkles className="w-4 h-4" /> Discover Chefs
          </Link>
        </motion.div>
      </div>
    </div>
  );

  // ── Feed ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#FDFBF7] pb-20">
      <FeedHeader onRefresh={handleRefresh} recipeCount={recipes.length} />

      <main className="max-w-6xl mx-auto px-6 py-10">
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {recipes.map((recipe, i) => (
            <motion.div
              key={recipe._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.04, 0.4) }}
            >
              <RecipeCard recipe={recipe} />
            </motion.div>
          ))}
        </motion.div>

        {/* Load more */}
        {hasMore && (
          <div className="mt-16 text-center">
            <button
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="px-12 py-4 bg-white border-2 border-gray-200 rounded-full font-bold text-[10px] uppercase tracking-[0.3em] text-gray-600 hover:border-brand-saffron hover:text-brand-saffron transition-all disabled:opacity-50"
            >
              {loadingMore ? (
                <span className="flex items-center gap-3">
                  <span className="w-4 h-4 border-2 border-brand-saffron border-t-transparent rounded-full animate-spin" />
                  Loading...
                </span>
              ) : 'Load More Recipes'}
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

// ── Shared header component ───────────────────────────────────────────────────
const FeedHeader = ({ onRefresh, recipeCount }) => (
  <div className="bg-white border-b border-gray-100">
    <div className="max-w-6xl mx-auto px-6 py-8 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-brand-saffron/10 rounded-2xl flex items-center justify-center">
          <HiOutlineRss className="w-6 h-6 text-brand-saffron" />
        </div>
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">Your Feed</h1>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-0.5">
            {recipeCount != null ? `${recipeCount} recipes from people you follow` : 'Recipes from people you follow'}
          </p>
        </div>
      </div>

      {onRefresh && (
        <button
          onClick={onRefresh}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 border border-gray-200 hover:text-brand-saffron hover:border-brand-saffron transition-all"
        >
          <HiOutlineArrowPath className="w-4 h-4" /> Refresh
        </button>
      )}
    </div>
  </div>
);

export default Feed;
