import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import RecipeCard from '../components/RecipeCard';
import SearchBar from '../components/SearchBar';
import { HiArrowLeft, HiOutlineBookmark } from 'react-icons/hi2';
import { FiDownload } from 'react-icons/fi';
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
        const res = await api.get('/user/bookmarks');
        if (res.data.success) {
          setBookmarks(res.data.data.bookmarks || []);
        }
      } catch {
        toast.error('Failed to load bookmarks');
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
      link.setAttribute('download', 'my-bookmarks.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Bookmarks exported!');
    } catch {
      toast.error('Export failed');
    }
  };

  const filteredBookmarks = bookmarks.filter(b =>
    b.title?.toLowerCase().includes(search.toLowerCase()) ||
    b.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary px-5 pt-12 pb-6">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white"
          >
            <HiArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-serif font-bold text-white">Bookmarks</h1>
          <button
            onClick={handleExport}
            className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white"
          >
            <FiDownload className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <SearchBar
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search bookmarks..."
        />
      </div>

      {/* Stats */}
      <div className="px-5 -mt-3 mb-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-borderLight flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-2xl">
            <HiOutlineBookmark className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-textBase">{bookmarks.length}</p>
            <p className="text-xs text-textDim">Saved Recipes</p>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="px-5 pb-24">
        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-56 rounded-3xl bg-white animate-pulse border border-borderLight" />
            ))}
          </div>
        ) : filteredBookmarks.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {filteredBookmarks.map((recipe, idx) => (
              <motion.div
                key={recipe._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.06 }}
              >
                <RecipeCard recipe={recipe} size="md" initialBookmarked={true} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔖</div>
            <h3 className="text-lg font-serif text-textBase mb-2">No bookmarks yet</h3>
            <p className="text-textMuted text-sm mb-5">Discover and save recipes you love!</p>
            <button onClick={() => navigate('/explore')} className="btn-primary">
              Browse Recipes
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookmarks;
