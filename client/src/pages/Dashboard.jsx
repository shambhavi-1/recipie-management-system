import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/axios';
import RecipeCard from '../components/RecipeCard';
import {
  HiOutlinePlus,
  HiOutlineChartBar,
  HiOutlineUser,
  HiOutlineHeart,
  HiOutlineBookOpen,
  HiOutlineArrowRight,
  HiOutlineFire,
  HiOutlineSparkles
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('my-recipes');
  const [myRecipes, setMyRecipes] = useState([]);
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ recipes: 0, saved: 0, views: 0, avgCalories: 0 });
  const [activityTrend, setActivityTrend] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [myRes, savedRes, analyticsRes] = await Promise.all([
          api.get('/recipes/my'),
          api.get('/users/bookmarks'),
          api.get('/analytics/me'),
        ]);
        
        const recipes = Array.isArray(myRes.data?.data) ? myRes.data.data : myRes.data?.data?.recipes || [];
        const bookmarks = savedRes.data?.data?.bookmarks || [];
        const analytics = analyticsRes.data?.data || {};

        setMyRecipes(recipes);
        setSavedRecipes(bookmarks);
        setActivityTrend(analytics.activityTimeline || []);

        setStats({
          recipes: analytics.stats?.totalRecipes ?? recipes.length,
          saved: analytics.totalBookmarks ?? bookmarks.length,
          views: analytics.stats?.totalViews ?? 0,
          avgCalories: Math.round(analytics.stats?.avgCalories ?? 0)
        });
      } catch (err) {
        console.error('[Dashboard] Data fetch failed:', err);
        // If it's an auth error, the AppLayout/ProtectedRoute should eventually handle redirect,
        // but showing a toast here helps the user know WHY statistics are missing.
        if (err.response?.status === 401) {
          toast.error('Session expired. Please log in again.');
        } else {
          toast.error('Failed to load dashboard data');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Chart Data Preparation
  const categoryCounts = myRecipes.reduce((acc, recipe) => {
    const catName = recipe.category?.name || 'Uncategorized';
    acc[catName] = (acc[catName] || 0) + 1;
    return acc;
  }, {});

  const doughnutData = {
    labels: Object.keys(categoryCounts),
    datasets: [{
      data: Object.values(categoryCounts),
      backgroundColor: [
        '#C4A484', // brand-cream-dark
        '#F4A261', // brand-saffron
        '#2C3639', // brand-charcoal
        '#4A5D4E', // brand-forest
        '#E9C46A',
      ],
      borderWidth: 0,
      hoverOffset: 15
    }]
  };

  const lineData = {
    labels: activityTrend.length > 0 
      ? activityTrend.map(d => new Date(d._id).toLocaleDateString('en-US', { weekday: 'short' }))
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Recipes Created',
      data: activityTrend.length > 0 ? activityTrend.map(d => d.count) : [0, 0, 0, 0, 0, 0, 0],
      borderColor: '#F4A261',
      backgroundColor: 'rgba(244, 162, 97, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: '#F4A261'
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: '#2C3639',
        titleFont: { family: 'Playfair Display' },
        bodyFont: { family: 'Inter' },
        padding: 12,
        cornerRadius: 12
      }
    },
    scales: {
      y: {
        display: false
      },
      x: {
        grid: {
          display: false
        },
        ticks: {
          font: { family: 'Inter', size: 10 },
          color: '#9CA3AF'
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] pb-20">
      {/* Editorial Header */}
      <header className="relative h-[40vh] min-h-[300px] overflow-hidden bg-brand-charcoal flex items-end pb-12 px-6">
        <div className="absolute inset-0 opacity-20">
          <img
            src="https://images.unsplash.com/photo-1543353071-873f17a7a088?auto=format&fit=crop&q=80"
            alt="Background"
            className="w-full h-full object-cover grayscale"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="relative">
              <img
                src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.displayName || 'U')}&background=F4A261&color=fff&size=128`}
                alt="Profile"
                className="w-24 h-24 rounded-full border-4 border-brand-saffron object-cover shadow-2xl shadow-black/50"
              />
              <div className="absolute -bottom-1 -right-1 bg-brand-saffron p-1.5 rounded-full text-white border-2 border-brand-charcoal">
                <HiOutlineSparkles className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-brand-saffron font-medium tracking-widest text-xs uppercase mb-1 block">Recipe Creator</span>
              <h1 className="text-4xl md:text-5xl font-serif text-white font-bold tracking-tight">
                {user?.displayName}
              </h1>
              <p className="text-white/60 font-medium">{user?.email}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/create')}
              className="px-6 py-3 bg-brand-saffron text-white rounded-full font-bold flex items-center gap-2 hover:bg-opacity-90 transition-all shadow-xl shadow-brand-saffron/20"
            >
              <HiOutlinePlus className="w-5 h-5" /> New Recipe
            </button>
            <button
              onClick={logout}
              className="px-6 py-3 bg-white/10 text-white border border-white/20 rounded-full font-bold hover:bg-white/20 transition-all backdrop-blur-md"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Analytics Bento Grid */}
      <main className="max-w-7xl mx-auto px-6 -mt-10 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">

          {/* Main Stat Card (Views Line Chart) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="md:col-span-2 bg-white rounded-[2rem] p-8 shadow-sm border border-brand-cream-dark"
          >
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-brand-charcoal font-serif text-xl font-bold">Recipes Over Time</h3>
                <p className="text-gray-400 text-sm">Recipe submission history (Last 30 days)</p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-serif font-bold text-brand-charcoal">{stats.views}</span>
                <p className="text-xs text-brand-saffron font-bold uppercase tracking-tighter">Total Views</p>
              </div>
            </div>
            <div className="h-48">
              <Line data={lineData} options={chartOptions} />
            </div>
          </motion.div>

          {/* Category Split (Doughnut) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-[2rem] p-8 shadow-sm border border-brand-cream-dark"
          >
            <h3 className="text-brand-charcoal font-serif text-xl font-bold mb-1">Recipe Categories</h3>
            <p className="text-gray-400 text-sm mb-6">Your recipe categories</p>
            <div className="h-40 relative">
              <Doughnut data={doughnutData} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, legend: { display: false } } }} />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-serif font-bold text-brand-charcoal">{stats.recipes}</span>
                <span className="text-[10px] uppercase font-bold text-gray-400">Items</span>
              </div>
            </div>
          </motion.div>

          {/* Quick Stats Column */}
          <div className="flex flex-col gap-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="bg-brand-saffron rounded-[2rem] p-6 text-white shadow-xl shadow-brand-saffron/10"
            >
              <HiOutlineFire className="w-8 h-8 mb-4 opacity-50" />
              <span className="block text-4xl font-serif font-bold mb-1">{stats.avgCalories}</span>
              <span className="text-white/80 text-xs font-bold uppercase tracking-widest">Avg Calories / Dish</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-brand-charcoal rounded-[2rem] p-6 text-white"
            >
              <HiOutlineHeart className="w-8 h-8 mb-4 text-brand-saffron" />
              <span className="block text-4xl font-serif font-bold mb-1">{stats.saved}</span>
              <span className="text-white/60 text-xs font-bold uppercase tracking-widest">Bookmarks</span>
            </motion.div>
          </div>
        </div>

        {/* Portfolio Tabs */}
        <section className="mt-20">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 border-b border-brand-cream-dark pb-8">
            <div>
              <h2 className="text-4xl font-serif text-brand-charcoal font-bold italic mb-2">My Portfolio</h2>
              <p className="text-gray-500 font-medium">Your recipes and saved content</p>
            </div>

            <div className="flex bg-brand-cream p-1 rounded-full border border-brand-cream-dark">
              {[
                { key: 'my-recipes', label: 'My Recipes', icon: HiOutlineBookOpen },
                { key: 'saved', label: 'Saved', icon: HiOutlineHeart }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === tab.key
                      ? 'bg-brand-charcoal text-white shadow-lg'
                      : 'text-brand-charcoal/60 hover:text-brand-charcoal'
                    }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {loading ? (
              <div key="loading" className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="aspect-[4/5] rounded-[2.5rem] bg-brand-cream animate-pulse" />
                ))}
              </div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8"
              >
                {(activeTab === 'my-recipes' ? myRecipes : savedRecipes).length > 0 ? (
                  (activeTab === 'my-recipes' ? myRecipes : savedRecipes).map((recipe, idx) => (
                    <RecipeCard key={recipe._id} recipe={recipe} />
                  ))
                ) : (
                  <div className="col-span-full py-20 text-center bg-white rounded-[3rem] border border-dashed border-brand-cream-dark">
                    <div className="w-20 h-20 bg-brand-cream rounded-full flex items-center justify-center mx-auto mb-6">
                      <HiOutlineBookOpen className="w-10 h-10 text-brand-charcoal/40" />
                    </div>
                    <h3 className="text-2xl font-serif font-bold text-brand-charcoal mb-2">
                      {activeTab === 'my-recipes' ? 'No recipes authored yet' : 'No saved inspirations'}
                    </h3>
                    <p className="text-gray-400 max-w-xs mx-auto mb-8">
                      {activeTab === 'my-recipes'
                        ? 'Start creating recipes to share with the community.'
                        : 'Save recipes you love to find them here.'}
                    </p>
                    <Link
                      to={activeTab === 'my-recipes' ? '/create' : '/explore'}
                      className="inline-flex items-center gap-2 text-brand-saffron font-bold hover:gap-4 transition-all"
                    >
                      {activeTab === 'my-recipes' ? 'Create First Recipe' : 'Explore Recipes'}
                      <HiOutlineArrowRight />
                    </Link>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
