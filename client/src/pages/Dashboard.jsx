import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import api from '../utils/axios';
import RecipeCard from '../components/RecipeCard';
import { HiOutlinePlus, HiOutlineBookmark, HiOutlineHeart, HiOutlineEye } from 'react-icons/hi2';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('my-recipes');
  const [myRecipes, setMyRecipes] = useState([]);
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ recipes: 0, saved: 0, views: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [myRes, savedRes] = await Promise.all([
          api.get('/recipes/my').catch(() => ({ data: { data: { recipes: [] } } })),
          api.get('/user/bookmarks').catch(() => ({ data: { data: { bookmarks: [] } } })),
        ]);
        const recipes = myRes.data?.data?.recipes || [];
        const bookmarks = savedRes.data?.data?.bookmarks || [];
        setMyRecipes(recipes);
        setSavedRecipes(bookmarks);
        setStats({
          recipes: recipes.length,
          saved: bookmarks.length,
          views: recipes.reduce((sum, r) => sum + (r.views || 0), 0),
        });
      } catch {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const statCards = [
    { icon: '📝', label: 'Recipes Created', value: stats.recipes, color: 'bg-orange-50 text-primary' },
    { icon: '❤️', label: 'Saved Recipes', value: stats.saved, color: 'bg-red-50 text-red-500' },
    { icon: '👁️', label: 'Total Views', value: stats.views, color: 'bg-blue-50 text-blue-500' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Profile Header */}
      <div className="bg-primary px-5 pt-12 pb-20 relative">
        <div className="flex items-center gap-4">
          <img
            src={
              user?.avatar ||
              user?.profilePicture ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.displayName || 'U')}&background=fff&color=ea9121&size=128`
            }
            alt="Avatar"
            className="w-16 h-16 rounded-full border-3 border-white object-cover shadow-md"
          />
          <div>
            <h1 className="text-xl font-serif font-bold text-white">{user?.displayName}</h1>
            <p className="text-white/70 text-sm">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Stats Bar (floating) */}
      <div className="px-4 -mt-10 relative z-10 mb-6">
        <div className="bg-white rounded-2xl border border-borderLight shadow-soft p-4 grid grid-cols-3 gap-3">
          {statCards.map((s) => (
            <div key={s.label} className="flex flex-col items-center text-center">
              <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center text-lg mb-1`}>
                {s.icon}
              </div>
              <span className="text-xl font-bold text-textBase font-serif">{s.value}</span>
              <span className="text-[10px] text-textDim font-medium leading-tight">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 pb-8 max-w-5xl mx-auto">
        {/* Quick Actions */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => navigate('/create')}
            className="btn-primary flex-1 flex items-center justify-center gap-2 py-3"
          >
            <HiOutlinePlus className="w-5 h-5" /> Create Recipe
          </button>
          <button
            onClick={() => navigate('/profile')}
            className="btn-outline flex-1 flex items-center justify-center gap-2 py-3"
          >
            Edit Profile
          </button>
        </div>

        {/* Tabs */}
        <div className="flex bg-white rounded-2xl p-1 border border-borderLight mb-5 shadow-sm">
          {[
            { key: 'my-recipes', label: '📝 My Recipes' },
            { key: 'saved', label: '❤️ Saved' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === tab.key ? 'bg-primary text-white shadow-sm' : 'text-textMuted hover:text-textBase'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-56 rounded-3xl bg-white animate-pulse border border-borderLight" />
            ))}
          </div>
        ) : activeTab === 'my-recipes' ? (
          myRecipes.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {myRecipes.map((recipe, idx) => (
                <motion.div
                  key={recipe._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.06 }}
                >
                  <RecipeCard recipe={recipe} size="md" />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-borderLight">
              <div className="text-5xl mb-4">🍽️</div>
              <h3 className="text-lg font-serif text-textBase mb-2">No recipes yet</h3>
              <p className="text-textMuted text-sm mb-5">Share your first culinary creation!</p>
              <Link to="/create" className="btn-primary">Create Recipe</Link>
            </div>
          )
        ) : (
          savedRecipes.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {savedRecipes.map((recipe, idx) => (
                <motion.div
                  key={recipe._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.06 }}
                >
                  <RecipeCard recipe={recipe} size="md" initialBookmarked={true} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-borderLight">
              <div className="text-5xl mb-4">🔖</div>
              <h3 className="text-lg font-serif text-textBase mb-2">No saved recipes</h3>
              <p className="text-textMuted text-sm mb-5">Discover and save recipes you love!</p>
              <Link to="/explore" className="btn-outline">Browse Recipes</Link>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default Dashboard;
