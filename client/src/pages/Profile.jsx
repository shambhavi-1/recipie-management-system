import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import RecipeCard from '../components/RecipeCard';
import {
  HiOutlineCamera, HiOutlineHeart, HiOutlinePencil,
  HiOutlineGlobeAlt, HiOutlineUser, HiArrowLeft,
} from 'react-icons/hi2';

const Profile = () => {
  const { user, fetchUser } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef();

  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ displayName: '', bio: '', socialLinks: { website: '', instagram: '' } });
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  useEffect(() => {
    if (user) {
      setForm({
        displayName: user.displayName || '',
        bio: user.bio || '',
        socialLinks: { website: user.socialLinks?.website || '', instagram: user.socialLinks?.instagram || '' },
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchBookmarks = async () => {
      try {
        const res = await api.get('/user/bookmarks');
        if (res.data.success) setSavedRecipes(res.data.data.bookmarks || []);
      } catch { /* silent */ } finally { setLoading(false); }
    };
    fetchBookmarks();
  }, []);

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

      const res = await api.put('/user/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (res.data.success) {
        toast.success('Profile updated!');
        await fetchUser();
        setEditMode(false);
        setAvatarFile(null);
        setAvatarPreview(null);
      }
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const avatarSrc =
    avatarPreview ||
    user?.avatar ||
    user?.profilePicture ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.displayName || 'U')}&background=ea9121&color=fff&size=128`;

  return (
    <div className="min-h-screen bg-background">
      {/* Header Banner */}
      <div className="bg-primary h-44 relative">
        <button
          onClick={() => navigate(-1)}
          className="absolute top-10 left-4 w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white"
        >
          <HiArrowLeft className="w-5 h-5" />
        </button>
        <div className="absolute top-10 right-4">
          <button
            onClick={() => setEditMode(!editMode)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/20 text-white text-sm font-medium backdrop-blur-sm"
          >
            <HiOutlinePencil className="w-4 h-4" />
            {editMode ? 'Cancel' : 'Edit'}
          </button>
        </div>
      </div>

      {/* Avatar */}
      <div className="px-4 relative">
        <div className="absolute -top-12 left-4">
          <div className="relative">
            <img
              src={avatarSrc}
              alt="Avatar"
              className="w-24 h-24 rounded-full border-4 border-white object-cover shadow-md"
            />
            {editMode && (
              <>
                <button
                  onClick={() => fileRef.current?.click()}
                  className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center"
                >
                  <HiOutlineCamera className="w-6 h-6 text-white" />
                </button>
                <input type="file" ref={fileRef} accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 pt-16 pb-8 max-w-5xl mx-auto">
        {editMode ? (
          /* ── Edit Form ── */
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSave}
            className="bg-white rounded-2xl border border-borderLight p-5 space-y-4 shadow-sm mb-6"
          >
            <h2 className="font-serif text-xl text-textBase font-bold">Edit Profile</h2>
            <div>
              <label className="block text-xs font-semibold text-textBase mb-1.5">Display Name</label>
              <input
                className="input-field"
                value={form.displayName}
                onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-textBase mb-1.5">Bio</label>
              <textarea
                className="input-field resize-none"
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Tell us about yourself..."
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-textBase mb-1.5">Website</label>
              <input
                className="input-field"
                value={form.socialLinks.website}
                onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, website: e.target.value } })}
                placeholder="https://yoursite.com"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-textBase mb-1.5">Instagram</label>
              <input
                className="input-field"
                value={form.socialLinks.instagram}
                onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, instagram: e.target.value } })}
                placeholder="@username"
              />
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
              {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </motion.form>
        ) : (
          /* ── View Mode ── */
          <div className="mb-6">
            <h1 className="text-2xl font-serif font-bold text-textBase">{user?.displayName}</h1>
            <p className="text-sm text-textMuted">{user?.email}</p>
            {user?.bio && <p className="text-sm text-textBase mt-2 leading-relaxed">{user.bio}</p>}
            <div className="flex gap-4 mt-3">
              {user?.socialLinks?.website && (
                <a href={user.socialLinks.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-primary font-medium">
                  <HiOutlineGlobeAlt className="w-4 h-4" /> Website
                </a>
              )}
              {user?.socialLinks?.instagram && (
                <a href={`https://instagram.com/${user.socialLinks.instagram}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-pink-500 font-medium">
                  📸 {user.socialLinks.instagram}
                </a>
              )}
            </div>
          </div>
        )}

        {/* Saved Recipes */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <HiOutlineHeart className="w-5 h-5 text-primary" />
            <h2 className="font-bold text-textBase">Saved Recipes</h2>
            <span className="ml-auto text-xs text-textDim font-medium">{savedRecipes.length} saved</span>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-56 rounded-3xl bg-white animate-pulse border border-borderLight" />
              ))}
            </div>
          ) : savedRecipes.length === 0 ? (
            <div className="text-center py-14 bg-white rounded-2xl border border-dashed border-borderLight">
              <div className="text-5xl mb-3">🔖</div>
              <p className="text-textMuted text-sm">No saved recipes yet. Explore and save some!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {savedRecipes.map((recipe, idx) => (
                <motion.div
                  key={recipe._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                >
                  <RecipeCard recipe={recipe} size="md" initialBookmarked={true} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
