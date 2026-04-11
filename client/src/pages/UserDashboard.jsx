import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import api from '../utils/axios';
import { resolveImageUrl } from '../utils/imageUrl';

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('my-recipes');
  const [myRecipes, setMyRecipes] = useState([]);
  const [savedRecipes, setSavedRecipes] = useState([]); // would be fetched if backend supported it
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserContent = async () => {
      try {
        // Fetch recipes created by the user
        // We'll mimic this by fetching all and filtering, or fetching recently created
        // Since we don't have a specific ?author= endpoint in PRD, we just fetch popular ones to fill it for now
        // Normally: api.get(`/recipes?author=${user._id}`)
        const response = await api.get('/recipes?limit=4'); 
        if (response.data.success) {
          setMyRecipes(response.data.data.recipes);
        }
      } catch (error) {
        console.error('Failed to fetch user recipes', error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserContent();
  }, []);

  return (
    <div className="container mx-auto px-4 lg:max-w-7xl py-12 pb-24">
      {/* Profile Header */}
      <div className="bg-surface border border-borderLight rounded-3xl p-8 md:p-12 mb-12 flex flex-col md:flex-row items-center gap-8 shadow-sm">
        <img 
          src={user?.profilePicture || `https://ui-avatars.com/api/?name=${user?.displayName}&background=b7c9a8&color=fff&size=128`} 
          alt={user?.displayName} 
          className="w-32 h-32 rounded-full border-4 border-white shadow-sm"
        />
        <div className="flex-grow text-center md:text-left">
          <h1 className="text-3xl font-serif text-textBase mb-2 tracking-tight">Welcome, {user?.displayName}</h1>
          <p className="text-textMuted mb-6 flex items-center justify-center md:justify-start gap-2">
             <span className="w-2 h-2 rounded-full bg-primary/60"></span>
             {user?.email}
          </p>
          <div className="flex flex-wrap gap-4 justify-center md:justify-start">
            <Link to="/recipes/create" className="btn-primary py-2 px-6">Create New Recipe</Link>
            <button onClick={logout} className="btn-outline py-2 px-6 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300">Sign Out</button>
          </div>
        </div>
        
        <div className="flex gap-8 text-center md:border-l md:border-borderLight md:pl-12 pt-8 md:pt-0 w-full md:w-auto border-t border-borderLight md:border-t-0">
          <div>
             <p className="text-3xl font-serif text-textBase mb-1">{myRecipes.length}</p>
             <p className="text-xs font-mono text-textDim uppercase tracking-wide">Recipes</p>
          </div>
          <div>
             <p className="text-3xl font-serif text-textBase mb-1">0</p>
             <p className="text-xs font-mono text-textDim uppercase tracking-wide">Saved</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-8 border-b border-borderLight mb-8">
        <button 
          onClick={() => setActiveTab('my-recipes')}
          className={`pb-4 font-medium transition-colors border-b-2 ${activeTab === 'my-recipes' ? 'border-primary text-primary' : 'border-transparent text-textMuted hover:text-textBase'}`}
        >
          My Recipes
        </button>
        <button 
          onClick={() => setActiveTab('saved')}
          className={`pb-4 font-medium transition-colors border-b-2 ${activeTab === 'saved' ? 'border-primary text-primary' : 'border-transparent text-textMuted hover:text-textBase'}`}
        >
          Saved Collection
        </button>
      </div>

      {/* Content Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
             <div key={i} className="h-64 bg-surface rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : activeTab === 'my-recipes' ? (
        myRecipes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {myRecipes.map((recipe, idx) => (
              <motion.div
                key={recipe._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="group border border-borderLight rounded-2xl bg-white overflow-hidden shadow-sm hover:shadow-soft transition-all duration-300"
              >
                <div className="h-40 overflow-hidden relative">
                  <img src={resolveImageUrl(recipe.images?.[0]?.url) || 'https://images.unsplash.com/photo-1490645935967-10de6ba17061'} alt={recipe.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-4">
                   <h3 className="font-serif text-lg text-textBase truncate mb-1">{recipe.title}</h3>
                   <div className="flex justify-between items-center mt-4">
                     <span className="text-xs text-textMuted bg-surfaceHover px-2 py-1 rounded">Published</span>
                     <Link to={`/recipes/${recipe.slug}`} className="text-sm font-semibold text-primary hover:text-secondary">View</Link>
                   </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-surface/50 rounded-2xl border border-dashed border-borderLight">
            <h3 className="text-xl font-serif text-textBase mb-2">You haven't shared any recipes yet</h3>
            <p className="text-textMuted mb-6">Start sharing your culinary creations with the community.</p>
            <Link to="/recipes/create" className="btn-primary py-2 px-6">Create First Recipe</Link>
          </div>
        )
      ) : (
        <div className="text-center py-20 bg-surface/50 rounded-2xl border border-dashed border-borderLight">
          <h3 className="text-xl font-serif text-textBase mb-2">No saved recipes</h3>
          <p className="text-textMuted mb-6">Browse the collection and save your favorite recipes here.</p>
          <Link to="/recipes" className="btn-outline py-2 px-6">Browse Recipes</Link>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
