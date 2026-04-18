import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import RecipeCard from '../components/RecipeCard';
import {
  HiArrowLeft,
  HiOutlineBookmark,
  HiOutlineInboxStack,
  HiOutlineMagnifyingGlass,
  HiOutlineArrowDownTray,
  HiOutlineSparkles
} from 'react-icons/hi2';
import toast from 'react-hot-toast';

const Bookmarks = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchBookmarks = async () => {
      try {
        const res = await api.get('/users/bookmarks');
        if (res.data.success) {
          setBookmarks(res.data.data.bookmarks || []);
        }
      } catch {
        toast.error('Could not load your bookmarks');
      } finally {
        setLoading(false);
      }
    };
    fetchBookmarks();
  }, []);

  const handleExport = async () => {
    try {
      const res = await api.get('/export/bookmarks', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'saved-recipes.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Your collection is ready for print! 🖨️');
    } catch {
      toast.error('Could not export collection');
    }
  };

  const filteredBookmarks = bookmarks.filter(b =>
    b.title?.toLowerCase().includes(search.toLowerCase()) ||
    b.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Editorial Header */}
      <header className="bg-brand-cream border-b border-brand-cream-dark px-10 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
            <div>
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-brand-charcoal/40 hover:text-brand-saffron font-bold text-xs uppercase tracking-[0.2em] mb-4 group transition-all"
              >
                <HiArrowLeft className="group-hover:-translate-x-1 transition-transform" /> Back
              </button>
              <h1 className="text-6xl font-serif font-bold text-brand-charcoal italic tracking-tight">Saved Recipes</h1>
              <p className="text-gray-400 font-medium italic mt-2">All the recipes you've bookmarked in one place.</p>
            </div>

            <button
              onClick={handleExport}
              className="flex items-center gap-3 px-8 py-4 bg-brand-charcoal text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-brand-saffron transition-all shadow-xl shadow-brand-charcoal/10"
            >
              <HiOutlineArrowDownTray className="w-5 h-5" /> Export Collection
            </button>
          </div>

          <div className="relative group max-w-2xl">
            <HiOutlineMagnifyingGlass className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-charcoal/30 w-5 h-5 group-focus-within:text-brand-saffron transition-colors" />
            <input
              type="text"
              placeholder="Search your library..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border-2 border-brand-cream-dark focus:border-brand-saffron rounded-full py-5 pl-16 pr-8 text-sm font-medium outline-none transition-all shadow-sm"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-10 py-20">
        <div className="flex items-center justify-between mb-16 px-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-saffron/10 flex items-center justify-center text-brand-saffron">
              <HiOutlineBookmark className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-serif font-bold text-brand-charcoal italic">Your Bookmarks</h2>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{filteredBookmarks.length} Recipes Found</p>
            </div>
          </div>

          <div className="h-px flex-1 mx-10 bg-gradient-to-r from-gray-100 to-transparent" />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-[4/5] rounded-[3rem] bg-gray-50 animate-pulse" />
            ))}
          </div>
        ) : filteredBookmarks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            <AnimatePresence mode="popLayout">
              {filteredBookmarks.map((recipe, idx) => (
                <motion.div
                  key={recipe._id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5, delay: idx * 0.05 }}
                >
                  <RecipeCard recipe={recipe} size="lg" initialBookmarked={true} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="text-center py-40 bg-brand-cream/20 rounded-[4rem] border-2 border-dashed border-brand-cream-dark mx-4">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl relative">
              <HiOutlineInboxStack className="w-10 h-10 text-gray-200" />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border-2 border-dashed border-brand-saffron/30"
              />
            </div>
            <h3 className="text-2xl font-serif font-bold text-brand-charcoal italic">Nothing here yet</h3>
            <p className="text-gray-400 max-w-sm mx-auto mt-4 font-medium italic">
              {search ? `No bookmarks found matching "${search}"` : 'You haven\'t saved any recipes yet. Start exploring!'}
            </p>
            <button
              onClick={() => navigate('/explore')}
              className="mt-10 px-10 py-4 bg-brand-charcoal text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-brand-saffron transition-all shadow-xl flex items-center gap-3 mx-auto"
            >
              Explore Recipes <HiOutlineSparkles className="w-5 h-5" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Bookmarks;
