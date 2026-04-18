import { useState, useEffect } from 'react';
import api from '../../utils/axios';
import { motion, Reorder, AnimatePresence } from 'framer-motion';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineBars2, HiOutlineCheck } from 'react-icons/hi2';
import toast from 'react-hot-toast';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', icon: '🍽️', color: '#c8552a', isActive: true });
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      // Sort by order field
      const sorted = (data.data.categories || []).sort((a, b) => (a.order || 0) - (b.order || 0));
      setCategories(sorted);
    } catch (err) {
      toast.error('Failed to load taxonomy');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleReorder = async (newOrder) => {
    setCategories(newOrder);
    try {
      const orderings = newOrder.map((cat, idx) => ({ id: cat._id, order: idx }));
      await api.patch('/categories/reorder', { orderings });
    } catch (err) {
      toast.error('Failed to persist order');
      fetchCategories(); // Revert
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        toast.success('Taxonomy node updated');
      } else {
        await api.post('/categories', { ...form, order: categories.length });
        toast.success('New category added');
      }
      setForm({ name: '', icon: '🍽️', color: '#c8552a', isActive: true });
      setEditingId(null);
      fetchCategories();
    } catch (err) {
      toast.error('Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('This may affect associated recipes. Delete taxonomy node?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category removed');
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Deletion error');
    }
  };

  const startEdit = (cat) => {
    setEditingId(cat._id);
    setForm({ name: cat.name, icon: cat.icon, color: cat.color, isActive: cat.isActive });
  };

  if (loading) return <div className="animate-pulse py-20 text-center text-gray-400">Loading taxonomy...</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pb-20">
      {/* Category List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between mb-2">
           <div>
              <h3 className="text-xl font-serif font-bold italic text-brand-charcoal">Categories</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Drag rows to change order</p>
           </div>
        </div>

        <Reorder.Group axis="y" values={categories} onReorder={handleReorder} className="space-y-3">
          {categories.map((cat) => (
            <Reorder.Item 
              key={cat._id} 
              value={cat}
              className={`
                group bg-white p-5 rounded-2xl border border-brand-cream-dark flex items-center gap-4 cursor-grab active:cursor-grabbing transition-all
                ${cat.isActive ? 'opacity-100' : 'opacity-50 grayscale'}
                hover:shadow-xl hover:shadow-brand-charcoal/5
              `}
            >
              <div className="text-gray-300 group-hover:text-brand-saffron transition-colors">
                <HiOutlineBars2 className="w-5 h-5" />
              </div>

              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-inner border" style={{ backgroundColor: `${cat.color}15`, borderColor: `${cat.color}30` }}>
                {cat.icon}
              </div>

              <div className="flex-1">
                <p className="font-serif font-bold italic text-brand-charcoal">{cat.name}</p>
                <div className="flex items-center gap-4 mt-1">
                   <p className="text-[9px] font-bold uppercase tracking-widest text-brand-saffron">{cat.recipeCount || 0} Recipes</p>
                   {!cat.isActive && <span className="text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-gray-100 text-gray-400">Inactive</span>}
                </div>
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button 
                   onClick={(e) => { e.stopPropagation(); startEdit(cat); }}
                   className="p-2 rounded-lg hover:bg-brand-cream text-gray-400 hover:text-brand-charcoal transition-all"
                 >
                   <HiOutlinePencil className="w-5 h-5" />
                 </button>
                 <button 
                   onClick={(e) => { e.stopPropagation(); handleDelete(cat._id); }}
                   className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all"
                 >
                   <HiOutlineTrash className="w-5 h-5" />
                 </button>
              </div>
            </Reorder.Item>
          ))}
        </Reorder.Group>
      </div>

      {/* Form */}
      <div className="card-editorial p-10 h-fit sticky top-8">
        <h3 className="text-xl font-serif font-bold italic text-brand-charcoal mb-8">
           {editingId ? 'Edit Category' : 'Add New Category'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-8">
           <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Category Name</label>
              <input 
                required
                type="text" 
                value={form.name}
                onChange={(e) => setForm({...form, name: e.target.value})}
                placeholder="e.g. Breakfast, Desserts..."
                className="w-full px-6 py-4 rounded-2xl border border-brand-cream-dark bg-brand-cream focus:outline-none focus:border-brand-saffron transition-all font-serif italic font-bold text-brand-charcoal"
              />
           </div>

           <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                 <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Icon (Emoji)</label>
                 <input 
                   required
                   type="text" 
                   value={form.icon}
                   onChange={(e) => setForm({...form, icon: e.target.value})}
                   className="w-full px-6 py-4 rounded-2xl border border-brand-cream-dark bg-brand-cream focus:outline-none focus:border-brand-saffron text-center text-xl transition-all"
                 />
              </div>
              <div className="space-y-2">
                 <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Color</label>
                 <div className="flex items-center gap-3 w-full px-6 py-4 rounded-2xl border border-brand-cream-dark bg-brand-cream">
                    <input 
                      type="color" 
                      value={form.color}
                      onChange={(e) => setForm({...form, color: e.target.value})}
                      className="w-8 h-8 rounded-full border-none p-0 bg-transparent cursor-pointer"
                    />
                    <span className="text-[10px] font-mono text-gray-400 uppercase">{form.color}</span>
                 </div>
              </div>
           </div>

           <div className="flex items-center gap-4 py-4">
              <input 
                type="checkbox" 
                id="isActive"
                checked={form.isActive}
                onChange={(e) => setForm({...form, isActive: e.target.checked})}
                className="w-5 h-5 rounded border-brand-cream-dark text-brand-saffron focus:ring-brand-saffron"
              />
              <label htmlFor="isActive" className="text-xs font-bold text-gray-500 uppercase tracking-widest cursor-pointer">
                 Active
              </label>
           </div>

           <div className="flex gap-4 pt-4 border-t border-brand-cream-dark">
              {editingId && (
                <button 
                  type="button"
                  onClick={() => { setEditingId(null); setForm({ name: '', icon: '🍽️', color: '#c8552a', isActive: true }); }}
                  className="flex-1 py-4 rounded-2xl border border-brand-cream-dark text-xs font-bold uppercase tracking-widest text-gray-400 hover:bg-brand-cream transition-all"
                >
                  Cancel
                </button>
              )}
              <button 
                type="submit"
                disabled={saving}
                className="flex-[2] py-4 rounded-2xl bg-brand-charcoal text-white text-xs font-bold uppercase tracking-widest hover:bg-brand-charcoal/90 hover:shadow-2xl transition-all flex items-center justify-center gap-3 group"
              >
                {saving && <span className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin" />}
                <HiOutlineCheck className="w-4 h-4 group-hover:scale-125 transition-transform" />
                {editingId ? 'Update Category' : 'Save Category'}
              </button>
           </div>
        </form>
      </div>
    </div>
  );
};

export default AdminCategories;
