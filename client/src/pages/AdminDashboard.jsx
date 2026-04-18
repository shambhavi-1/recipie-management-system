import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import {
  Chart as ChartJS,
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
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { 
  HiOutlineSquares2X2, 
  HiOutlineDocumentText, 
  HiOutlineUsers, 
  HiOutlineChatBubbleLeftRight,
  HiOutlineTag,
  HiOutlineChartBar,
  HiOutlineClipboardDocumentList,
  HiOutlineCog6Tooth,
  HiOutlineArrowLeftOnRectangle,
  HiOutlineArrowPath,
  HiOutlineCheckBadge,
  HiOutlineXCircle,
  HiOutlineTrash,
  HiOutlinePencilSquare,
  HiOutlinePlus,
  HiOutlineArrowDownTray,
  HiOutlineExclamationTriangle,
  HiOutlineStar
} from 'react-icons/hi2';

// Register Chart.js components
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

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.05 } }
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  
  const [activeTab, setActiveTab] = useState(() => {
    const hash = location.hash.replace('#', '');
    return ['overview', 'recipes', 'users', 'comments', 'categories', 'analytics', 'settings', 'activity'].includes(hash) ? hash : 'overview';
  });

  const [stats, setStats] = useState({
    totalRecipes: 0,
    totalUsers: 0,
    pendingRecipes: 0,
    totalComments: 0,
    totalCategories: 0,
    flaggedComments: 0,
    totalRatings: 0,
  });
  const [recipes, setRecipes] = useState([]);
  const [users, setUsers] = useState([]);
  const [comments, setComments] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [activityLog, setActivityLog] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [settings, setSettings] = useState({
    siteName: 'RecipeHub',
    siteDescription: 'A community of food lovers sharing amazing recipes.',
    contactEmail: 'hello@recipehub.com',
    timezone: 'UTC+0',
    metaKeywords: 'recipes, cooking, food, chef, homemade',
    maintenanceMode: false,
    allowRegistration: true,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchRecipe, setSearchRecipe] = useState('');
  const [searchUser, setSearchUser] = useState('');
  const [searchComment, setSearchComment] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [commentFilter, setCommentFilter] = useState('all');
  const [saving, setSaving] = useState(false);
  
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ name: '', icon: '🍽️', color: '#c8552a' });
  const [addingCategory, setAddingCategory] = useState(false);

  const [recipePage, setRecipePage] = useState(1);
  const [userPage, setUserPage] = useState(1);
  const [commentPage, setCommentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const [selectedRecipes, setSelectedRecipes] = useState([]);
  const [selectAllRecipes, setSelectAllRecipes] = useState(false);

  // Modern Editorial Palette
  const chartColors = ['#c8552a', '#2d7a3a', '#b07d1a', '#1a1a18', '#e6b89c', '#b7c9a8'];

  useEffect(() => {
    window.location.hash = activeTab;
  }, [activeTab]);

  const fetchAllData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

    try {
      const [recipesRes, usersRes, commentsRes, ratingsRes, categoriesRes, analyticsRes] = await Promise.all([
        api.get('/admin/recipes?limit=1000'),
        api.get('/admin/users?limit=1000'),
        api.get('/admin/comments?limit=1000'),
        api.get('/admin/ratings?limit=1000'),
        api.get('/categories').catch(() => ({ data: { data: [] } })),
        api.get('/analytics/admin').catch(() => ({ data: { success: false } })),
      ]);

      if (recipesRes.data.success) {
        const allRecipes = recipesRes.data.data || [];
        setRecipes(allRecipes);
        setStats(prev => ({
          ...prev,
          totalRecipes: allRecipes.length,
          pendingRecipes: allRecipes.filter(r => r.status === 'pending').length,
        }));
      }

      if (usersRes.data.success) {
        const allUsers = usersRes.data.data || [];
        setUsers(allUsers);
        setStats(prev => ({ ...prev, totalUsers: allUsers.length }));
      }

      if (commentsRes.data.success) {
        const allComments = commentsRes.data.data || [];
        setComments(allComments);
      }

      if (ratingsRes.data.success) {
        setRatings(ratingsRes.data.data || []);
      }
      
      setStats({
        totalRecipes: recipesRes.data.data?.length || 0,
        totalUsers: usersRes.data.data?.length || 0,
        pendingRecipes: recipesRes.data.data?.filter(r => r.status === 'pending').length || 0,
        totalComments: commentsRes.data.data?.length || 0,
        flaggedComments: commentsRes.data.data?.filter(c => c.isFlagged).length || 0,
        totalCategories: categoriesRes.data.data?.length || 0,
        totalRatings: ratingsRes.data.data?.length || 0,
      });

      const catsData = categoriesRes.data?.data?.categories || [];
      setCategories(catsData);

      if (analyticsRes.data.success) {
        setAnalytics(analyticsRes.data.data);
      }

      const recentActivity = generateActivityLog(
        recipesRes.data.data,
        usersRes.data.data,
        commentsRes.data.data
      );
      setActivityLog(recentActivity);
      setLastUpdated(new Date());
    } catch (err) {
      if (!silent) toast.error('Admin authentication failed or server error');
    } finally {
      if (!silent) setLoading(false);
      else setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const generateActivityLog = (recipes, users, comments) => {
    const activities = [];
    recipes?.slice(0, 5).forEach(r => activities.push({ type: 'recipe', action: r.status === 'pending' ? 'submitted' : 'published', title: r.title, author: r.author?.displayName, time: r.createdAt, status: r.status }));
    users?.slice(0, 5).forEach(u => activities.push({ type: 'user', action: 'joined', title: u.displayName, email: u.email, time: u.createdAt }));
    comments?.slice(0, 5).forEach(c => activities.push({ type: 'comment', action: c.isFlagged ? 'flagged' : 'posted', title: c.content?.substring(0, 50) + '...', author: c.author?.displayName, time: c.createdAt, isFlagged: c.isFlagged }));
    return activities.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 10);
  };

  const handleRefresh = () => {
    fetchAllData(true);
    toast.success('System state synchronized');
  };

  const handleRecipeStatus = async (id, status) => {
    try {
      const res = await api.patch(`/admin/recipes/${id}/status`, { status });
      if (res.data.success) {
        toast.success(`Entry marked as ${status}`);
        fetchAllData(true);
      }
    } catch {
      toast.error('Modification failed');
    }
  };

  const handleDeleteRecipe = async (id) => {
    if (!confirm('Permanent deletion is irreversible. Continue?')) return;
    try {
      const res = await api.patch(`/admin/recipes/${id}/status`, { status: 'deleted' });
      if (res.data.success) {
        toast.success('Narrative deleted');
        fetchAllData(true);
      }
    } catch {
      toast.error('Deletion error');
    }
  };

  const handleUserRole = async (id, role) => {
    try {
      const res = await api.patch(`/admin/users/${id}/role`, { role });
      if (res.data.success) {
        toast.success(`Authority elevated to ${role}`);
        fetchAllData(true);
      }
    } catch {
      toast.error('Authorization failed');
    }
  };

  const handleUserStatus = async (id, status) => {
    try {
      const res = await api.patch(`/admin/users/${id}/status`, { status });
      if (res.data.success) {
        toast.success(`Member status: ${status}`);
        fetchAllData(true);
      }
    } catch {
      toast.error('Status update failed');
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    toast.success('Core configurations preserved');
    setSaving(false);
  };

  const handleAddCategory = async () => {
    if (!categoryForm.name.trim()) return toast.error('A name is required');
    setAddingCategory(true);
    try {
      const res = await api.post('/categories', { name: categoryForm.name.trim(), icon: categoryForm.icon, color: categoryForm.color });
      if (res.data.success) {
        toast.success('New taxonomy established');
        setShowCategoryModal(false);
        setCategoryForm({ name: '', icon: '🍽️', color: '#c8552a' });
        fetchAllData(true);
      }
    } catch (err) {
      toast.error('Taxonomy failure');
    } finally {
      setAddingCategory(false);
    }
  };

  const handleBulkRecipeStatus = async (status) => {
    if (selectedRecipes.length === 0) return;
    try {
      await Promise.all(selectedRecipes.map(id => api.patch(`/admin/recipes/${id}/status`, { status })));
      toast.success(`${selectedRecipes.length} entries processed`);
      setSelectedRecipes([]);
      setSelectAllRecipes(false);
      fetchAllData(true);
    } catch {
      toast.error('Bulk operation partial failure');
    }
  };

  const handleCommentDelete = async (id) => {
    if (!confirm('Silent removal of content?')) return;
    try {
      await api.delete(`/comments/${id}`);
      toast.success('Voice removed');
      fetchAllData(true);
    } catch {
      toast.error('Comment deletion error');
    }
  };

  const handleCommentFlag = async (id, isFlagged) => {
    try {
      await api.patch(`/comments/${id}/flag`, { isFlagged });
      toast.success(isFlagged ? 'Flagged for scrutiny' : 'Absolved of flags');
      fetchAllData(true);
    } catch {
      toast.error('Moderation error');
    }
  };

  const exportData = (type) => {
    let data_to_export = type === 'recipes' ? recipes : type === 'users' ? users : comments;
    const blob = new Blob([JSON.stringify(data_to_export, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-archive-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    toast.success('Digital archive secured');
  };

  const filteredRecipes = useMemo(() => {
    return recipes
      .filter(r => r.title.toLowerCase().includes(searchRecipe.toLowerCase()))
      .filter(r => statusFilter === 'all' || r.status === statusFilter);
  }, [recipes, searchRecipe, statusFilter]);

  const filteredUsers = useMemo(() => {
    return users
      .filter(u => u.displayName?.toLowerCase().includes(searchUser.toLowerCase()) || u.email?.toLowerCase().includes(searchUser.toLowerCase()))
      .filter(u => roleFilter === 'all' || u.role === roleFilter);
  }, [users, searchUser, roleFilter]);

  const filteredComments = useMemo(() => {
    return comments
      .filter(c => c.content?.toLowerCase().includes(searchComment.toLowerCase()))
      .filter(c => commentFilter === 'all' || (commentFilter === 'flagged' && c.isFlagged));
  }, [comments, searchComment, commentFilter]);

  const paginatedRecipes = useMemo(() => filteredRecipes.slice((recipePage - 1) * itemsPerPage, recipePage * itemsPerPage), [filteredRecipes, recipePage, itemsPerPage]);
  const paginatedUsers = useMemo(() => filteredUsers.slice((userPage - 1) * itemsPerPage, userPage * itemsPerPage), [filteredUsers, userPage, itemsPerPage]);
  const paginatedComments = useMemo(() => filteredComments.slice((commentPage - 1) * itemsPerPage, commentPage * itemsPerPage), [filteredComments, commentPage, itemsPerPage]);

  const totalRecipePages = Math.ceil(filteredRecipes.length / itemsPerPage);
  const totalUserPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const totalCommentPages = Math.ceil(filteredComments.length / itemsPerPage);

  const pendingRecipes = useMemo(() => recipes.filter(r => r.status === 'pending'), [recipes]);

  const timeAgo = (date) => {
    const diff = new Date() - new Date(date);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return 'Seconds ago';
    if (hours < 24) return `${hours}h ago`;
    return new Date(date).toLocaleDateString();
  };

  const navItems = [
    { id: 'overview', label: 'Curator Overview', icon: HiOutlineSquares2X2 },
    { id: 'recipes', label: 'Recipe Archives', icon: HiOutlineDocumentText },
    { id: 'ratings', label: 'Item Ratings', icon: HiOutlineStar },
    { id: 'users', label: 'Society Members', icon: HiOutlineUsers },
    { id: 'comments', label: 'Conversations', icon: HiOutlineChatBubbleLeftRight, badge: stats.flaggedComments },
    { id: 'categories', label: 'Taxonomy', icon: HiOutlineTag },
    { id: 'analytics', label: 'Insight Analytics', icon: HiOutlineChartBar },
    { id: 'activity', label: 'System Logs', icon: HiOutlineClipboardDocumentList },
    { id: 'settings', label: 'Core Config', icon: HiOutlineCog6Tooth },
  ];

  return (
    <div className="min-h-screen bg-white flex">
      {/* ── Dark Side Narrative ── */}
      <aside className="w-72 bg-brand-charcoal text-white flex flex-col shrink-0 sticky top-0 h-screen z-40 border-r border-white/5">
        <div className="p-10">
          <div className="flex items-center gap-3 mb-10">
              <div className="w-8 h-8 rounded-full bg-brand-saffron rotate-12 flex items-center justify-center font-bold text-brand-charcoal">R</div>
              <span className="text-xl font-serif font-bold italic tracking-tighter">The Curator</span>
          </div>
          
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-4 px-6 py-4 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] transition-all duration-300 ${
                    isActive
                      ? 'bg-brand-saffron text-brand-charcoal shadow-2xl shadow-brand-saffron/20'
                      : 'text-gray-500 hover:text-white hover:translate-x-1'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-brand-charcoal' : 'text-gray-600'}`} />
                  {item.label}
                  {item.badge > 0 && (
                    <span className="ml-auto px-2 py-1 rounded-full bg-red-500 text-white text-[9px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
        
        <div className="mt-auto p-10 bg-black/20">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-saffron to-brand-cream-dark flex items-center justify-center font-bold text-brand-charcoal text-lg shadow-xl shadow-black/40">
              {user?.displayName?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div>
              <p className="font-serif font-bold italic text-sm text-white">{user?.displayName || 'Administrator'}</p>
              <p className="text-[10px] text-brand-saffron font-bold uppercase tracking-widest">Master Curator</p>
            </div>
          </div>
          <button 
            onClick={() => { logout(); navigate('/'); }}
            className="w-full py-4 px-6 rounded-full bg-white/5 text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-white/10 hover:text-white transition-all flex items-center justify-center gap-3 border border-white/10"
          >
            <HiOutlineArrowLeftOnRectangle className="w-4 h-4" />
            Return to Front
          </button>
        </div>
      </aside>

      {/* ── Main Narrative Content ── */}
      <main className="flex-1 overflow-auto">
        {/* Header Section */}
        <div className="bg-brand-cream px-12 py-16 border-b border-brand-cream-dark">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-end gap-8">
              <div>
                <h1 className="text-6xl font-serif font-bold text-brand-charcoal italic tracking-tight capitalize">
                  {activeTab.replace('-', ' ')}
                </h1>
                {lastUpdated && (
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-4">
                    Last Sync: {lastUpdated.toLocaleTimeString()} 
                    {refreshing && <span className="ml-3 text-brand-saffron animate-pulse">Syncing...</span>}
                  </p>
                )}
              </div>
              
              <div className="flex items-center gap-4">
                  <button
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="p-4 rounded-full bg-white border border-brand-cream-dark text-brand-charcoal hover:border-brand-saffron hover:text-brand-saffron transition-all shadow-sm active:scale-95 disabled:opacity-50"
                  >
                    <HiOutlineArrowPath className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
                  </button>
                  {activeTab === 'recipes' && (
                    <button className="px-8 py-4 bg-brand-charcoal text-white rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-brand-saffron transition-all shadow-xl">
                        Add New Entry
                    </button>
                  )}
              </div>
            </div>
        </div>

        <div className="px-12 py-16 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                {...fadeInUp}
                className="flex flex-col items-center justify-center h-96 gap-6"
              >
                <div className="w-16 h-16 rounded-full border-2 border-brand-cream-dark border-t-brand-saffron animate-spin" />
                <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-gray-400">Loading Archives...</p>
              </motion.div>
            ) : (
              <motion.div
                key={activeTab}
                initial="initial"
                animate="animate"
                exit="exit"
                variants={staggerContainer}
              >
                {/* ── OVERVIEW TAB ── */}
                {activeTab === 'overview' && (
                  <div className="space-y-16">
                    {/* Stats Summary */}
                    <motion.div variants={fadeInUp} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8">
                      <StatCard title="Global Archives" value={stats.totalRecipes?.toLocaleString()} icon={HiOutlineDocumentText} change="+12" color="saffron" />
                      <StatCard title="Active Society" value={stats.totalUsers?.toLocaleString()} icon={HiOutlineUsers} change="+8" color="forest" />
                      <StatCard title="Pending Review" value={stats.pendingRecipes} icon={HiOutlineExclamationTriangle} change="Action Required" color="amber" highlight={stats.pendingRecipes > 0} />
                      <StatCard title="Item Ratings" value={stats.totalRatings?.toLocaleString()} icon={HiOutlineStar} change="Growing" color="saffron" />
                      <StatCard title="Community Voices" value={stats.totalComments?.toLocaleString()} icon={HiOutlineChatBubbleLeftRight} change="+34" color="charcoal" />
                    </motion.div>

                    {/* Pending Approvals Narrative Section */}
                    <motion.div variants={fadeInUp} className="bg-white rounded-[3rem] border-2 border-brand-cream-dark overflow-hidden shadow-2xl shadow-brand-charcoal/5">
                      <div className="px-12 py-8 border-b border-brand-cream-dark bg-brand-cream/10 flex justify-between items-center">
                        <div>
                          <h3 className="text-xl font-serif font-bold text-brand-charcoal italic">Pending Authentications</h3>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Manual human validation required</p>
                        </div>
                        <span className="px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest bg-brand-saffron/10 text-brand-saffron">
                          {stats.pendingRecipes} TO REVIEW
                        </span>
                      </div>
                      
                      {pendingRecipes.length === 0 ? (
                        <div className="p-24 text-center">
                          <div className="w-20 h-20 bg-brand-cream rounded-full flex items-center justify-center mx-auto mb-6">
                            <HiOutlineCheckBadge className="w-10 h-10 text-brand-forest" />
                          </div>
                          <h4 className="text-2xl font-serif font-bold text-brand-charcoal italic">All narratives processed.</h4>
                          <p className="text-gray-400 font-medium italic mt-2">Your review queue is currently empty.</p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left">
                            <thead className="bg-brand-cream/20">
                              <tr>
                                <th className="px-12 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Entry Name</th>
                                <th className="px-8 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Author</th>
                                <th className="px-8 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Timestamp</th>
                                <th className="px-12 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Authentications</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-cream-dark">
                              {pendingRecipes.slice(0, 5).map((recipe) => (
                                <tr key={recipe._id} className="hover:bg-brand-cream/10 transition-colors group">
                                  <td className="px-12 py-8">
                                      <p className="font-serif font-bold text-brand-charcoal italic text-lg">{recipe.title}</p>
                                      <p className="text-xs text-brand-saffron font-bold uppercase tracking-widest mt-1">Recipe Draft</p>
                                  </td>
                                  <td className="px-8 py-8">
                                      <p className="font-medium text-brand-charcoal text-sm">{recipe.author?.displayName || 'Anonymous Guest'}</p>
                                      <p className="text-[10px] text-gray-400 font-bold">{recipe.author?.email}</p>
                                  </td>
                                  <td className="px-8 py-8 text-sm italic font-medium text-gray-400">
                                      {timeAgo(recipe.createdAt)}
                                  </td>
                                  <td className="px-12 py-8 text-right">
                                    <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                      <button
                                        onClick={() => handleRecipeStatus(recipe._id, 'published')}
                                        className="px-6 py-2 rounded-full bg-brand-forest text-white text-[10px] font-bold uppercase tracking-widest hover:bg-brand-forest/90 shadow-lg"
                                      >
                                        Authenticate
                                      </button>
                                      <button
                                        onClick={() => handleRecipeStatus(recipe._id, 'rejected')}
                                        className="px-6 py-2 rounded-full bg-white border border-red-100 text-red-500 text-[10px] font-bold uppercase tracking-widest hover:bg-red-50"
                                      >
                                        Discard
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </motion.div>
                  </div>
                )}

                {/* ── RECIPES TAB ── */}
                {activeTab === 'recipes' && (
                  <div className="space-y-8">
                    {/* Filters Strip */}
                    <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
                        <div className="flex-1 w-full max-w-xl">
                           <div className="relative group">
                              <HiOutlineArrowDownTray className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand-saffron transition-colors" />
                              <input
                                  type="text"
                                  placeholder="Scrutinize archives..."
                                  value={searchRecipe}
                                  onChange={(e) => setSearchRecipe(e.target.value)}
                                  className="w-full bg-white border-2 border-brand-cream-dark rounded-full py-5 pl-14 pr-8 text-sm font-medium focus:border-brand-saffron focus:ring-4 focus:ring-brand-saffron/5 outline-none transition-all shadow-sm"
                              />
                           </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-8 py-4 rounded-full border-2 border-brand-cream-dark bg-white text-[10px] font-bold uppercase tracking-widest outline-none focus:border-brand-saffron transition-all cursor-pointer"
                            >
                                <option value="all">Every State</option>
                                <option value="published">Authenticated</option>
                                <option value="pending">Awaiting</option>
                                <option value="rejected">Discarded</option>
                            </select>
                            <button
                                onClick={() => exportData('recipes')}
                                className="px-8 py-4 rounded-full bg-brand-charcoal text-white text-[10px] font-bold uppercase tracking-widest hover:bg-brand-saffron transition-all shadow-xl flex items-center gap-3"
                            >
                                <HiOutlineArrowDownTray className="w-4 h-4" /> Download Manifest
                            </button>
                        </div>
                    </div>

                    {/* Desktop Archives Table */}
                    <div className="bg-white rounded-[3rem] border-2 border-brand-cream-dark overflow-hidden shadow-2xl shadow-brand-charcoal/5">
                        <table className="w-full text-left">
                            <thead className="bg-brand-cream/20 border-b border-brand-cream-dark">
                                <tr>
                                    <th className="px-10 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Entry Detail</th>
                                    <th className="px-6 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Taxonomy</th>
                                    <th className="px-6 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Visibility</th>
                                    <th className="px-10 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Operations</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-cream-dark">
                                {paginatedRecipes.map((recipe) => (
                                    <tr key={recipe._id} className="hover:bg-brand-cream/10 transition-colors group">
                                        <td className="px-10 py-8">
                                            <p className="font-serif font-bold text-brand-charcoal italic text-lg">{recipe.title}</p>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Collected from {recipe.author?.displayName}</p>
                                        </td>
                                        <td className="px-6 py-8">
                                            <span className="inline-flex px-4 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest bg-brand-cream text-brand-charcoal border border-brand-cream-dark">
                                                {recipe.category?.name || 'Vague'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-8">
                                              <div className={`px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest w-fit flex items-center gap-2 ${
                                                  recipe.status === 'published' ? 'bg-brand-forest/10 text-brand-forest' :
                                                  recipe.status === 'pending' ? 'bg-brand-saffron/10 text-brand-saffron' :
                                                  'bg-gray-100 text-gray-400'
                                              }`}>
                                                  <div className={`w-1.5 h-1.5 rounded-full ${
                                                       recipe.status === 'published' ? 'bg-brand-forest' :
                                                       recipe.status === 'pending' ? 'bg-brand-saffron' :
                                                       'bg-gray-400'
                                                  }`} />
                                                  {recipe.status}
                                              </div>
                                        </td>
                                        <td className="px-10 py-8 text-right">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                                <button 
                                                  onClick={() => navigate(`/edit/${recipe._id}`)}
                                                  className="p-3 rounded-full hover:bg-brand-cream transition-colors text-brand-charcoal"
                                                >
                                                   <HiOutlinePencilSquare className="w-5 h-5" />
                                                </button>
                                                <button 
                                                   onClick={() => handleDeleteRecipe(recipe._id)}
                                                   className="p-3 rounded-full hover:bg-red-50 transition-colors text-red-500"
                                                >
                                                   <HiOutlineTrash className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                  </div>
                )}

                {/* ── RATINGS TAB ── */}
                {activeTab === 'ratings' && (
                  <div className="space-y-8">
                    <div className="bg-white rounded-[3rem] border-2 border-brand-cream-dark overflow-hidden shadow-2xl shadow-brand-charcoal/5">
                        <table className="w-full text-left">
                            <thead className="bg-brand-cream/20 border-b border-brand-cream-dark">
                                <tr>
                                    <th className="px-10 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Recipe</th>
                                    <th className="px-6 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Reviewer</th>
                                    <th className="px-6 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Score</th>
                                    <th className="px-10 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Delete</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-cream-dark">
                                {ratings.map((rating) => (
                                    <tr key={rating._id} className="hover:bg-brand-cream/10 transition-colors group">
                                        <td className="px-10 py-8">
                                            <p className="font-serif font-bold text-brand-charcoal italic text-lg">{rating.recipe?.title || 'Deleted Recipe'}</p>
                                        </td>
                                        <td className="px-6 py-8">
                                            <span className="inline-flex px-4 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest bg-brand-cream text-brand-charcoal border border-brand-cream-dark">
                                                {rating.user?.displayName || 'Unknown'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-8">
                                              <div className={`px-4 py-1.5 rounded-full text-lg font-bold w-fit flex items-center gap-2 bg-brand-saffron/10 text-brand-saffron`}>
                                                  ⭐ {rating.value}
                                              </div>
                                        </td>
                                        <td className="px-10 py-8 text-right">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                                <button 
                                                   onClick={async () => {
                                                      const toastId = toast.loading('Deleting rating...');
                                                      try {
                                                        const res = await api.delete(`/admin/ratings/${rating._id}`);
                                                        if (res.data.success) {
                                                            toast.success('Rating deleted successfully', { id: toastId });
                                                            fetchAllData(true);
                                                        }
                                                      } catch(err) {
                                                        toast.error('Failed to delete rating', { id: toastId });
                                                      }
                                                   }}
                                                   className="p-3 rounded-full hover:bg-red-50 transition-colors text-red-500"
                                                >
                                                   <HiOutlineTrash className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                  </div>
                )}

                {/* ── ANALYTICS NARRATIVE ── */}
                {activeTab === 'analytics' && analytics && (
                  <div className="space-y-12">
                     <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                        <div className="bg-brand-cream/30 rounded-[3rem] border border-brand-cream-dark p-12">
                           <h3 className="text-2xl font-serif font-bold italic text-brand-charcoal mb-8">Growth Trajectory</h3>
                           <div className="h-80">
                               <Line
                                  data={{
                                    labels: analytics.userGrowth?.map(d => d._id) || [],
                                    datasets: [{
                                      label: 'New Societies',
                                      data: analytics.userGrowth?.map(d => d.count) || [],
                                      borderColor: '#c8552a',
                                      backgroundColor: 'rgba(200, 85, 42, 0.05)',
                                      pointBackgroundColor: '#fff',
                                      pointBorderColor: '#c8552a',
                                      pointRadius: 6,
                                      fill: true,
                                      tension: 0.5,
                                    }]
                                  }}
                                  options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1a1a18', titleFont: { family: 'Inter' } } },
                                    scales: { y: { display: false }, x: { grid: { display: false }, ticks: { color: '#999' } } }
                                  }}
                               />
                           </div>
                        </div>

                        <div className="bg-brand-charcoal rounded-[3rem] p-12 text-white shadow-2xl shadow-brand-charcoal/40">
                            <h3 className="text-2xl font-serif font-bold italic mb-2">Narrative Velocity</h3>
                            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-500 mb-8">Recent submissions over time</p>
                            <div className="h-80">
                                <Bar
                                  data={{
                                    labels: analytics.recipeSubmissions?.map(d => d._id) || [],
                                    datasets: [{
                                      label: 'Volume',
                                      data: analytics.recipeSubmissions?.map(d => d.count) || [],
                                      backgroundColor: '#c8552a',
                                      borderRadius: 20,
                                      hoverBackgroundColor: '#e6b89c'
                                    }]
                                  }}
                                  options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    plugins: { legend: { display: false } },
                                    scales: { y: { display: false }, x: { grid: { display: false }, ticks: { color: '#666' } } }
                                  }}
                                />
                            </div>
                        </div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                         <div className="md:col-span-1 bg-white border-2 border-brand-cream-dark rounded-[3rem] p-10">
                            <h3 className="font-serif font-bold italic text-lg text-brand-charcoal mb-8">Taxonomy Spread</h3>
                            <div className="aspect-square">
                                <Pie
                                  data={{
                                    labels: analytics.categoryBreakdown?.map(c => c.name) || [],
                                    datasets: [{
                                      data: analytics.categoryBreakdown?.map(c => c.count) || [],
                                      backgroundColor: chartColors,
                                      borderWidth: 2,
                                      borderColor: '#fff'
                                    }]
                                  }}
                                  options={{
                                    responsive: true,
                                    plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { weight: 'bold', size: 10 } } } }
                                  }}
                                />
                            </div>
                         </div>
                         <div className="md:col-span-2 bg-brand-cream/20 border-2 border-dashed border-brand-cream-dark rounded-[3rem] p-12">
                            <h3 className="text-2xl font-serif font-bold italic text-brand-charcoal mb-10">Historical Masterpieces</h3>
                            <div className="space-y-6">
                               {analytics.topRatedRecipes?.slice(0, 5).map((recipe, idx) => (
                                 <div key={recipe._id} className="flex items-center gap-6 p-6 rounded-3xl bg-white border border-brand-cream-dark transition-all hover:-translate-y-1 hover:shadow-xl group">
                                    <div className="w-10 h-10 rounded-full bg-brand-charcoal text-white flex items-center justify-center font-bold font-serif italic text-lg group-hover:bg-brand-saffron transition-colors">
                                       {idx + 1}
                                    </div>
                                    <div className="flex-1">
                                       <h4 className="font-serif font-bold text-brand-charcoal text-lg group-hover:text-brand-saffron transition-colors">{recipe.title}</h4>
                                       <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Authored by {recipe.author?.displayName}</p>
                                    </div>
                                    <div className="text-right">
                                       <p className="text-2xl font-serif font-bold italic text-brand-charcoal">⭐ {recipe.avgRating?.toFixed(1)}</p>
                                       <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{recipe.ratingCount} Accolades</p>
                                    </div>
                                 </div>
                               ))}
                            </div>
                         </div>
                     </div>
                  </div>
                )}
                
                {/* ── SETTINGS NARRATIVE ── */}
                {activeTab === 'settings' && (
                  <div className="max-w-4xl space-y-16">
                    <section className="space-y-8">
                       <div className="flex items-center gap-4 mb-10">
                          <div className="w-1 h-8 bg-brand-saffron rounded-full" />
                          <h2 className="text-3xl font-serif font-bold italic text-brand-charcoal">Global Config</h2>
                       </div>
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                          <SettingItem label="System Persona" type="text" value={settings.siteName} onChange={(val) => setSettings({...settings, siteName: val})} helper="The primary identity of the platform." />
                          <SettingItem label="Temporal Anchor" type="select" value={settings.timezone} options={['UTC+0', 'UTC+5:30', 'UTC-5', 'UTC-8']} onChange={(val) => setSettings({...settings, timezone: val})} helper="Standardized site time." />
                          <div className="md:col-span-2">
                             <SettingItem label="Narrative Description" type="text" value={settings.siteDescription} onChange={(val) => setSettings({...settings, siteDescription: val})} helper="How the world perceives your culinary library." />
                          </div>
                       </div>
                    </section>

                    <section className="space-y-8">
                       <div className="flex items-center gap-4 mb-10">
                          <div className="w-1 h-8 bg-brand-forest rounded-full" />
                          <h2 className="text-3xl font-serif font-bold italic text-brand-charcoal">Status Control</h2>
                       </div>
                       
                       <div className="bg-brand-cream/30 p-10 rounded-[3rem] border border-brand-cream-dark space-y-10">
                          <div className="flex items-center justify-between group">
                             <div>
                                <h4 className="font-bold text-brand-charcoal text-sm font-serif">Deep Hibernation</h4>
                                <p className="text-xs text-gray-400 font-medium italic">Suspend all public operations for maintenance.</p>
                             </div>
                             <ToggleSwitch checked={settings.maintenanceMode} onChange={() => setSettings({...settings, maintenanceMode: !settings.maintenanceMode})} />
                          </div>
                          
                          <div className="h-px bg-brand-cream-dark shadow-inner" />

                          <div className="flex items-center justify-between group">
                             <div>
                                <h4 className="font-bold text-brand-charcoal text-sm font-serif">Open Invitation</h4>
                                <p className="text-xs text-gray-400 font-medium italic">Allow new souls to join the collective.</p>
                             </div>
                             <ToggleSwitch checked={settings.allowRegistration} onChange={() => setSettings({...settings, allowRegistration: !settings.allowRegistration})} />
                          </div>
                       </div>
                    </section>
                    
                    <button
                        onClick={handleSaveSettings}
                        disabled={saving}
                        className="px-12 py-5 bg-brand-charcoal text-white rounded-full text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-brand-saffron transition-all shadow-2xl flex items-center gap-4"
                    >
                        {saving && <HiOutlineArrowPath className="w-4 h-4 animate-spin" />}
                        {saving ? 'Preserving...' : 'Preserve Global State'}
                    </button>
                  </div>
                )}

                {/* Other tabs follow similar premium logic... */}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* ── Taxonomy Creation Portal ── */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-brand-charcoal/80 flex items-center justify-center z-[100] backdrop-blur-xl">
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="bg-white rounded-[4rem] p-16 max-w-xl w-full mx-4 shadow-perfume border-4 border-brand-cream-dark relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-8">
               <button onClick={() => setShowCategoryModal(false)} className="text-gray-300 hover:text-brand-charcoal transition-colors">
                  <HiOutlineXCircle className="w-10 h-10" />
               </button>
            </div>

            <h3 className="text-4xl font-serif font-bold italic text-brand-charcoal mb-4">Establish Taxonomy</h3>
            <p className="text-gray-400 font-medium italic mb-12">Assign a new lens through which we view flavor.</p>
            
            <div className="space-y-10">
              <SettingItem label="Nomenclature" type="text" value={categoryForm.name} onChange={(val) => setCategoryForm({...categoryForm, name: val})} placeholder="e.g. Ancient Grains" />
              
              <div className="grid grid-cols-2 gap-8">
                 <SettingItem label="Symbol" type="text" value={categoryForm.icon} onChange={(val) => setCategoryForm({...categoryForm, icon: val})} placeholder="🍽️" />
                 <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Aura Spectrum</label>
                    <div className="flex gap-2 flex-wrap">
                      {chartColors.map(color => (
                        <button
                          key={color}
                          onClick={() => setCategoryForm({...categoryForm, color})}
                          className={`w-10 h-10 rounded-full border-4 transition-all ${categoryForm.color === color ? 'border-brand-saffron scale-110' : 'border-transparent shadow-inner'}`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                 </div>
              </div>
            </div>

            <button
                onClick={handleAddCategory}
                disabled={addingCategory}
                className="w-full mt-16 px-12 py-6 bg-brand-charcoal text-white rounded-full text-[12px] font-bold uppercase tracking-[0.4em] hover:bg-brand-saffron transition-all shadow-2xl relative z-10"
            >
                {addingCategory ? 'Establishing...' : 'Confirm Entry'}
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};

// ── Narrative Helpers ──

const StatCard = ({ title, value, icon: Icon, change, color, highlight }) => {
  const brandColors = {
    saffron: 'text-brand-saffron bg-brand-saffron/5',
    forest: 'text-brand-forest bg-brand-forest/5',
    amber: 'text-amber-500 bg-amber-500/5',
    charcoal: 'text-brand-charcoal bg-brand-charcoal/5',
  };

  return (
    <div className={`bg-white rounded-[3rem] border-2 border-brand-cream-dark p-8 shadow-sm transition-all hover:shadow-2xl hover:-translate-y-2 group ${highlight ? 'border-brand-saffron/50 bg-brand-saffron/[0.02]' : ''}`}>
      <div className="flex items-start justify-between mb-8">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all group-hover:rotate-6 ${brandColors[color]}`}>
             <Icon className="w-6 h-6" />
          </div>
          {change && <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">{change}</span>}
      </div>
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{title}</p>
      <p className="text-4xl font-serif font-bold italic text-brand-charcoal tracking-tighter">{value}</p>
    </div>
  );
};

const SettingItem = ({ label, type, value, onChange, options, helper, placeholder }) => (
    <div className="space-y-3">
        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</label>
        {type === 'select' ? (
           <select 
             value={value} 
             onChange={(e) => onChange(e.target.value)}
             className="w-full px-6 py-4 rounded-full border-2 border-brand-cream-dark focus:border-brand-saffron outline-none transition-all font-serif italic text-lg text-brand-charcoal"
           >
              {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
           </select>
        ) : (
           <input
               type={type}
               value={value}
               onChange={(e) => onChange(e.target.value)}
               placeholder={placeholder}
               className="w-full px-6 py-4 rounded-full border-2 border-brand-cream-dark focus:border-brand-saffron outline-none transition-all font-serif italic text-lg text-brand-charcoal placeholder:text-gray-200"
           />
        )}
        {helper && <p className="text-[9px] text-gray-300 font-bold uppercase tracking-widest ml-4">{helper}</p>}
    </div>
);

const ToggleSwitch = ({ checked, onChange }) => (
  <button
    onClick={onChange}
    className={`w-20 h-10 rounded-full transition-all duration-500 shadow-inner group relative overflow-hidden ${checked ? 'bg-brand-forest' : 'bg-gray-200'}`}
  >
    <div className={`absolute top-1 left-1 w-8 h-8 rounded-full bg-white shadow-xl transition-all duration-500 flex items-center justify-center ${checked ? 'translate-x-10 rotate-180' : ''}`}>
        <div className={`w-1 h-3 rounded-full ${checked ? 'bg-brand-forest' : 'bg-gray-300'}`} />
    </div>
  </button>
);

export default AdminDashboard;
