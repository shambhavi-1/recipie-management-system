import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import { resolveImageUrl } from '../utils/imageUrl';
import {
  HiArrowLeft, HiHeart, HiOutlineHeart, HiStar,
  HiOutlineClock, HiOutlineUsers, HiCheckCircle, HiOutlineCheckCircle,
  HiEllipsisVertical, HiPencilSquare, HiPlay,
} from 'react-icons/hi2';

const RecipeDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('ingredients');
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [checkedSteps, setCheckedSteps] = useState({});
  const [servings, setServings] = useState(2);
  const [expandedStep, setExpandedStep] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [submittingRating, setSubmittingRating] = useState(false);
  const [cookingMode, setCookingMode] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const instructionsRef = useRef(null);
  const [showFullDescription, setShowFullDescription] = useState(false);

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        // First fetch recipe
        const recipeRes = await api.get(`/recipes/${slug}`);
        if (recipeRes.data.success) {
          const r = recipeRes.data.data.recipe;
          setRecipe(r);
          setServings(r.servings || 2);

          // Then fetch comments using recipe ID
          try {
            const commentsRes = await api.get(`/comments/${r._id}`);
            if (commentsRes.data?.success) {
              setRecipe(prev => ({ ...prev, comments: commentsRes.data.data.comments || [] }));
            }
          } catch { /* comments optional */ }
        }
      } catch {
        setError('Recipe not found or unavailable.');
      } finally {
        setLoading(false);
      }
    };
    fetchRecipe();
  }, [slug]);

  const handleSave = async () => {
    if (!user) { navigate('/login'); return; }
    if (saving) return;
    setSaving(true);
    try {
      const res = await api.post(`/user/bookmarks/${recipe._id}`);
      setIsSaved(res.data.data.bookmarked);
      toast.success(res.data.message);
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const handleRate = async (value) => {
    if (!user) { navigate('/login'); return; }
    setSubmittingRating(true);
    try {
      await api.post(`/ratings`, { recipe: recipe._id, score: value });
      setRating(value);
      toast.success('Rating submitted!');
    } catch { toast.error('Could not submit rating'); }
    finally { setSubmittingRating(false); }
  };

  const toggleIngredient = (i) =>
    setCheckedIngredients((prev) => ({ ...prev, [i]: !prev[i] }));

  const toggleStep = (i) =>
    setCheckedSteps((prev) => ({ ...prev, [i]: !prev[i] }));

  const instructions = Array.isArray(recipe?.instructions)
    ? recipe.instructions
    : typeof recipe?.instructions === 'string'
    ? recipe.instructions.split('\n').filter(Boolean)
    : [];

  const startCooking = () => {
    setCookingMode(true);
    setActiveTab('directions');
    setCurrentStep(0);
    setTimeout(() => {
      instructionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const nextStep = () => {
    if (recipe?.instructions && currentStep < recipe.instructions.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const exitCooking = () => {
    setCookingMode(false);
    setCurrentStep(0);
  };

  if (loading) return (
    <div className="h-screen bg-background flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
    </div>
  );

  if (error || !recipe) return (
    <div className="h-screen flex flex-col justify-center items-center bg-background px-6">
      <div className="text-6xl mb-4">🍽️</div>
      <h2 className="text-2xl font-serif mb-2 text-textBase text-center">Recipe Not Found</h2>
      <p className="text-textMuted mb-6 text-center">{error}</p>
      <button onClick={() => navigate(-1)} className="btn-primary">Go Back</button>
    </div>
  );

  return (
    <div className="bg-background min-h-screen md:max-w-5xl md:mx-auto relative">

      {/* ── Hero Image ── */}
      <div className="relative w-full h-[45vh] min-h-[320px]">
        <img
          src={resolveImageUrl(recipe.images?.[0]?.url) || 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1000&q=80'}
          alt={recipe.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent" />

        {/* Nav buttons */}
        <div className="absolute top-0 left-0 w-full z-20 flex justify-between items-center p-4 pt-10">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20"
          >
            <HiArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className={`w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center border shadow-sm transition-all active:scale-90 ${isSaved ? 'bg-white text-red-500 border-white' : 'bg-white/20 text-white border-white/20'}`}
            >
              {isSaved ? <HiHeart className="w-5 h-5" /> : <HiOutlineHeart className="w-5 h-5" />}
            </button>
            {(user?._id === recipe.author?._id || user?.role === 'admin') && (
              <button
                onClick={() => navigate(`/create?edit=${recipe._id}`)}
                className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20"
              >
                <HiPencilSquare className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Watch Video Floating Button */}
        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="pointer-events-auto flex items-center gap-2 px-4 py-2 bg-black/40 backdrop-blur-md border border-white/30 text-white rounded-full shadow-[0_4px_24px_rgba(0,0,0,0.3)] hover:bg-black/50 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white">
              <HiPlay className="w-4 h-4 ml-0.5" />
            </div>
            <span className="font-semibold text-sm pr-2 text-white/90 tracking-wide">Watch Video</span>
          </motion.button>
        </div>
      </div>

      {/* ── Content Body ── */}
      <div className="px-5 pt-4 pb-32">
        {/* Title & Author */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <h1 className="text-2xl md:text-3xl font-serif text-textBase leading-snug font-bold mb-1">
            {recipe.title}
          </h1>
          <p className="text-sm text-textMuted mb-4">
            By <span className="text-primary font-medium">{recipe.author?.displayName || 'Community'}</span>
          </p>

          {/* Quick Stats */}
          <div className="flex gap-4 mb-5 text-sm">
            <div className="flex items-center gap-1.5 bg-white px-3 py-2 rounded-2xl border border-borderLight shadow-sm">
              <HiStar className="w-4 h-4 text-yellow-400" />
              <span className="font-semibold text-textBase">{recipe.avgRating?.toFixed(1) || '4.5'}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white px-3 py-2 rounded-2xl border border-borderLight shadow-sm">
              <HiOutlineClock className="w-4 h-4 text-textMuted" />
              <span className="text-textMuted">{(recipe.prepTime || 0) + (recipe.cookTime || 0)} mins</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white px-3 py-2 rounded-2xl border border-borderLight shadow-sm">
              <span className="text-textMuted text-xs">{recipe.difficulty || 'Medium'}</span>
            </div>
          </div>

          {/* Description */}
          <div className="mb-6">
            <p className={`text-textMuted text-sm leading-relaxed ${showFullDescription ? '' : 'line-clamp-3'}`}>
              {recipe.description}
            </p>
            {recipe.description && recipe.description.length > 150 && (
              <button
                onClick={() => setShowFullDescription(!showFullDescription)}
                className="text-primary text-sm font-semibold mt-2 hover:underline"
              >
                {showFullDescription ? 'Show less' : 'Read more'}
              </button>
            )}
          </div>

          {/* Servings */}
          <div className="flex items-center gap-6 mb-6 p-4 bg-white rounded-2xl border border-borderLight shadow-sm">
            <div>
              <p className="text-xs text-textDim font-medium mb-0.5">Servings</p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  className="w-7 h-7 rounded-full border border-borderEm flex items-center justify-center text-textMuted font-bold hover:border-primary hover:text-primary transition-colors"
                >
                  −
                </button>
                <span className="font-bold text-textBase text-lg">{servings}</span>
                <button
                  onClick={() => setServings((s) => s + 1)}
                  className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center font-bold hover:bg-primary/90 transition-colors"
                >
                  +
                </button>
              </div>
            </div>
            <div className="border-l border-borderLight pl-6">
              <p className="text-xs text-textDim font-medium mb-0.5">Prep Time</p>
              <p className="font-semibold text-textBase">{recipe.prepTime || 5} mins</p>
            </div>
            <div className="border-l border-borderLight pl-6">
              <p className="text-xs text-textDim font-medium mb-0.5">Cook Time</p>
              <p className="font-semibold text-textBase">{recipe.cookTime || 25} mins</p>
            </div>
          </div>
        </motion.div>

        {/* ── Tab Switcher (mobile) ── */}
        <div className="md:hidden flex bg-surfaceHover p-1 rounded-2xl mb-5">
          <button
            onClick={() => setActiveTab('ingredients')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'ingredients' ? 'bg-primary text-white shadow-sm' : 'text-textMuted'}`}
          >
            Ingredients
          </button>
          <button
            onClick={() => setActiveTab('directions')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'directions' ? 'bg-primary text-white shadow-sm' : 'text-textMuted'}`}
          >
            Direction
          </button>
        </div>

        {/* ── Ingredients + Directions ── */}
        <div className="flex flex-col md:flex-row gap-8">

          {/* Ingredients */}
          <div className={`w-full md:w-1/2 ${activeTab === 'ingredients' ? 'block' : 'hidden md:block'}`}>
            <h2 className="hidden md:block font-serif text-xl text-textBase mb-4 font-bold">Ingredients</h2>
            <div className="space-y-2">
              {(recipe.ingredients || []).map((ing, i) => (
                <motion.button
                  key={i}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toggleIngredient(i)}
                  className={`w-full flex justify-between items-center p-3.5 rounded-2xl border transition-all text-left ${
                    checkedIngredients[i]
                      ? 'bg-primary/10 border-primary/20'
                      : 'bg-white border-borderLight shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${checkedIngredients[i] ? 'border-primary bg-primary' : 'border-borderEm'}`}>
                      {checkedIngredients[i] && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                    <span className={`text-sm font-medium ${checkedIngredients[i] ? 'line-through text-textDim' : 'text-textBase'}`}>
                      {ing.name || ing.item}
                    </span>
                  </div>
                  <span className="text-xs text-textDim font-semibold bg-surfaceHover px-2.5 py-1 rounded-lg">
                    {ing.quantity || ing.amount} {ing.unit}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Directions */}
          <div ref={instructionsRef} className={`w-full md:w-1/2 ${activeTab === 'directions' ? 'block' : 'hidden md:block'}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="hidden md:block font-serif text-xl text-textBase font-bold">Directions</h2>
              {cookingMode && (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-primary">Step {currentStep + 1} of {instructions.length}</span>
                  <button onClick={exitCooking} className="text-sm text-red-500 hover:text-red-600">Exit</button>
                </div>
              )}
            </div>
            {cookingMode && (
              <div className="mb-4 p-4 bg-green-50 rounded-xl border border-green-200">
                <p className="text-sm text-green-700 font-medium mb-2">Cooking Mode Active 🍳</p>
                <p className="text-xs text-green-600">Follow along step by step. Click Next when you're ready.</p>
              </div>
            )}
            <div className="space-y-3">
              {instructions.map((step, i) => (
                <motion.div
                  key={i}
                  layout
                  className={`rounded-2xl border overflow-hidden transition-all ${checkedSteps[i] ? 'bg-green-50 border-green-100' : 'bg-white border-borderLight shadow-sm'}`}
                >
                  <div
                    onClick={() => setExpandedStep(expandedStep === i ? null : i)}
                    className="w-full flex items-center gap-3 p-3.5 text-left cursor-pointer"
                    role="button"
                    tabIndex={0}
                  >
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleStep(i); }}
                      className="flex-shrink-0"
                    >
                      {checkedSteps[i]
                        ? <HiCheckCircle className="w-6 h-6 text-green-500" />
                        : <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs">{i + 1}</div>
                      }
                    </button>
                    <p 
                      className={`flex-1 text-sm font-medium line-clamp-1 ${checkedSteps[i] ? 'line-through text-textDim' : 'text-textBase'}`}
                      dangerouslySetInnerHTML={{ 
                        __html: typeof step === 'string' ? step : step.text || step.description 
                      }}
                    />
                  </div>
                  <AnimatePresence>
                    {expandedStep === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-4 pb-4"
                      >
                        <p 
                          className="text-sm text-textMuted leading-relaxed"
                          dangerouslySetInnerHTML={{ 
                            __html: typeof step === 'string' ? step : step.text || step.description 
                          }}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
            {/* Cooking Mode Controls */}
            {cookingMode && (
              <div className="mt-6 flex items-center justify-between">
                <button
                  onClick={prevStep}
                  disabled={currentStep === 0}
                  className="px-4 py-2 rounded-lg border border-borderLight text-textBase hover:bg-surfaceHover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  ← Previous
                </button>
                <div className="flex gap-1">
                  {instructions.map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full ${i === currentStep ? 'bg-primary' : 'bg-borderLight'}`}
                    />
                  ))}
                </div>
                <button
                  onClick={nextStep}
                  disabled={currentStep === instructions.length - 1}
                  className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Rate This Recipe ── */}
        <div className="mt-8 p-5 bg-white rounded-2xl border border-borderLight shadow-sm">
          <h3 className="font-serif text-base text-textBase font-bold mb-3">Rate This Recipe</h3>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                disabled={submittingRating}
                onMouseEnter={() => setHoverRating(s)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => handleRate(s)}
                className="transition-transform hover:scale-110 active:scale-95"
              >
                <HiStar
                  className={`w-8 h-8 transition-colors ${
                    s <= (hoverRating || rating) ? 'text-yellow-400' : 'text-borderEm'
                  }`}
                />
              </button>
            ))}
          </div>
          {rating > 0 && (
            <p className="text-xs text-green-600 font-medium mt-2">Thanks for rating! You gave {rating} stars ⭐</p>
          )}
        </div>
      </div>

        {/* ── Comments Section ── */}
        <div className="mt-8 p-5 bg-white rounded-2xl border border-borderLight shadow-sm">
          <h3 className="font-serif text-base text-textBase font-bold mb-4">
            Comments ({recipe.comments?.length || 0})
          </h3>

          {/* Comment List */}
          <div className="space-y-4 mb-6">
            {(recipe.comments || []).map((comment, idx) => (
              <div key={idx} className="flex gap-3 p-3 bg-surfaceHover rounded-xl">
                <img
                  src={comment.author?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(comment.author?.displayName || 'U')}&background=ea9121&color=fff`}
                  alt={comment.author?.displayName}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <p className="font-semibold text-sm text-textBase">{comment.author?.displayName}</p>
                    <span className="text-xs text-textDim">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-textMuted mt-1">{comment.content}</p>
                </div>
              </div>
            ))}
            {(!recipe.comments || recipe.comments.length === 0) && (
              <p className="text-sm text-textDim text-center py-4">No comments yet. Be the first to share your thoughts!</p>
            )}
          </div>

          {/* Add Comment Form */}
          {user && (
            <form onSubmit={async (e) => {
              e.preventDefault();
              const content = e.target.comment.value;
              if (!content.trim()) return;
              try {
                await api.post(`/comments/${recipe._id}`, { content });
                toast.success('Comment added!');
                e.target.comment.value = '';
                // Refresh comments
                const res = await api.get(`/comments/${recipe._id}`);
                if (res.data.success) {
                  setRecipe(prev => ({ ...prev, comments: res.data.data.comments }));
                }
              } catch {
                toast.error('Failed to add comment');
              }
            }} className="flex gap-3">
              <img
                src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.displayName || 'U')}&background=ea9121&color=fff`}
                alt={user?.displayName}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div className="flex-1">
                <textarea
                  name="comment"
                  placeholder="Share your experience with this recipe..."
                  className="w-full p-3 bg-surfaceHover border border-borderLight rounded-xl text-sm resize-none focus:outline-none focus:border-primary"
                  rows="3"
                />
                <button type="submit" className="mt-2 btn-primary text-sm py-2 px-4">
                  Post Comment
                </button>
              </div>
            </form>
          )}
          {!user && (
            <p className="text-sm text-textDim text-center">
              <button onClick={() => navigate('/login')} className="text-primary font-semibold">Login</button> to add a comment
            </p>
          )}
        </div>

        {/* ── Sticky Bottom CTA ── */}
      <div className="fixed bottom-0 left-0 w-full md:max-w-5xl md:left-1/2 md:-translate-x-1/2 bg-white px-5 py-4 rounded-t-3xl shadow-[0_-8px_30px_rgba(0,0,0,0.08)] flex justify-between items-center z-40 border-t border-borderLight">
        <div>
          <p className="text-[10px] text-textDim font-medium mb-0.5">Rating</p>
          <div className="flex items-center gap-1.5">
            <HiStar className="text-yellow-400 w-5 h-5" />
            <span className="font-bold text-lg text-textBase">{recipe.avgRating?.toFixed(1) || '4.5'}</span>
            <span className="text-xs text-textDim">({Math.floor(Math.random() * 200) + 10} reviews)</span>
          </div>
        </div>
        <button onClick={startCooking} className="btn-primary px-8 py-3">
          {cookingMode ? 'Cooking Mode On 🍳' : 'Start Cooking 🍳'}
        </button>
      </div>
    </div>
  );
};

export default RecipeDetail;
