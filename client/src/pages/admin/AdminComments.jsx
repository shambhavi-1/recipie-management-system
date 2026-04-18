import { useState, useEffect } from 'react';
import api from '../../utils/axios';
import { 
  HiOutlineTrash, HiOutlineFlag, HiOutlineCheckCircle, HiOutlineChatBubbleBottomCenterText
} from 'react-icons/hi2';
import toast from 'react-hot-toast';

const AdminComments = () => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // Default to all discussions as per user request

  const fetchComments = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/comments', {
        params: { flagged: filter === 'flagged' ? 'true' : 'false' }
      });
      setComments(data.data);
    } catch (err) {
      toast.error('Failed to load discussions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [filter]);

  const handleDelete = async (id) => {
    if (!confirm('Permanently remove this comment from public discourse?')) return;
    try {
      await api.delete(`/admin/comments/${id}`);
      toast.success('Comment neutralized');
      fetchComments();
    } catch (err) {
      toast.error('Neutralization failed');
    }
  };

  const handleDismissFlag = async (id) => {
    try {
      await api.patch(`/admin/comments/${id}/flag`, { flagged: false });
      toast.success('Narrative exonerated');
      fetchComments();
    } catch (err) {
      toast.error('Action failed');
    }
  };

  const handleFlagComment = async (id) => {
    try {
      await api.patch(`/admin/comments/${id}/flag`, { flagged: true });
      toast.success('Narrative flagged for review');
      fetchComments();
    } catch (err) {
      toast.error('Flagging failed');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 p-1 bg-brand-cream border border-brand-cream-dark rounded-2xl w-fit">
          <button
            onClick={() => setFilter('flagged')}
            className={`px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
              filter === 'flagged' ? 'bg-brand-charcoal text-white shadow-lg' : 'text-gray-400 hover:text-brand-charcoal'
            }`}
          >
            Flagged For Review
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
              filter === 'all' ? 'bg-brand-charcoal text-white shadow-lg' : 'text-gray-400 hover:text-brand-charcoal'
            }`}
          >
            All Discussions
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="py-20 text-center animate-pulse text-gray-400">Auditing discussions...</div>
        ) : comments.length > 0 ? comments.map((comment) => (
          <div key={comment._id} className="card-editorial p-8 relative group">
             {comment.isFlagged && (
               <div className="absolute top-0 left-0 w-1 bg-brand-saffron h-full rounded-l-full" />
             )}

             <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="flex gap-4 flex-1">
                   <div className="w-12 h-12 rounded-2xl bg-brand-cream border border-brand-cream-dark flex items-center justify-center font-bold text-gray-400 shrink-0">
                     {comment.author?.displayName?.charAt(0)}
                   </div>
                   <div className="space-y-3">
                      <div>
                         <p className="font-serif font-bold italic text-brand-charcoal">{comment.author?.displayName}</p>
                         <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">
                           Discussing: <span className="text-brand-saffron italic">{comment.recipe?.title}</span>
                         </p>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed font-serif italic border-l-2 border-brand-cream-dark pl-6 py-1">
                         "{comment.content}"
                      </p>
                      <p className="text-[9px] text-gray-300 font-medium">
                        Authored on {new Date(comment.createdAt).toLocaleString()}
                      </p>
                   </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                   {comment.isFlagged ? (
                     <button 
                       onClick={() => handleDismissFlag(comment._id)}
                       className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-50 text-green-600 text-[10px] font-bold uppercase tracking-widest border border-green-100 hover:bg-green-100 transition-all"
                     >
                       <HiOutlineCheckCircle className="w-4 h-4" />
                       Valid Narrative
                     </button>
                   ) : (
                     <button 
                       onClick={() => handleFlagComment(comment._id)}
                       className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-50 text-orange-600 text-[10px] font-bold uppercase tracking-widest border border-orange-100 hover:bg-orange-100 transition-all"
                     >
                       <HiOutlineFlag className="w-4 h-4" />
                       Flag Review
                     </button>
                   )}
                   <button 
                     onClick={() => handleDelete(comment._id)}
                     className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-50 text-red-600 text-[10px] font-bold uppercase tracking-widest border border-red-100 hover:bg-red-100 transition-all"
                   >
                     <HiOutlineTrash className="w-4 h-4" />
                     Neutralize
                   </button>
                </div>
             </div>
          </div>
        )) : (
          <div className="py-20 text-center card-editorial">
             <HiOutlineChatBubbleBottomCenterText className="w-12 h-12 text-gray-200 mx-auto mb-4" />
             <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">The community is at peace. No narratives require review.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminComments;
