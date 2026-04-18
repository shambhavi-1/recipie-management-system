import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import RecipeCard from '../components/RecipeCard';
import {
  HiOutlineUserPlus, HiOutlineUserMinus, HiOutlineGlobeAlt,
  HiOutlineCamera, HiArrowLeft, HiOutlineUsers, HiOutlineBookOpen,
  HiOutlineStar
} from 'react-icons/hi2';

const PublicProfile = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

  const [profile, setProfile]     = useState(null);
  const [recipes, setRecipes]     = useState([]);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [isFollowing, setIsFollowing]   = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('recipes');

  // ── Fetch profile + recipes ──────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [profileRes, recipesRes] = await Promise.all([
          api.get(`/users/u/${username}`),
          api.get(`/users/u/${username}/recipes`),
        ]);
        const p = profileRes.data?.data?.user;
        setProfile(p);
        setRecipes(Array.isArray(recipesRes.data?.data) ? recipesRes.data.data : []);

        // Fetch followers & following lists
        if (p?._id) {
          const [flwrsRes, flwngRes] = await Promise.all([
            api.get(`/social/followers/${p._id}`),
            api.get(`/social/following/${p._id}`),
          ]);
          setFollowers(flwrsRes.data?.data || []);
          setFollowing(flwngRes.data?.data || []);

          // Check if current user follows this profile
          if (currentUser && currentUser._id !== p._id) {
            try {
              const checkRes = await api.get(`/social/check/${p._id}`);
              setIsFollowing(checkRes.data?.data?.isFollowing ?? false);
            } catch { /* ignore */ }
          }
        }
      } catch {
        toast.error('Could not load profile');
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [username, currentUser]);

  // ── Follow / Unfollow ────────────────────────────────────────────────────
  const handleFollow = async () => {
    if (!currentUser) { navigate('/auth?mode=login'); return; }
    if (followLoading) return;
    setFollowLoading(true);
    try {
      if (isFollowing) {
        await api.delete(`/social/follow/${profile._id}`);
        setIsFollowing(false);
        setProfile(p => ({ ...p, followerCount: Math.max(0, (p.followerCount || 0) - 1) }));
        setFollowers(f => f.filter(u => u._id !== currentUser._id));
        toast.success(`Unfollowed ${profile.displayName}`);
      } else {
        await api.post(`/social/follow/${profile._id}`);
        setIsFollowing(true);
        setProfile(p => ({ ...p, followerCount: (p.followerCount || 0) + 1 }));
        toast.success(`Following ${profile.displayName}!`);
      }
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Action failed');
    } finally {
      setFollowLoading(false);
    }
  };

  // ── Loading skeleton ─────────────────────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen bg-[#FDFBF7] pt-10">
      <div className="max-w-5xl mx-auto px-6">
        <div className="h-64 bg-gray-100 rounded-[2.5rem] animate-pulse mb-8" />
        <div className="grid grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="aspect-[4/5] rounded-[2rem] bg-gray-100 animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );

  if (!profile) return null;

  const isOwn = currentUser?._id === profile._id || currentUser?.username === username;

  const tabs = [
    { key: 'recipes',   label: 'Recipes',   count: recipes.length,      icon: HiOutlineBookOpen },
    { key: 'followers', label: 'Followers',  count: profile.followerCount || 0, icon: HiOutlineUsers },
    { key: 'following', label: 'Following',  count: profile.followingCount || 0, icon: HiOutlineStar },
  ];

  return (
    <div className="min-h-screen bg-[#FDFBF7] pb-20">
      {/* ── Hero Banner ── */}
      <div className="relative bg-brand-charcoal overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-brand-saffron/10 blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-brand-forest/20 blur-3xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 pt-8 pb-14">
          {/* Back button */}
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-white/40 hover:text-white text-[10px] font-bold uppercase tracking-[0.3em] mb-10 transition-colors"
          >
            <HiArrowLeft className="w-4 h-4" /> Back
          </button>

          <div className="flex flex-col md:flex-row items-center md:items-end gap-8">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <img
                src={profile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.displayName)}&background=e8623a&color=fff&size=200`}
                alt={profile.displayName}
                className="w-28 h-28 md:w-36 md:h-36 rounded-3xl object-cover ring-4 ring-brand-saffron shadow-2xl"
              />
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <p className="text-brand-saffron text-[10px] font-bold uppercase tracking-[0.4em] mb-2">
                @{profile.username}
              </p>
              <h1 className="text-4xl md:text-5xl font-serif text-white font-bold tracking-tight mb-3">
                {profile.displayName}
              </h1>
              {profile.bio && (
                <p className="text-white/60 font-serif italic text-base max-w-lg mb-4 leading-relaxed">
                  {profile.bio}
                </p>
              )}
              {profile.socialLinks?.website && (
                <a
                  href={profile.socialLinks.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-white/40 hover:text-brand-saffron text-xs font-bold uppercase tracking-widest transition-colors mb-4"
                >
                  <HiOutlineGlobeAlt className="w-4 h-4" /> Website
                </a>
              )}
            </div>

            {/* Follow / Edit button */}
            {!isOwn && currentUser && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleFollow}
                disabled={followLoading}
                className={`flex-shrink-0 flex items-center gap-3 px-8 py-4 rounded-full font-bold text-[10px] uppercase tracking-[0.3em] transition-all shadow-xl ${
                  isFollowing
                    ? 'bg-white/10 text-white border-2 border-white/20 hover:bg-red-500/20 hover:border-red-400 hover:text-red-300'
                    : 'bg-brand-saffron text-white hover:bg-brand-saffron/90 shadow-brand-saffron/30'
                } disabled:opacity-50`}
              >
                {isFollowing
                  ? <><HiOutlineUserMinus className="w-4 h-4" /> Following</>
                  : <><HiOutlineUserPlus  className="w-4 h-4" /> Follow</>
                }
              </motion.button>
            )}
            {!isOwn && !currentUser && (
              <Link
                to="/auth?mode=login"
                className="flex-shrink-0 flex items-center gap-3 px-8 py-4 rounded-full font-bold text-[10px] uppercase tracking-[0.3em] bg-brand-saffron text-white hover:bg-brand-saffron/90 shadow-xl shadow-brand-saffron/30 transition-all"
              >
                <HiOutlineUserPlus className="w-4 h-4" /> Follow
              </Link>
            )}
            {isOwn && (
              <Link
                to="/profile"
                className="flex-shrink-0 flex items-center gap-3 px-8 py-4 rounded-full font-bold text-[10px] uppercase tracking-[0.3em] bg-white/10 text-white border-2 border-white/20 hover:bg-white/20 transition-all"
              >
                <HiOutlineCamera className="w-4 h-4" /> Edit Profile
              </Link>
            )}
          </div>

          {/* Stats row */}
          <div className="flex gap-10 mt-10 justify-center md:justify-start">
            {[
              { label: 'Recipes',   value: profile.recipeCount || recipes.length },
              { label: 'Followers', value: profile.followerCount || 0 },
              { label: 'Following', value: profile.followingCount || 0 },
            ].map(({ label, value }) => (
              <div key={label} className="text-center md:text-left">
                <p className="text-2xl font-serif font-bold text-white">{value}</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/30 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="max-w-5xl mx-auto px-6">
        <div className="flex gap-1 border-b border-gray-100 mt-8 mb-10">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] border-b-2 transition-all ${
                activeTab === tab.key
                  ? 'border-brand-saffron text-brand-saffron'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              <span className={`px-2 py-0.5 rounded-full text-[9px] ${
                activeTab === tab.key ? 'bg-brand-saffron/10 text-brand-saffron' : 'bg-gray-100 text-gray-400'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* ── Tab Content ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
          >
            {/* Recipes tab */}
            {activeTab === 'recipes' && (
              recipes.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {recipes.map(recipe => (
                    <RecipeCard key={recipe._id} recipe={recipe} />
                  ))}
                </div>
              ) : (
                <div className="py-24 text-center">
                  <div className="text-6xl mb-6">📝</div>
                  <h3 className="text-xl font-serif font-bold text-gray-700 mb-2">No recipes yet</h3>
                  <p className="text-gray-400">This chef hasn't published any recipes yet.</p>
                </div>
              )
            )}

            {/* Followers tab */}
            {activeTab === 'followers' && (
              <UserList users={followers} emptyMsg="No followers yet" />
            )}

            {/* Following tab */}
            {activeTab === 'following' && (
              <UserList users={following} emptyMsg="Not following anyone yet" />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// ── Small reusable user list ─────────────────────────────────────────────────
const UserList = ({ users, emptyMsg }) => {
  if (!users.length) return (
    <div className="py-24 text-center">
      <div className="text-6xl mb-6">👥</div>
      <p className="text-gray-400 font-serif italic">{emptyMsg}</p>
    </div>
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {users.map(u => (
        <Link
          key={u._id}
          to={`/users/${u.username}`}
          className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-100 hover:border-brand-saffron/30 hover:shadow-md transition-all group"
        >
          <img
            src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.displayName)}&background=e8623a&color=fff`}
            alt={u.displayName}
            className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
          />
          <div className="min-w-0">
            <p className="font-bold text-sm text-gray-800 truncate group-hover:text-brand-saffron transition-colors">
              {u.displayName}
            </p>
            <p className="text-xs text-gray-400">@{u.username}</p>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default PublicProfile;
