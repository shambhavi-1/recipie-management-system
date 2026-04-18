import { useState, useEffect } from 'react';
import api from '../../utils/axios';
import {
  HiOutlineTrash, HiOutlineStar, HiOutlineArrowPath,
  HiOutlineChevronLeft, HiOutlineChevronRight
} from 'react-icons/hi2';
import toast from 'react-hot-toast';

const LIMIT = 10;

const StarDisplay = ({ value }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((s) => (
      <HiOutlineStar
        key={s}
        className={`w-4 h-4 ${s <= value ? 'fill-brand-saffron text-brand-saffron' : 'text-gray-200'}`}
      />
    ))}
  </div>
);

const AdminRatings = () => {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchRatings = async (p = page) => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/ratings', {
        params: { page: p, limit: LIMIT },
      });
      setRatings(data.data || []);
      setTotal(data.meta?.total || 0);
      setTotalPages(data.meta?.totalPages || 1);
    } catch (err) {
      toast.error('Failed to load item ratings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRatings(page);
  }, [page]);

  const handleDelete = async (id) => {
    if (!confirm('Permanently remove this rating?')) return;
    try {
      await api.delete(`/admin/ratings/${id}`);
      toast.success('Rating removed');
      // If we deleted the last item on a non-first page, go back one page
      const newPage = ratings.length === 1 && page > 1 ? page - 1 : page;
      setPage(newPage);
      fetchRatings(newPage);
    } catch (err) {
      toast.error('Deletion failed');
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
  };

  const startItem = (page - 1) * LIMIT + 1;
  const endItem = Math.min(page * LIMIT, total);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold text-brand-saffron tracking-[0.5em] uppercase mb-1">Moderation</p>
          <h2 className="text-2xl font-serif font-bold italic text-brand-charcoal tracking-tight">Item Ratings</h2>
        </div>
        <button
          onClick={() => fetchRatings(page)}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white border border-brand-cream-dark text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-brand-charcoal hover:border-brand-saffron transition-all group"
        >
          <HiOutlineArrowPath className={`w-4 h-4 transition-transform group-hover:rotate-180 ${loading ? 'animate-spin text-brand-saffron' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Table */}
      <div className="card-editorial overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-brand-cream/50 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
                <th className="px-8 py-5">Stars</th>
                <th className="px-6 py-5">Reviewer</th>
                <th className="px-6 py-5">Recipe</th>
                <th className="px-6 py-5">Date</th>
                <th className="px-8 py-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-cream-dark">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-20 text-center animate-pulse text-gray-400 text-sm">
                    Auditing ratings...
                  </td>
                </tr>
              ) : ratings.length > 0 ? ratings.map((rating) => (
                <tr key={rating._id} className="group hover:bg-brand-cream/30 transition-colors">
                  {/* Stars */}
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-brand-cream border border-brand-cream-dark flex items-center justify-center font-bold text-brand-charcoal text-sm shrink-0">
                        {rating.value}
                      </div>
                      <StarDisplay value={rating.value} />
                    </div>
                  </td>

                  {/* Reviewer */}
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-saffron to-amber-200 flex items-center justify-center font-bold text-white text-sm shrink-0">
                        {rating.user?.displayName?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div>
                        <p className="font-serif font-bold italic text-brand-charcoal text-sm">{rating.user?.displayName || 'Unknown'}</p>
                        <p className="text-[10px] text-gray-400 truncate max-w-[160px]">{rating.user?.email}</p>
                      </div>
                    </div>
                  </td>

                  {/* Recipe */}
                  <td className="px-6 py-5">
                    <p className="font-serif italic text-brand-charcoal text-sm max-w-[200px] truncate">
                      {rating.recipe?.title || <span className="text-gray-300 italic">Deleted recipe</span>}
                    </p>
                  </td>

                  {/* Date */}
                  <td className="px-6 py-5">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                      {new Date(rating.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </td>

                  {/* Action */}
                  <td className="px-8 py-5 text-right">
                    <button
                      onClick={() => handleDelete(rating._id)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 text-[10px] font-bold uppercase tracking-widest border border-red-100 hover:bg-red-100 transition-all ml-auto"
                    >
                      <HiOutlineTrash className="w-4 h-4" />
                      Remove
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <HiOutlineStar className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">No ratings found in the archive.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {total > 0 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            Showing {startItem}–{endItem} of {total} ratings
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
              className="p-2 rounded-xl border border-brand-cream-dark bg-white text-gray-400 hover:text-brand-charcoal hover:border-brand-saffron disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <HiOutlineChevronLeft className="w-4 h-4" />
            </button>

            {/* Page number buttons */}
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .reduce((acc, p, idx, arr) => {
                if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                acc.push(p);
                return acc;
              }, [])
              .map((item, idx) =>
                item === '...' ? (
                  <span key={`ellipsis-${idx}`} className="px-2 text-gray-300 text-xs">…</span>
                ) : (
                  <button
                    key={item}
                    onClick={() => handlePageChange(item)}
                    className={`w-9 h-9 rounded-xl text-xs font-bold transition-all border ${
                      item === page
                        ? 'bg-brand-charcoal text-white border-brand-charcoal shadow-lg'
                        : 'bg-white text-gray-400 border-brand-cream-dark hover:border-brand-saffron hover:text-brand-charcoal'
                    }`}
                  >
                    {item}
                  </button>
                )
              )}

            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={page === totalPages}
              className="p-2 rounded-xl border border-brand-cream-dark bg-white text-gray-400 hover:text-brand-charcoal hover:border-brand-saffron disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <HiOutlineChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRatings;
