import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import { resolveImageUrl } from '../utils/imageUrl';
import {
  HiArrowLeft, HiHeart, HiOutlineHeart, HiStar,
  HiOutlineExclamationCircle, HiPaperAirplane,
  HiOutlineUserPlus, HiOutlineUserMinus
} from 'react-icons/hi2';

const RecipeDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [checkedSteps, setCheckedSteps] = useState({});
  const [servings, setServings] = useState(2);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const instructionsRef = useRef(null);

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const recipeRes = await api.get(`/recipes/${slug}`);
        if (recipeRes.data.success) {
          const r = recipeRes.data.data.recipe;
          setRecipe(r);
          setServings(r.servings || 2);

          // Check if bookmarked + fetch user's existing rating + follow state
          if (user) {
            try {
              const checkRes = await api.get(`/users/bookmarks/${r._id}/check`);
              setIsSaved(checkRes.data.data.isBookmarked);
            } catch { /* optional */ }
            try {
              const myRatingRes = await api.get(`/ratings/${r._id}/mine`);
              if (myRatingRes.data?.data?.rating) {
                setRating(myRatingRes.data.data.rating.value);
              }
            } catch { /* optional */ }
            // Check follow state (skip if viewing own recipe)
            if (r.author?._id && r.author._id !== user._id) {
              try {
                const followRes = await api.get(`/social/check/${r.author._id}`);
                setIsFollowing(followRes.data?.data?.isFollowing ?? false);
              } catch { /* optional */ }
            }
          }

          // Fetch comments — paginated response returns data in data.data (array)
          try {
            const commentsRes = await api.get(`/comments/${r._id}`);
            if (commentsRes.data?.success) {
              const commentsData = commentsRes.data.data?.comments || commentsRes.data.data || [];
              setRecipe(prev => ({ ...prev, comments: Array.isArray(commentsData) ? commentsData : [] }));
            }
          } catch { /* comments optional */ }
        }
      } catch {
        setError('The manuscript you seek is currently unavailable in our archives.');
      } finally {
        setLoading(false);
      }
    };
    fetchRecipe();
  }, [slug, user]);

  const handleSave = async () => {
    if (!user) {
      toast.error('Sign in to treasure this composition');
      navigate('/auth?mode=login');
      return;
    }
    if (saving) return;
    setSaving(true);
    try {
      const res = await api.post(`/users/bookmarks/${recipe._id}`);
      if (res.data.success) {
        setIsSaved(!isSaved);
        toast.success(isSaved ? 'Removed from Treasures' : 'Added to Treasures');
      }
    } catch { toast.error('Transcription error'); }
    finally { setSaving(false); }
  };

  const handleRate = async (value) => {
    if (!user) { navigate('/auth?mode=login'); return; }
    if (!recipe?._id) { toast.error('Recipe not loaded yet'); return; }
    try {
      await api.post(`/ratings/${recipe._id}`, { value });
      setRating(value);
      // Refresh recipe to update avgRating display
      try {
        const recipeRes = await api.get(`/recipes/${slug}`);
        if (recipeRes.data.success) {
          setRecipe(prev => ({ ...prev, avgRating: recipeRes.data.data.recipe.avgRating, ratingCount: recipeRes.data.data.recipe.ratingCount }));
        }
      } catch { /* optional */ }
      toast.success('Appreciation recorded');
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'Reflection failed';
      toast.error(msg);
    }
  };

  const handleSubmitComment = async () => {
    if (!user) { navigate('/auth?mode=login'); return; }
    if (!commentText.trim()) { toast.error('Please write something before sharing'); return; }
    setSubmittingComment(true);
    try {
      const res = await api.post(`/comments/${recipe._id}`, { content: commentText.trim() });
      if (res.data.success) {
        const newComment = res.data.data.comment;
        setRecipe(prev => ({ ...prev, comments: [newComment, ...(prev.comments || [])] }));
        setCommentText('');
        toast.success('Perspective shared');
      }
    } catch (err) {
      const msg = err.response?.data?.error?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to share perspective';
      toast.error(msg);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleReportComment = async (commentId) => {
    if (!user) { navigate('/auth?mode=login'); return; }
    try {
      await api.patch(`/comments/${commentId}/flag`);
      toast.success('Narrative reported for review');
    } catch {
      toast.error('Reporting failed');
    }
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

  if (loading) return (
    <div className="h-screen bg-brand-cream flex items-center justify-center">
      <div className="w-16 h-16 border-4 border-brand-saffron border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error || !recipe) return (
    <div className="h-screen flex flex-col justify-center items-center bg-brand-cream px-6">
      <div className="text-8xl mb-12 opacity-20 grayscale">🏺</div>
      <h2 className="text-4xl font-serif font-bold mb-4 text-brand-charcoal text-center">Archive Error</h2>
      <p className="text-brand-charcoal/40 mb-12 text-center max-w-md font-serif italic text-lg">{error}</p>
      <button onClick={() => navigate(-1)} className="px-10 py-5 bg-brand-charcoal text-white rounded-full font-bold uppercase tracking-widest shadow-giant hover:bg-brand-saffron transition-all">
        Return to Journal
      </button>
    </div>
  );

  return (
    <div className="bg-brand-cream min-h-screen pb-40">
      {/* ── Sticky Navigation ── */}
      <nav className="sticky top-0 z-[100] bg-white/70 backdrop-blur-2xl border-b border-brand-cream-dark px-4 lg:px-20 py-4 lg:py-6 flex justify-between items-center">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.3em] text-brand-charcoal/40 hover:text-brand-saffron transition-all group"
        >
          <HiArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Journal Retour
        </button>
        <div className="flex gap-6">
          <button
            onClick={handleSave}
            disabled={saving}
            className={`flex items-center gap-3 px-8 py-3 rounded-full border-2 text-[10px] font-bold uppercase tracking-[0.3em] transition-all ${isSaved
                ? 'bg-brand-saffron text-white border-brand-saffron'
                : 'bg-transparent text-brand-charcoal border-brand-cream-dark hover:border-brand-saffron hover:text-brand-saffron'
              }`}
          >
            {isSaved ? <HiHeart className="w-4 h-4" /> : <HiOutlineHeart className="w-4 h-4" />}
            {isSaved ? 'Treasured' : 'Treasure'}
          </button>

          {(user?._id === recipe.author?._id || user?.role === 'admin') && (
            <button
              onClick={() => navigate(`/edit/${recipe._id}`)}
              className="px-8 py-3 rounded-full border-2 border-brand-charcoal text-[10px] font-bold uppercase tracking-[0.3em] text-brand-charcoal hover:bg-brand-charcoal hover:text-white transition-all shadow-lg"
            >
              Modify Manuscript
            </button>
          )}
        </div>
      </nav>

      {/* ── Editorial Layout ── */}
      <div className="max-w-[1440px] mx-auto px-4 lg:px-20 py-10 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-24 items-start">

          {/* Hero Media Column */}
          <div className="lg:col-span-12 relative overflow-hidden rounded-[2rem] lg:rounded-[3rem] shadow-giant mb-8 lg:mb-12">
            <div className="aspect-[3/2] lg:aspect-[21/9] w-full">
              <img
                src={resolveImageUrl(recipe.images?.[0]?.url) || 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=2000'}
                alt={recipe.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-charcoal via-brand-charcoal/40 to-transparent p-6 lg:p-20">
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-brand-saffron text-xs font-bold uppercase tracking-[0.5em] mb-4 block"
              >
                Composition Vol. {recipe._id.slice(-4).toUpperCase()}
              </motion.span>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-3xl lg:text-8xl font-serif text-white font-bold italic tracking-tighter leading-none"
              >
                {recipe.title}
              </motion.h1>
            </div>
          </div>

          {/* Metadata Sidebar (The Details) */}
          <div className="lg:col-span-4 lg:sticky lg:top-40 space-y-12">
            <div className="bg-brand-charcoal rounded-[2.5rem] p-12 text-white shadow-perfume">
              <div className="flex items-start gap-4 mb-10 pb-10 border-b border-white/10">
                <Link to={`/users/${recipe.author?.username}`} className="flex-shrink-0">
                  <img src={recipe.author?.avatar || `https://ui-avatars.com/api/?name=${recipe.author?.displayName}`} className="w-14 h-14 rounded-2xl ring-2 ring-brand-saffron hover:ring-brand-saffron/60 transition-all" />
                </Link>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest leading-none mb-1">Curated By</p>
                  <Link
                    to={`/users/${recipe.author?.username}`}
                    className="text-lg font-serif italic text-white leading-none hover:text-brand-saffron transition-colors block truncate"
                  >
                    {recipe.author?.displayName}
                  </Link>
                  {/* Follow button — only show if not the author themselves */}
                  {user && user._id !== recipe.author?._id && (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={async () => {
                        if (followLoading) return;
                        setFollowLoading(true);
                        try {
                          if (isFollowing) {
                            await api.delete(`/social/follow/${recipe.author._id}`);
                            setIsFollowing(false);
                            toast.success('Unfollowed');
                          } else {
                            await api.post(`/social/follow/${recipe.author._id}`);
                            setIsFollowing(true);
                            toast.success(`Following ${recipe.author.displayName}!`);
                          }
                        } catch (err) {
                          toast.error(err.response?.data?.error?.message || 'Failed');
                        } finally { setFollowLoading(false); }
                      }}
                      disabled={followLoading}
                      className={`mt-3 flex items-center gap-2 px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-[0.2em] transition-all ${
                        isFollowing
                          ? 'bg-white/10 text-white/70 hover:bg-red-500/20 hover:text-red-300'
                          : 'bg-brand-saffron text-white hover:bg-brand-saffron/80'
                      } disabled:opacity-50`}
                    >
                      {isFollowing
                        ? <><HiOutlineUserMinus className="w-3 h-3" /> Following</>
                        : <><HiOutlineUserPlus  className="w-3 h-3" /> Follow</>
                      }
                    </motion.button>
                  )}
                  {!user && (
                    <Link
                      to="/auth?mode=login"
                      className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-[0.2em] bg-brand-saffron text-white hover:bg-brand-saffron/80 transition-all"
                    >
                      <HiOutlineUserPlus className="w-3 h-3" /> Follow
                    </Link>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-y-12 mb-12">
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-[0.2em] mb-3 font-bold">Energy</p>
                  <p className="text-4xl font-serif text-brand-saffron leading-none">{recipe.nutritionFacts?.calories || 0}</p>
                  <p className="text-[10px] text-white/30 uppercase tracking-widest mt-2 font-bold">KCal / Sv</p>
                </div>
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-[0.2em] mb-3 font-bold">Complexity</p>
                  <p className="text-2xl font-serif italic leading-none">{recipe.difficulty || 'Artisan'}</p>
                </div>
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-[0.2em] mb-3 font-bold">Time</p>
                  <p className="text-2xl font-serif italic leading-none">{(recipe.prepTime || 0) + (recipe.cookTime || 0)} Mins</p>
                </div>
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-[0.2em] mb-3 font-bold">Yield / Servings</p>
                  <div className="flex items-center gap-3">
                    <button onClick={() => setServings(s => Math.max(1, s - 1))} className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center hover:bg-brand-saffron transition-all">-</button>
                    <span className="font-serif text-xl">{servings}</span>
                    <button onClick={() => setServings(s => s + 1)} className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center hover:bg-brand-saffron transition-all">+</button>
                  </div>
                </div>
              </div>

              <div className="pt-10 border-t border-white/10">
                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest text-white/50">
                  <span>Category</span>
                  <span className="text-brand-saffron">{recipe.category?.name || 'Varies'}</span>
                </div>
              </div>
            </div>

            {/* Interaction Callouts */}
            <div className="px-6 space-y-8">
              <div className="flex items-center gap-6">
                <div className="w-12 h-12 bg-brand-cream-dark rounded-full flex items-center justify-center">
                  <HiStar className="w-6 h-6 text-brand-saffron" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Archives Consensus</p>
                  <p className="text-lg font-serif font-bold italic text-brand-charcoal">{typeof recipe.avgRating === 'number' ? recipe.avgRating.toFixed(1) : '0.0'} / 5.0</p>
                </div>
              </div>
            </div>
          </div>

          {/* Content Column (The Manuscript) */}
          <div className="lg:col-span-8 space-y-24">
            {/* The Intro */}
            <article className="max-w-3xl">
              <span className="text-[10px] font-bold text-brand-saffron tracking-[0.5em] uppercase mb-6 block">The Narrative</span>
              <p className="text-xl lg:text-3xl font-serif text-brand-charcoal/80 italic leading-[1.6] mb-12 first-letter:text-6xl lg:first-letter:text-8xl first-letter:font-bold first-letter:text-brand-saffron first-letter:mr-6 first-letter:float-left first-letter:leading-[0.8] first-letter:mt-2">
                {recipe.description}
              </p>
            </article>

            {/* The Components */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-20">
              <div className="space-y-10">
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-12 h-12 rounded-2xl bg-brand-cream-dark/30 flex items-center justify-center font-serif italic text-2xl text-brand-saffron">01</div>
                  <h2 className="text-3xl font-serif font-bold text-brand-charcoal tracking-tight">Essential Reagents</h2>
                </div>
                <div className="space-y-4">
                  {(recipe.ingredients || []).map((ing, i) => (
                    <motion.div
                      whileHover={{ x: 5 }}
                      key={i}
                      className="flex justify-between items-end border-b border-brand-cream-dark pb-4 cursor-pointer group"
                      onClick={() => toggleIngredient(i)}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-3 h-3 rounded-full border-2 ${checkedIngredients[i] ? 'bg-brand-saffron border-brand-saffron' : 'border-brand-cream-dark'} transition-all`} />
                        <span className={`text-sm font-bold uppercase tracking-[0.2em] transition-all ${checkedIngredients[i] ? 'line-through text-gray-300' : 'text-brand-charcoal'}`}>
                          {ing.name || ing.item}
                        </span>
                      </div>
                      <span className="text-xs font-serif italic text-brand-saffron/60">
                        {ing.quantity || ing.amount} {ing.unit}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="space-y-10">
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-12 h-12 rounded-2xl bg-brand-cream-dark/30 flex items-center justify-center font-serif italic text-2xl text-brand-saffron">02</div>
                  <h2 className="text-3xl font-serif font-bold text-brand-charcoal tracking-tight">Ritual Process</h2>
                </div>
                <div className="space-y-10">
                  {instructions.map((step, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      className={`relative pl-16 group cursor-pointer ${checkedSteps[i] ? 'opacity-30' : ''}`}
                      onClick={() => toggleStep(i)}
                    >
                      <span className="absolute left-0 top-0 text-3xl font-serif font-bold text-gray-100 group-hover:text-brand-saffron/20 transition-colors">
                        {i + 1 < 10 ? `0${i + 1}` : i + 1}
                      </span>
                      <p
                        className={`text-base leading-relaxed text-brand-charcoal font-medium ${checkedSteps[i] ? 'line-through' : ''}`}
                        dangerouslySetInnerHTML={{
                          __html: typeof step === 'string' ? step : step.text || step.description
                        }}
                      />
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* Reflection Engagement */}
            <section className="pt-32 border-t border-brand-cream-dark">
              <div className="flex justify-between items-end mb-16">
                <div>
                  <span className="text-[10px] font-bold text-brand-saffron tracking-[0.5em] uppercase block mb-4">The Reflection</span>
                  <h3 className="text-3xl lg:text-5xl font-serif font-bold text-brand-charcoal tracking-tight">Reflections & Reviews</h3>
                </div>
                <div className="text-right">
                  <div className="flex justify-end gap-2 mb-4">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        onMouseEnter={() => setHoverRating(s)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => handleRate(s)}
                        className="transition-all hover:scale-125"
                      >
                        <HiStar className={`w-10 h-10 ${s <= (hoverRating || rating) ? 'text-brand-saffron' : 'text-brand-cream-dark'}`} />
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">{rating > 0 ? 'Your Rating' : 'Rate This Composition'}</p>
                </div>
              </div>

              {/* Comment Input Form */}
              <div className="mb-16">
                <p className="text-[10px] font-bold text-brand-saffron tracking-[0.5em] uppercase block mb-6">Share Your Perspective</p>
                {user ? (
                  <div className="flex gap-6 items-start">
                    <img
                      src={user.avatar || `https://ui-avatars.com/api/?name=${user.displayName}`}
                      className="w-14 h-14 rounded-2xl ring-2 ring-brand-cream-dark object-cover flex-shrink-0 mt-1"
                    />
                    <div className="flex-1">
                      <textarea
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Share your reflections on this composition..."
                        maxLength={1000}
                        rows={3}
                        className="w-full bg-white/60 border-2 border-brand-cream-dark rounded-2xl px-6 py-5 text-brand-charcoal font-serif italic placeholder:text-gray-300 focus:outline-none focus:border-brand-saffron/50 focus:ring-4 focus:ring-brand-saffron/10 transition-all resize-none"
                      />
                      <div className="flex justify-between items-center mt-3">
                        <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">
                          {commentText.length}/1000
                        </span>
                        <button
                          onClick={handleSubmitComment}
                          disabled={submittingComment || !commentText.trim()}
                          className="flex items-center gap-3 px-8 py-3 rounded-full bg-brand-charcoal text-white text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-brand-saffron disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg"
                        >
                          <HiPaperAirplane className="w-4 h-4" />
                          {submittingComment ? 'Submitting...' : 'Share'}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => navigate('/auth?mode=login')}
                    className="w-full py-8 border-2 border-dashed border-brand-cream-dark rounded-2xl text-gray-400 font-serif italic text-lg hover:border-brand-saffron hover:text-brand-saffron transition-all"
                  >
                    Sign in to share your perspective
                  </button>
                )}
              </div>

              {/* Comments Thread */}
              <div className="space-y-16">
                {(recipe.comments || []).length > 0 ? (
                  recipe.comments.map((comment, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      className="flex gap-10 group"
                    >
                      <img className="w-20 h-20 rounded-3xl object-cover grayscale group-hover:grayscale-0 transition-all duration-700 shadow-lg border-2 border-brand-cream-dark" src={comment.author?.avatar || `https://ui-avatars.com/api/?name=${comment.author?.displayName}`} />
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-6">
                          <p className="font-bold text-brand-charcoal uppercase tracking-[0.2em] text-xs">{comment.author?.displayName}</p>
                          <p className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">{new Date(comment.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                        </div>
                        <p className="text-brand-charcoal/70 leading-relaxed font-serif italic text-xl">"{comment.content}"</p>
                        
                        <div className="mt-6 flex justify-end">
                           <button 
                             onClick={() => handleReportComment(comment._id)}
                             className="text-[9px] font-bold uppercase tracking-widest text-gray-300 hover:text-brand-saffron flex items-center gap-1.5 transition-colors opacity-0 group-hover:opacity-100"
                           >
                             <HiOutlineExclamationCircle className="w-3.5 h-3.5" />
                             Report Perspective
                           </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-20 bg-brand-cream-dark/10 rounded-[3rem]">
                    <p className="font-serif italic text-gray-400 text-lg">No reflections currently recorded for this composition.</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

    </div>
  );
};

export default RecipeDetail;
