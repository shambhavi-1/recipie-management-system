import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import RecipeCard from '../components/RecipeCard';
import SearchBar from '../components/SearchBar';
import { HiArrowLeft, HiOutlinePlus, HiOutlineDocumentText, HiOutlineTrash, HiPencil } from 'react-icons/hi2';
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
          setRecipes(res.data.data.recipes || []);
        }
      } catch {
        toast.error('Failed to load recipes');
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
      toast.success('Recipe deleted');
    } catch {
      toast.error('Failed to delete');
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
          <h1 className="text-xl font-serif font-bold text-white">My Recipes</h1>
          <button
            onClick={() => navigate('/create')}
            className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white"
          >
            <HiOutlinePlus className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <SearchBar
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search your recipes..."
        />
      </div>

      {/* Stats */}
      <div className="px-5 -mt-3 mb-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-borderLight">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-2xl">
              <HiOutlineDocumentText className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-textBase">{stats.total}</p>
              <p className="text-xs text-textDim">Total Recipes</p>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {[
              { key: 'all', label: 'All', count: stats.total },
              { key: 'published', label: 'Published', count: stats.published },
              { key: 'draft', label: 'Drafts', count: stats.draft },
              { key: 'pending', label: 'Pending', count: stats.pending },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveFilter(tab.key)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                  activeFilter === tab.key
                    ? 'bg-primary text-white'
                    : 'bg-surfaceHover text-textMuted hover:text-textBase'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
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
        ) : filteredRecipes.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {filteredRecipes.map((recipe, idx) => (
              <motion.div
                key={recipe._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.06 }}
                className="relative group"
              >
                <RecipeCard recipe={recipe} size="md" />
                {/* Status Badge */}
                <div className="absolute top-3 left-3 z-20">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                    recipe.status === 'published' ? 'bg-green-500 text-white' :
                    recipe.status === 'pending' ? 'bg-yellow-500 text-white' :
                    'bg-gray-500 text-white'
                  }`}>
                    {recipe.status}
                  </span>
                </div>
                {/* Actions */}
                <div className="absolute top-3 right-3 z-20 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => { e.stopPropagation(); navigate(`/create?edit=${recipe._id}`); }}
                    className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-textBase shadow-sm"
                  >
                    <HiPencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(recipe._id); }}
                    className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-red-500 shadow-sm"
                  >
                    <HiOutlineTrash className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🍳</div>
            <h3 className="text-lg font-serif text-textBase mb-2">No recipes yet</h3>
            <p className="text-textMuted text-sm mb-5">Share your first culinary creation!</p>
            <button onClick={() => navigate('/create')} className="btn-primary">
              Create Recipe
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyRecipes;
