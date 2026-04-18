import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import RecipeCard from '../components/RecipeCard';
import {
  HiArrowLeft,
  HiOutlinePlus,
  HiOutlineDocumentText,
  HiOutlineTrash,
  HiOutlinePencilSquare,
  HiOutlineMagnifyingGlass,
  HiOutlineSquares2X2,
  HiOutlineClock,
  HiOutlineCheckBadge,
  HiOutlineArrowPath
} from 'react-icons/hi2';
import toast from 'react-hot-toast';

const MyRecipes = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    const fetchMyRecipes = async () => {
      try {
        const res = await api.get('/recipes/my');
        if (res.data.success) {
          setRecipes(Array.isArray(res.data.data) ? res.data.data : res.data.data.recipes || []);
        }
      } catch {
        toast.error('Could not load your collections');
      } finally {
        setLoading(false);
      }
    };
    fetchMyRecipes();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this recipe?')) return;
    try {
      await api.delete(`/recipes/${id}`);
      setRecipes(prev => prev.filter(r => r._id !== id));
      toast.success('Creation Removed');
    } catch {
      toast.error('Removal failed');
    }
  };

  const filteredRecipes = recipes
    .filter(r => {
      if (activeFilter === 'published') return r.status === 'published';
      if (activeFilter === 'draft') return r.status === 'draft';
      if (activeFilter === 'pending') return r.status === 'pending';
      return true;
    })
    .filter(r =>
      r.title?.toLowerCase().includes(search.toLowerCase()) ||
      r.description?.toLowerCase().includes(search.toLowerCase())
    );

  const stats = {
    total: recipes.length,
    published: recipes.filter(r => r.status === 'published').length,
    draft: recipes.filter(r => r.status === 'draft').length,
    pending: recipes.filter(r => r.status === 'pending').length,
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'published': return <HiOutlineCheckBadge className="w-3 h-3" />;
      case 'pending': return <HiOutlineArrowPath className="w-3 h-3 animate-spin-slow" />;
      default: return <HiOutlineClock className="w-3 h-3" />;
    }
  };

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
              <h1 className="text-6xl font-serif font-bold text-brand-charcoal italic tracking-tight">Your Creations</h1>
              <p className="text-gray-400 font-medium italic mt-2">All your recipes in one place.</p>
            </div>

            <button
              onClick={() => navigate('/create')}
              className="flex items-center gap-3 px-8 py-4 bg-brand-charcoal text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-brand-saffron transition-all shadow-xl shadow-brand-charcoal/10"
            >
              <HiOutlinePlus className="w-5 h-5" /> Add Recipe
            </button>
          </div>

          <div className="flex flex-col lg:flex-row items-start lg:items-center gap-8">
            <div className="relative group flex-1 w-full max-w-2xl">
              <HiOutlineMagnifyingGlass className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-charcoal/30 w-5 h-5 group-focus-within:text-brand-saffron transition-colors" />
              <input
                type="text"
                placeholder="Search your creations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white border-2 border-brand-cream-dark focus:border-brand-saffron rounded-full py-5 pl-16 pr-8 text-sm font-medium outline-none transition-all shadow-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {[
                { key: 'all', label: 'All Recipes', count: stats.total },
                { key: 'published', label: 'Published', count: stats.published },
                { key: 'draft', label: 'Drafts', count: stats.draft },
                { key: 'pending', label: 'Under Review', count: stats.pending },
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`px-6 py-3 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] transition-all border-2 ${activeFilter === tab.key
                      ? 'bg-brand-charcoal text-white border-brand-charcoal'
                      : 'bg-white text-gray-400 border-brand-cream-dark hover:border-brand-saffron hover:text-brand-saffron shadow-sm'
                    }`}
                >
                  {tab.label} <span className="ml-1 opacity-50">{tab.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-10 py-20">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-[4/5] rounded-[3rem] bg-gray-50 animate-pulse" />
            ))}
          </div>
        ) : filteredRecipes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            <AnimatePresence mode="popLayout">
              {filteredRecipes.map((recipe, idx) => (
                <motion.div
                  key={recipe._id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5, delay: idx * 0.05 }}
                  className="relative group h-full"
                >
                  {/* Card Wrapper for Actions Positioning */}
                  <div className="h-full">
                    <RecipeCard recipe={recipe} size="lg" />

                    {/* Absolute Overlays */}
                    <div className="absolute top-8 left-8 z-20">
                      <div className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 backdrop-blur-md shadow-lg border ${recipe.status === 'published' ? 'bg-green-500/80 text-white border-green-400/50' :
                          recipe.status === 'pending' ? 'bg-brand-saffron/80 text-white border-brand-saffron/50' :
                            'bg-brand-charcoal/80 text-white border-white/20'
                        }`}>
                        {getStatusIcon(recipe.status)}
                        {recipe.status}
                      </div>
                    </div>

                    <div className="absolute top-8 right-8 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/edit/${recipe._id}`); }}
                        className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-brand-charcoal shadow-2xl hover:bg-brand-saffron hover:text-white transition-all transform hover:rotate-12"
                      >
                        <HiOutlinePencilSquare className="w-5 h-5" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(recipe._id); }}
                        className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-red-500 shadow-2xl hover:bg-red-500 hover:text-white transition-all transform hover:-rotate-12"
                      >
                        <HiOutlineTrash className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="text-center py-40 bg-brand-cream/20 rounded-[4rem] border-2 border-dashed border-brand-cream-dark mx-4">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl relative">
              <HiOutlineDocumentText className="w-10 h-10 text-brand-saffron" />
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-brand-saffron/10 -z-10"
              />
            </div>
            <h3 className="text-2xl font-serif font-bold text-brand-charcoal italic">No recipes yet</h3>
            <p className="text-gray-400 max-w-sm mx-auto mt-4 font-medium italic">
              {search ? `No results for "${search}"` : "You haven't created any recipes yet."}
            </p>
            <button
              onClick={() => navigate('/create')}
              className="mt-10 px-10 py-4 bg-brand-charcoal text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-brand-saffron transition-all shadow-xl flex items-center gap-3 mx-auto"
            >
              Create Your First Recipe <HiOutlinePlus className="w-5 h-5" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default MyRecipes;
