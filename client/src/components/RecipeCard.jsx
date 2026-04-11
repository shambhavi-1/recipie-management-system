import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiStar, HiOutlineClock, HiOutlineHeart, HiHeart } from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import { resolveImageUrl } from '../utils/imageUrl';

const RecipeCard = ({ recipe, size = 'md', initialBookmarked = false }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [saving, setSaving] = useState(false);

  const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);
  const calories = Math.round(totalTime * 12);
  const rating = recipe.avgRating ? recipe.avgRating.toFixed(1) : '4.5';
  const image = resolveImageUrl(recipe.images?.[0]?.url) ||
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80';

  const heightClass =
    size === 'sm' ? 'h-44' : size === 'lg' ? 'h-72 md:h-80' : 'h-56 md:h-64';

  const handleBookmark = async (e) => {
    e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    if (saving) return;
    setSaving(true);
    try {
      const res = await api.post(`/user/bookmarks/${recipe._id}`);
      setBookmarked(res.data.data.bookmarked);
      toast.success(res.data.message);
    } catch {
      toast.error('Failed to save recipe');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      onClick={() => navigate(`/recipe/${recipe.slug}`)}
      className={`group relative ${heightClass} rounded-3xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl border border-black/5 flex-shrink-0 w-full`}
    >
      {/* Image */}
      <img
        src={image}
        alt={recipe.title}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />

      {/* Top row: rating + bookmark */}
      <div className="absolute top-3 left-3 right-3 flex justify-between items-start z-20">
        <div className="bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full text-white text-[10px] font-semibold flex items-center gap-1">
          <HiStar className="text-yellow-400 w-3 h-3" />
          {rating}
        </div>
        <button
          onClick={handleBookmark}
          disabled={saving}
          className={`w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center shadow-sm transition-all active:scale-90 ${
            bookmarked
              ? 'bg-white text-red-500'
              : 'bg-black/40 text-white/80 hover:text-red-300'
          }`}
        >
          {bookmarked ? <HiHeart className="w-4 h-4" /> : <HiOutlineHeart className="w-4 h-4" />}
        </button>
      </div>

      {/* Bottom gradient + info */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent z-10 flex flex-col justify-end p-4">
        <h3 className="font-semibold text-white leading-tight mb-1.5 line-clamp-2 text-sm md:text-base">
          {recipe.title}
        </h3>
        <div className="flex gap-2 text-[10px] text-white/75 font-medium items-center">
          <HiOutlineClock className="w-3 h-3" />
          <span>{totalTime} mins</span>
          <span className="opacity-50">·</span>
          <span>{calories} cal</span>
        </div>
      </div>
    </motion.div>
  );
};

export default RecipeCard;
