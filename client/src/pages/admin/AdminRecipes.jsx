import { useState, useEffect } from 'react';
import api from '../../utils/axios';
import {
  HiOutlineCheck, HiOutlineXMark, HiOutlineEye,
  HiOutlineMagnifyingGlass, HiOutlineFunnel, HiOutlineArrowPath,
  HiOutlineTrash
} from 'react-icons/hi2';
import { motion, AnimatePresence } from 'framer-motion';
import RecipePreviewDrawer from '../../components/admin/RecipePreviewDrawer';
import BulkActionBar from '../../components/admin/BulkActionBar';
import toast from 'react-hot-toast';
import { useOutletContext } from 'react-router-dom';
import { resolveImageUrl } from '../../utils/imageUrl';

const AdminRecipes = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [previewRecipe, setPreviewRecipe] = useState(null);
  const [deleteConfig, setDeleteConfig] = useState({ isOpen: false, recipe: null, isBulk: false });
  const [filter, setFilter] = useState('pending');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const { setPendingCounts } = useOutletContext();

  const fetchRecipes = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/recipes`, {
        params: { search, status: filter === 'all' ? '' : filter, page, limit: 10 }
      });
      setRecipes(data.data);
      setTotal(data.meta.total);

      // Update sidebar badge if we are looking at pending
      if (filter === 'pending') {
        setPendingCounts(prev => ({ ...prev, recipes: data.meta.total }));
      }
    } catch (err) {
      toast.error('Failed to load narratives');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecipes();
    }, 500); // Debounce search
    return () => clearTimeout(timer);
  }, [filter, page, search]);

  const handleUpdateStatus = async (id, status, reason = '') => {
    try {
      await api.patch(`/admin/recipes/${id}/status`, { status, reason });
      toast.success(`Recipe ${status}`);
      fetchRecipes();
      setPreviewRecipe(null);
    } catch (err) {
      toast.error('Status update failed');
    }
  };

  const handleBulkAction = async (action) => {
    try {
      if (action === 'deleted') {
        setDeleteConfig({ isOpen: true, isBulk: true, recipe: null });
        return;
      }
      await api.post('/admin/recipes/bulk-status', { ids: selectedIds, status: action });
      toast.success(`Bulk update to ${action} complete`);
      setSelectedIds([]);
      fetchRecipes();
    } catch (err) {
      toast.error('Bulk action failed');
    }
  };

  const handleHardDelete = async () => {
    try {
      if (deleteConfig.isBulk) {
        await api.post('/admin/recipes/bulk-delete', { ids: selectedIds });
        toast.success(`Bulk erasure complete`);
      } else {
        await api.delete(`/admin/recipes/${deleteConfig.recipe._id}`);
        toast.success('Narrative permanently erased');
      }
      setDeleteConfig({ isOpen: false, recipe: null, isBulk: false });
      setSelectedIds([]);
      fetchRecipes();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Deletion failed');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  return (
    <div className="space-y-8 pb-32">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-2 p-1 bg-brand-cream border border-brand-cream-dark rounded-2xl w-fit">
          {['all', 'pending', 'published', 'rejected'].map(f => (
            <button
              key={f}
              onClick={() => { setFilter(f); setPage(1); }}
              className={`px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${filter === f ? 'bg-brand-charcoal text-white shadow-lg' : 'text-gray-400 hover:text-brand-charcoal'
                }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="relative group">
            <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-brand-saffron transition-colors" />
            <input
              type="text"
              placeholder="Filter by title or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white border border-brand-cream-dark rounded-2xl pr-6 pl-12 py-3 text-sm focus:outline-none focus:border-brand-saffron transition-all w-full md:w-64 xl:w-80"
            />
          </div>
          <button onClick={fetchRecipes} className="p-3 rounded-2xl bg-white border border-brand-cream-dark text-gray-400 hover:text-brand-charcoal transition-all">
            <HiOutlineArrowPath className={`w-5 h-5 ${loading ? 'animate-spin text-brand-saffron' : ''}`} />
          </button>
        </div>
      </div>

      {/* Table Area */}
      <div className="card-editorial overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-brand-cream/50 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
                <th className="px-8 py-5 w-10">
                  <input
                    type="checkbox"
                    onChange={(e) => setSelectedIds(e.target.checked ? recipes.map(r => r._id) : [])}
                    checked={selectedIds.length === recipes.length && recipes.length > 0}
                    className="w-4 h-4 rounded border-brand-cream-dark text-brand-saffron focus:ring-brand-saffron"
                  />
                </th>
                <th className="px-6 py-5">Recipe Narrative</th>
                <th className="px-6 py-5">Author</th>
                <th className="px-6 py-5">Curation Date</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-6 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-cream-dark">
              {recipes.length > 0 ? recipes.map((recipe) => (
                <tr key={recipe._id} className={`group hover:bg-brand-cream/30 transition-colors ${selectedIds.includes(recipe._id) ? 'bg-brand-saffron/5' : ''}`}>
                  <td className="px-8 py-6">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(recipe._id)}
                      onChange={() => toggleSelect(recipe._id)}
                      className="w-4 h-4 rounded border-brand-cream-dark text-brand-saffron focus:ring-brand-saffron"
                    />
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-brand-cream border border-brand-cream-dark overflow-hidden shrink-0 flex items-center justify-center">
                        {resolveImageUrl(recipe.image?.url || recipe.images?.[0]?.url) ? (
                          <img
                            src={resolveImageUrl(recipe.image?.url || recipe.images?.[0]?.url)}
                            className="w-full h-full object-cover"
                            alt={recipe.title}
                          />
                        ) : (
                          <span className="text-xl">🍱</span>
                        )}
                      </div>
                      <div className="overflow-hidden">
                        <p className="font-serif font-bold italic text-brand-charcoal truncate">{recipe.title}</p>
                        <p className="text-[10px] text-gray-400 font-medium tracking-tight mt-0.5">{recipe.category?.name || 'Uncategorized'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6 font-medium text-sm text-gray-600">
                    {recipe.author?.displayName}
                  </td>
                  <td className="px-6 py-6 text-xs text-gray-400">
                    {new Date(recipe.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-6">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${recipe.status === 'published' ? 'bg-green-50 text-green-600' :
                        recipe.status === 'pending' ? 'bg-amber-50 text-amber-600 animate-pulse' :
                          'bg-red-50 text-red-600'
                      }`}>
                      {recipe.status}
                    </span>
                  </td>
                  <td className="px-6 py-6 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setPreviewRecipe(recipe)}
                        className="p-2 rounded-xl hover:bg-white text-gray-400 hover:text-brand-saffron border border-transparent hover:border-brand-cream-dark transition-all"
                        title="Quick View"
                      >
                        <HiOutlineEye className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(recipe._id, 'published')}
                        className="p-2 rounded-xl hover:bg-white text-gray-400 hover:text-green-600 border border-transparent hover:border-brand-cream-dark transition-all"
                        title="Approve"
                      >
                        <HiOutlineCheck className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => {
                          const reason = prompt('Reason for rejection:');
                          if (reason !== null) handleUpdateStatus(recipe._id, 'rejected', reason);
                        }}
                        className="p-2 rounded-xl hover:bg-white text-gray-400 hover:text-red-600 border border-transparent hover:border-brand-cream-dark transition-all"
                        title="Reject"
                      >
                        <HiOutlineXMark className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setDeleteConfig({ isOpen: true, recipe, isBulk: false })}
                        className="p-2 rounded-xl hover:bg-white text-gray-400 hover:text-red-700 border border-transparent hover:border-brand-cream-dark transition-all"
                        title="Delete Permanently"
                      >
                        <HiOutlineTrash className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="6" className="py-20 text-center">
                    <div className="text-4xl mb-4 grayscale opacity-50">🍱</div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No matching narratives found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {total > 10 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="p-3 rounded-2xl bg-white border border-brand-cream-dark disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-xs font-bold text-brand-charcoal px-6 py-3 rounded-2xl bg-brand-cream border border-brand-cream-dark">
            Page {page} of {Math.ceil(total / 10)}
          </span>
          <button
            disabled={page * 10 >= total}
            onClick={() => setPage(p => p + 1)}
            className="p-3 rounded-2xl bg-white border border-brand-cream-dark disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Overlays */}
      <RecipePreviewDrawer
        isOpen={!!previewRecipe}
        onClose={(action) => {
          if (action === 'approve') handleUpdateStatus(previewRecipe._id, 'published');
          else if (action === 'reject') {
            const reason = prompt('Reason for rejection:');
            if (reason !== null) handleUpdateStatus(previewRecipe._id, 'rejected', reason);
          }
          else setPreviewRecipe(null);
        }}
        recipe={previewRecipe}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfig.isOpen && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfig({ isOpen: false, recipe: null, isBulk: false })}
              className="absolute inset-0 bg-brand-charcoal/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full relative z-10 border border-brand-cream-dark shadow-2xl"
            >
              <div className="w-16 h-16 rounded-3xl bg-red-50 flex items-center justify-center text-red-600 mb-6 mx-auto">
                <HiOutlineTrash className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-serif font-bold italic text-brand-charcoal text-center mb-2">
                {deleteConfig.isBulk ? `Delete ${selectedIds.length} Narratives?` : 'Delete Permanently?'}
              </h3>
              <p className="text-gray-500 text-center text-sm leading-relaxed mb-8">
                {deleteConfig.isBulk
                  ? "Are you sure you want to erase these narratives? This action is irreversible."
                  : `Are you sure you want to erase "${deleteConfig.recipe?.title}"? This action is irreversible and will delete all associated data.`
                }
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleHardDelete}
                  className="w-full py-4 rounded-2xl bg-red-600 text-white font-bold uppercase tracking-widest text-xs hover:bg-red-700 transition-all shadow-lg shadow-red-200"
                >
                  Confirm Erasure
                </button>
                <button
                  onClick={() => setDeleteConfig({ isOpen: false, recipe: null, isBulk: false })}
                  className="w-full py-4 rounded-2xl bg-brand-cream text-brand-charcoal font-bold uppercase tracking-widest text-xs hover:bg-brand-cream-dark transition-all"
                >
                  Keep Narrative
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <BulkActionBar
        selectedCount={selectedIds.length}
        onAction={handleBulkAction}
        onClear={() => setSelectedIds([])}
      />
    </div>
  );
};

export default AdminRecipes;
