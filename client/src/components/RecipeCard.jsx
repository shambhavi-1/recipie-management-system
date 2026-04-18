import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
  const calories = recipe.nutritionFacts?.calories || 0;
  const rating = typeof recipe.avgRating === 'number' ? recipe.avgRating.toFixed(1) : '0.0';
  const image = resolveImageUrl(recipe.image?.url || recipe.images?.[0]?.url) ||
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80';

  const handleBookmark = async (e) => {
    e.stopPropagation();
    if (!user) {
      toast.error('Sign in to treasure this recipe');
      navigate('/auth?mode=login');
      return;
    }

    setSaving(true);
    try {
      const res = await api.post(`/users/bookmarks/${recipe._id}`);
      if (res.data.success) {
        setBookmarked(prev => !prev);
        toast.success(bookmarked ? 'Removed from Saved' : 'Saved!', {
            icon: bookmarked ? '💨' : '✨',
            style: {
                borderRadius: '10px',
                background: '#333',
                color: '#fff',
                fontSize: '12px',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                letterSpacing: '0.1em'
            }
        });
      }
    } catch (err) {
      console.error(err);
      toast.error('Could not save to library');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -12 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => navigate(`/recipe/${recipe.slug}`)}
      className="group relative bg-white border border-brand-cream-dark rounded-[2.5rem] overflow-hidden transition-all duration-700 hover:shadow-giant hover:border-brand-saffron/40 cursor-pointer flex flex-col h-full"
    >
      {/* Editorial Image Container */}
      <div className="relative aspect-[4/5] overflow-hidden m-2 lg:m-4 rounded-[2rem]">
        <img
          src={image}
          alt={recipe.title}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
        />
        
        {/* Rating & Identity Overlay */}
        <div className="absolute top-4 left-4 flex gap-2">
            <div className="bg-white/90 backdrop-blur-md px-3 py-2 rounded-2xl shadow-sm flex items-center gap-1.5 border border-brand-charcoal/5">
                <HiStar className="text-brand-saffron w-3.5 h-3.5" />
                <span className="text-[11px] font-bold text-brand-charcoal">{rating}</span>
            </div>
        </div>

        {/* Bookmark Button (The Curator's Toggle) */}
        <button
          onClick={handleBookmark}
          disabled={saving}
          className={`absolute top-4 right-4 w-10 h-10 lg:w-12 lg:h-12 rounded-2xl backdrop-blur-xl flex items-center justify-center shadow-luxury transition-all duration-500 hover:scale-110 active:scale-95 z-20 ${
            bookmarked
              ? 'bg-brand-saffron text-white'
              : 'bg-white/80 text-brand-charcoal hover:text-brand-saffron'
          }`}
        >
          {bookmarked ? <HiHeart className="w-5 h-5 lg:w-6 lg:h-6" /> : <HiOutlineHeart className="w-5 h-5 lg:w-6 lg:h-6 shadow-sm" />}
        </button>

        {/* Difficulty Stripe */}
        <div className="absolute bottom-4 left-4 bg-brand-charcoal/80 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
            <span className="text-[9px] font-bold text-brand-cream uppercase tracking-[0.3em]">{recipe.difficulty || 'General'}</span>
        </div>
      </div>

      {/* Narrative Content */}
      <div className="p-5 lg:p-8 pt-4 flex flex-col flex-grow">
        <div className="flex items-center gap-3 mb-4">
          <span className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-[0.3em] ${
              ['Vegan', 'Healthy', 'Breakfast'].includes(recipe.category?.name)
                ? 'bg-brand-forest/10 text-brand-forest'
                : 'bg-brand-saffron/10 text-brand-saffron'
          }`}>
            {recipe.category?.name || 'Uncategorized'}
          </span>
          <div className="h-px flex-grow bg-brand-cream-dark" />
        </div>
        
        <h3 className="text-2xl font-serif font-bold italic text-brand-charcoal leading-[1.2] mb-4 group-hover:text-brand-saffron transition-colors line-clamp-2">
          {recipe.title}
        </h3>

        {/* Author row */}
        {recipe.author && (
          <Link
            to={`/users/${recipe.author.username}`}
            onClick={e => e.stopPropagation()}
            className="flex items-center gap-2 mb-4 group/author w-fit"
          >
            <img
              src={recipe.author.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(recipe.author.displayName)}&size=64&background=e8623a&color=fff`}
              alt={recipe.author.displayName}
              className="w-6 h-6 rounded-full object-cover border border-brand-cream-dark"
            />
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 group-hover/author:text-brand-saffron transition-colors">
              {recipe.author.displayName}
            </span>
          </Link>
        )}

        <div className="mt-auto flex items-center justify-between pt-6 border-t border-brand-cream-dark">
          <div className="flex items-center gap-2 text-gray-400">
            <HiOutlineClock className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest">{totalTime} MINS</span>
          </div>
          <div className="w-1.5 h-1.5 rounded-full bg-brand-cream-dark" />
          <div className="flex items-center gap-2 text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-widest">{calories} KCAL</span>
          </div>
        </div>
      </div>
      
      {/* Decorative Border (Magazine Style) */}
      <div className="absolute inset-0 border-4 border-transparent group-hover:border-brand-saffron/5 rounded-[2.5rem] transition-all duration-700 pointer-events-none" />
    </motion.div>
  );
};

export default RecipeCard;
