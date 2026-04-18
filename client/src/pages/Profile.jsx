import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import RecipeCard from '../components/RecipeCard';
import {
    HiOutlineCamera,
    HiOutlinePencilSquare,
    HiOutlineGlobeAlt,
    HiArrowLeft,
    HiOutlineIdentification,
    HiOutlineChatBubbleBottomCenterText,
    HiOutlineAtSymbol,
    HiOutlineCheckCircle,
    HiOutlineBookmark,
    HiOutlineUsers,
} from 'react-icons/hi2';

const Profile = () => {
    const { user, fetchUser } = useAuth();
    const navigate = useNavigate();
    const fileRef = useRef();

    const [editMode, setEditMode]           = useState(false);
    const [form, setForm]                   = useState({ displayName: '', bio: '', socialLinks: { website: '', instagram: '' } });
    const [savedRecipes, setSavedRecipes]   = useState([]);
    const [myRecipes, setMyRecipes]         = useState([]);
    const [followers, setFollowers]         = useState([]);
    const [following, setFollowing]         = useState([]);
    const [activeTab, setActiveTab]         = useState('creations');
    const [loading, setLoading]             = useState(true);
    const [socialLoading, setSocialLoading] = useState(true);
    const [saving, setSaving]               = useState(false);
    const [avatarFile, setAvatarFile]       = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(null);

    // Sync form when user object loads
    useEffect(() => {
        if (user) {
            setForm({
                displayName: user.displayName || '',
                bio: user.bio || '',
                socialLinks: { website: user.socialLinks?.website || '', instagram: user.socialLinks?.instagram || '' },
            });
        }
    }, [user]);

    // Fetch recipes + bookmarks
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [bookRes, myRes] = await Promise.all([
                    api.get('/users/bookmarks'),
                    api.get('/recipes/my'),
                ]);
                if (bookRes.data.success) setSavedRecipes(bookRes.data.data.bookmarks || []);
                if (myRes.data.success) setMyRecipes(Array.isArray(myRes.data.data) ? myRes.data.data : myRes.data.data.recipes || []);
            } catch { /* silent */ } finally { setLoading(false); }
        };
        fetchData();
    }, []);

    // Fetch follower / following lists
    useEffect(() => {
        if (!user?._id) return;
        const fetchSocial = async () => {
            setSocialLoading(true);
            try {
                const [flwrsRes, flwngRes] = await Promise.all([
                    api.get(`/social/followers/${user._id}`),
                    api.get(`/social/following/${user._id}`),
                ]);
                setFollowers(flwrsRes.data?.data || []);
                setFollowing(flwngRes.data?.data || []);
            } catch { /* silent */ } finally { setSocialLoading(false); }
        };
        fetchSocial();
    }, [user?._id]);

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const fd = new FormData();
            fd.append('displayName', form.displayName);
            fd.append('bio', form.bio);
            fd.append('socialLinks', JSON.stringify(form.socialLinks));
            if (avatarFile) fd.append('avatar', avatarFile);

            const res = await api.put('/users/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            if (res.data.success) {
                toast.success('Your profile has been refined! ✨');
                await fetchUser();
                setEditMode(false);
                setAvatarFile(null);
                setAvatarPreview(null);
            }
        } catch {
            toast.error('Could not preserve changes');
        } finally {
            setSaving(false);
        }
    };

    const avatarSrc =
        avatarPreview ||
        user?.avatar ||
        user?.profilePicture ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.displayName || 'U')}&background=ea9121&color=fff&size=200`;

    const tabs = [
        { key: 'creations', label: 'My Recipes', count: myRecipes.length },
        { key: 'treasured', label: 'Saved',    count: savedRecipes.length },
        { key: 'followers', label: 'Followers',    count: user?.followerCount  ?? followers.length },
        { key: 'following', label: 'Following',    count: user?.followingCount ?? following.length },
    ];

    return (
        <div className="min-h-screen bg-white">
            {/* ── Editorial Hero Header ── */}
            <div className="relative h-96 bg-brand-charcoal overflow-hidden xl:rounded-b-[5rem]">
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute inset-0 bg-[radial-gradient(#ea9121_1px,transparent_1px)] [background-size:32px_32px]" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal via-brand-charcoal/40 to-transparent" />

                <div className="absolute top-10 left-10">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-brand-saffron hover:border-brand-saffron transition-all"
                    >
                        <HiArrowLeft className="w-6 h-6" />
                    </button>
                </div>

                <div className="absolute top-10 right-10">
                    <button
                        onClick={() => setEditMode(!editMode)}
                        className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 text-white text-xs font-bold uppercase tracking-widest border border-white/20 backdrop-blur-md hover:bg-white hover:text-brand-charcoal transition-all"
                    >
                        {editMode
                            ? 'Cancel'
                            : <><HiOutlinePencilSquare className="w-4 h-4" /> Edit Profile</>
                        }
                    </button>
                </div>

                <div className="absolute bottom-[-10%] left-1/2 -translate-x-1/2 flex flex-col items-center z-10">
                    <div className="relative group">
                        <div className="w-48 h-48 rounded-[3rem] border-8 border-white overflow-hidden shadow-2xl relative">
                            <img src={avatarSrc} alt="Avatar" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            <AnimatePresence>
                                {editMode && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute inset-0 bg-brand-charcoal/60 flex flex-col items-center justify-center cursor-pointer"
                                        onClick={() => fileRef.current?.click()}
                                    >
                                        <HiOutlineCamera className="w-10 h-10 text-white mb-2" />
                                        <span className="text-[10px] text-white font-bold uppercase tracking-widest">Upload Photo</span>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                        <input type="file" ref={fileRef} accept="image/*" onChange={handleAvatarChange} className="hidden" />
                    </div>
                </div>
            </div>

            {/* ── Main Content ── */}
            <div className="max-w-6xl mx-auto px-6 pt-48 pb-24">
                <AnimatePresence mode="wait">

                    {/* ── EDIT MODE ── */}
                    {editMode ? (
                        <motion.div
                            key="edit"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="max-w-2xl mx-auto"
                        >
                            <div className="text-center mb-12">
                                <h2 className="text-4xl font-serif text-brand-charcoal font-bold italic">Edit Profile</h2>
                                <p className="text-gray-400 mt-2 font-medium italic">Update your profile details.</p>
                            </div>

                            <form onSubmit={handleSave} className="space-y-8">
                                <div className="bg-brand-cream border border-brand-cream-dark p-10 rounded-[3rem] space-y-6">
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-3 flex items-center gap-2">
                                            <HiOutlineIdentification className="text-brand-saffron" /> Display Name
                                        </label>
                                        <input
                                            className="w-full bg-white border-2 border-brand-cream-dark focus:border-brand-saffron rounded-full py-4 px-6 text-sm font-bold outline-none transition-all"
                                            value={form.displayName}
                                            onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                                            placeholder="Your name"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-3 flex items-center gap-2">
                                            <HiOutlineChatBubbleBottomCenterText className="text-brand-saffron" /> Bio
                                        </label>
                                        <textarea
                                            className="w-full bg-white border-2 border-brand-cream-dark focus:border-brand-saffron rounded-[2rem] py-4 px-6 text-sm font-medium outline-none transition-all resize-none"
                                            rows={4}
                                            value={form.bio}
                                            onChange={(e) => setForm({ ...form, bio: e.target.value })}
                                            placeholder="Tell your story..."
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-3 flex items-center gap-2">
                                                <HiOutlineGlobeAlt className="text-brand-saffron" /> Website
                                            </label>
                                            <input
                                                className="w-full bg-white border-2 border-brand-cream-dark focus:border-brand-saffron rounded-full py-4 px-6 text-xs font-medium outline-none transition-all"
                                                value={form.socialLinks.website}
                                                onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, website: e.target.value } })}
                                                placeholder="https://yoursite.com"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-3 flex items-center gap-2">
                                                <HiOutlineAtSymbol className="text-brand-saffron" /> Instagram
                                            </label>
                                            <input
                                                className="w-full bg-white border-2 border-brand-cream-dark focus:border-brand-saffron rounded-full py-4 px-6 text-xs font-medium outline-none transition-all"
                                                value={form.socialLinks.instagram}
                                                onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, instagram: e.target.value } })}
                                                placeholder="@username"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="w-full py-5 bg-brand-charcoal text-white rounded-full font-bold text-sm uppercase tracking-[0.2em] hover:bg-brand-saffron transition-all shadow-2xl flex items-center justify-center gap-3"
                                >
                                    {saving
                                        ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        : <>Save Changes <HiOutlineCheckCircle className="w-5 h-5" /></>
                                    }
                                </button>
                            </form>
                        </motion.div>

                    ) : (

                        /* ── VIEW MODE ── */
                        <motion.div
                            key="view"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="grid grid-cols-1 lg:grid-cols-12 gap-16"
                        >
                            {/* ── Sidebar ── */}
                            <div className="lg:col-span-4 space-y-12">
                                <div>
                                    <h1 className="text-5xl font-serif font-bold text-brand-charcoal mb-2">{user?.displayName}</h1>
                                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-saffron">
                                        <span>{user?.role === 'admin' ? 'Admin' : 'Recipe Creator'}</span>
                                        <span className="w-1.5 h-1.5 rounded-full bg-gray-200" />
                                        <span className="text-gray-400">@{user?.username}</span>
                                    </div>

                                    {user?.bio ? (
                                        <p className="mt-8 text-gray-500 font-medium italic leading-relaxed text-lg border-l-4 border-brand-cream-dark pl-6">"{user.bio}"</p>
                                    ) : (
                                        <p className="mt-8 text-gray-300 italic">No bio added yet.</p>
                                    )}

                                    <div className="flex flex-col gap-3 mt-10">
                                        {user?.socialLinks?.website && (
                                            <a href={user.socialLinks.website} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-xs text-brand-charcoal font-bold uppercase tracking-widest hover:text-brand-saffron transition-colors">
                                                <HiOutlineGlobeAlt className="w-5 h-5" /> Website
                                            </a>
                                        )}
                                        {user?.socialLinks?.instagram && (
                                            <a href={`https://instagram.com/${user.socialLinks.instagram}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-xs text-brand-charcoal font-bold uppercase tracking-widest hover:text-brand-saffron transition-colors">
                                                <span className="w-5 h-5 flex items-center justify-center">📸</span> Instagram Profile
                                            </a>
                                        )}
                                    </div>
                                </div>

                                {/* ── Stats card ── */}
                                <div className="bg-brand-cream/50 rounded-[3rem] p-10 border border-brand-cream">
                                    <h4 className="text-brand-charcoal font-serif text-xl font-bold italic border-b border-brand-cream-dark pb-4 mb-8">Stats</h4>
                                    <div className="grid grid-cols-2 gap-8">
                                        <div>
                                            <span className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Saved</span>
                                            <span className="text-3xl font-serif font-bold text-brand-saffron italic">{savedRecipes.length}</span>
                                        </div>
                                        <div>
                                            <span className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Created</span>
                                            <span className="text-3xl font-serif font-bold text-brand-forest italic">{myRecipes.length}</span>
                                        </div>

                                        {/* ── Clickable follower counts ── */}
                                        <button onClick={() => setActiveTab('followers')} className="text-left group">
                                            <span className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1 group-hover:text-brand-saffron transition-colors">
                                                Followers
                                            </span>
                                            <span className="text-3xl font-serif font-bold text-brand-charcoal italic group-hover:text-brand-saffron transition-colors">
                                                {user?.followerCount ?? followers.length}
                                            </span>
                                        </button>

                                        <button onClick={() => setActiveTab('following')} className="text-left group">
                                            <span className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1 group-hover:text-brand-saffron transition-colors">
                                                Following
                                            </span>
                                            <span className="text-3xl font-serif font-bold text-brand-charcoal italic group-hover:text-brand-saffron transition-colors">
                                                {user?.followingCount ?? following.length}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* ── Content Column ── */}
                            <div className="lg:col-span-8">
                                {/* Tab bar */}
                                <div className="flex flex-wrap gap-2 mb-10 border-b border-gray-100 pb-4">
                                    {tabs.map(tab => (
                                        <button
                                            key={tab.key}
                                            onClick={() => setActiveTab(tab.key)}
                                            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${
                                                activeTab === tab.key
                                                    ? 'bg-brand-charcoal text-white shadow-lg'
                                                    : 'bg-brand-cream text-brand-charcoal/60 hover:text-brand-charcoal'
                                            }`}
                                        >
                                            {tab.label}
                                            <span className={`px-2 py-0.5 rounded-full text-[9px] ${
                                                activeTab === tab.key ? 'bg-white/20' : 'bg-brand-cream-dark/50'
                                            }`}>
                                                {tab.count}
                                            </span>
                                        </button>
                                    ))}
                                </div>

                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={activeTab}
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -16 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        {/* Recipes / Treasured */}
                                        {(activeTab === 'creations' || activeTab === 'treasured') && (
                                            loading ? (
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                                    {[...Array(4)].map((_, i) => (
                                                        <div key={i} className="h-80 rounded-[3rem] bg-gray-50 animate-pulse" />
                                                    ))}
                                                </div>
                                            ) : (activeTab === 'creations' ? myRecipes : savedRecipes).length === 0 ? (
                                                <div className="text-center py-20 bg-brand-cream/40 rounded-[4rem] border border-brand-cream-dark shadow-inner">
                                                    <div className="w-20 h-20 bg-white rounded-3xl rotate-12 mx-auto mb-8 flex items-center justify-center shadow-luxury">
                                                        <HiOutlineBookmark className="w-10 h-10 text-brand-saffron" />
                                                    </div>
                                                    <h3 className="text-2xl font-serif font-bold text-brand-charcoal italic">Nothing here yet</h3>
                                                    <p className="text-gray-400 text-sm mt-3 max-w-xs mx-auto leading-relaxed">
                                                        {activeTab === 'creations'
                                                            ? 'You have not created any recipes yet.'
                                                            : 'You haven\'t saved any recipes yet.'}
                                                    </p>
                                                    <button
                                                        onClick={() => navigate(activeTab === 'creations' ? '/create' : '/explore')}
                                                        className="mt-10 px-12 py-5 bg-brand-charcoal text-white rounded-full text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-brand-saffron transition-all shadow-giant"
                                                    >
                                                        {activeTab === 'creations' ? 'Create Recipe' : 'Start Exploration'}
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                                    {(activeTab === 'creations' ? myRecipes : savedRecipes).map((recipe, idx) => (
                                                        <motion.div
                                                            key={recipe._id}
                                                            initial={{ opacity: 0, scale: 0.95 }}
                                                            animate={{ opacity: 1, scale: 1 }}
                                                            transition={{ duration: 0.5, delay: idx * 0.05 }}
                                                        >
                                                            <RecipeCard recipe={recipe} size="md" initialBookmarked={activeTab === 'treasured'} />
                                                        </motion.div>
                                                    ))}
                                                </div>
                                            )
                                        )}

                                        {/* Followers */}
                                        {activeTab === 'followers' && (
                                            <SocialList
                                                users={followers}
                                                loading={socialLoading}
                                                emptyTitle="No followers yet"
                                                emptyMsg="Share your recipes and people will start following you."
                                                emptyAction={{ label: 'Explore Community', to: '/explore' }}
                                            />
                                        )}

                                        {/* Following */}
                                        {activeTab === 'following' && (
                                            <SocialList
                                                users={following}
                                                loading={socialLoading}
                                                emptyTitle="Not following anyone yet"
                                                emptyMsg="Discover chefs you love and follow them to see their recipes in your feed."
                                                emptyAction={{ label: 'Discover Chefs', to: '/explore' }}
                                            />
                                        )}
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

// ── Reusable social list component ───────────────────────────────────────────
const SocialList = ({ users, loading, emptyTitle, emptyMsg, emptyAction }) => {
    const navigate = useNavigate();

    if (loading) return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
                <div key={i} className="h-20 rounded-2xl bg-gray-50 animate-pulse" />
            ))}
        </div>
    );

    if (!users.length) return (
        <div className="text-center py-20 bg-brand-cream/40 rounded-[4rem] border border-brand-cream-dark">
            <div className="w-20 h-20 bg-white rounded-3xl rotate-12 mx-auto mb-8 flex items-center justify-center shadow-luxury">
                <HiOutlineUsers className="w-10 h-10 text-brand-saffron" />
            </div>
            <h3 className="text-2xl font-serif font-bold text-brand-charcoal italic">{emptyTitle}</h3>
            <p className="text-gray-400 text-sm mt-3 max-w-xs mx-auto leading-relaxed">{emptyMsg}</p>
            <button
                onClick={() => navigate(emptyAction.to)}
                className="mt-10 px-12 py-5 bg-brand-charcoal text-white rounded-full text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-brand-saffron transition-all shadow-giant"
            >
                {emptyAction.label}
            </button>
        </div>
    );

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {users.map(u => (
                <Link
                    key={u._id}
                    to={`/users/${u.username}`}
                    className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-100 hover:border-brand-saffron/40 hover:shadow-md transition-all group"
                >
                    <img
                        src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.displayName)}&background=ea9121&color=fff&size=80`}
                        alt={u.displayName}
                        className="w-14 h-14 rounded-2xl object-cover flex-shrink-0 border border-gray-100"
                    />
                    <div className="min-w-0 flex-1">
                        <p className="font-bold text-brand-charcoal text-sm truncate group-hover:text-brand-saffron transition-colors">
                            {u.displayName}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">@{u.username}</p>
                        {u.isVerifiedChef && (
                            <span className="mt-1 inline-block text-[9px] font-bold uppercase tracking-widest text-brand-saffron bg-brand-saffron/10 px-2 py-0.5 rounded-full">
                                ✓ Verified Chef
                            </span>
                        )}
                    </div>
                    <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest group-hover:text-brand-saffron transition-colors flex-shrink-0">
                        View →
                    </span>
                </Link>
            ))}
        </div>
    );
};

export default Profile;
