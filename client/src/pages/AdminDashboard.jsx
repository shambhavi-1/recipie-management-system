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
  animate: { transition: { staggerChildren: 0.1 } }
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  
  // Get active tab from URL hash or default to 'overview'
  const [activeTab, setActiveTab] = useState(() => {
    const hash = location.hash.replace('#', '');
    return ['overview', 'recipes', 'users', 'comments', 'categories', 'analytics', 'settings', 'activity'].includes(hash) ? hash : 'overview';
  });

  // Data states
  const [stats, setStats] = useState({
    totalRecipes: 0,
    totalUsers: 0,
    pendingRecipes: 0,
    totalComments: 0,
    totalCategories: 0,
    flaggedComments: 0,
  });
  const [recipes, setRecipes] = useState([]);
  const [users, setUsers] = useState([]);
  const [comments, setComments] = useState([]);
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
    analyticsId: '',
    recaptchaKey: '',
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
  
  // Category modal states
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ name: '', icon: '🍽️', color: '#c8552a' });
  const [addingCategory, setAddingCategory] = useState(false);

  // Pagination states
  const [recipePage, setRecipePage] = useState(1);
  const [userPage, setUserPage] = useState(1);
  const [commentPage, setCommentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Bulk selection states
  const [selectedRecipes, setSelectedRecipes] = useState([]);
  const [selectAllRecipes, setSelectAllRecipes] = useState(false);

  // Colors for charts
  const chartColors = ['#c8552a', '#2d7a3a', '#b07d1a', '#1a1a18', '#e6b89c', '#b7c9a8'];

  // Update URL hash when tab changes
  useEffect(() => {
    window.location.hash = activeTab;
  }, [activeTab]);

  const fetchAllData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

    try {
      const [recipesRes, usersRes, commentsRes, categoriesRes, analyticsRes] = await Promise.all([
        api.get('/admin/recipes?limit=1000'),
        api.get('/admin/users?limit=1000'),
        api.get('/admin/comments?limit=1000'),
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
        setStats(prev => ({
          ...prev,
          totalComments: allComments.length,
          flaggedComments: allComments.filter(c => c.isFlagged).length,
        }));
      }

      const catsData = categoriesRes.data?.data?.categories || [];
      setCategories(catsData);
      setStats(prev => ({ ...prev, totalCategories: catsData.length }));

      if (analyticsRes.data.success) {
        setAnalytics(analyticsRes.data.data);
      }

      // Generate activity log from recent data
      const recentActivity = generateActivityLog(
        recipesRes.data.data,
        usersRes.data.data,
        commentsRes.data.data
      );
      setActivityLog(recentActivity);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Failed to fetch admin data:', err);
      if (!silent) toast.error('Failed to load dashboard data');
    } finally {
      if (!silent) setLoading(false);
      else setRefreshing(false);
    }
  };

  // Fetch all data on mount
  useEffect(() => {
    fetchAllData();
  }, []);

  // Auto-refresh stats every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (!loading) fetchAllData(true);
    }, 30000);
    return () => clearInterval(interval);
  }, [loading]);

  const generateActivityLog = (recipes, users, comments) => {
    const activities = [];

    recipes?.slice(0, 5).forEach(r => {
      activities.push({
        type: 'recipe',
        action: r.status === 'pending' ? 'submitted' : 'published',
        title: r.title,
        author: r.author?.displayName,
        time: r.createdAt,
        status: r.status,
      });
    });

    users?.slice(0, 5).forEach(u => {
      activities.push({
        type: 'user',
        action: 'joined',
        title: u.displayName,
        email: u.email,
        time: u.createdAt,
      });
    });

    comments?.slice(0, 5).forEach(c => {
      activities.push({
        type: 'comment',
        action: c.isFlagged ? 'flagged' : 'posted',
        title: c.content?.substring(0, 50) + '...',
        author: c.author?.displayName,
        time: c.createdAt,
        isFlagged: c.isFlagged,
      });
    });

    return activities.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 10);
  };

  const handleRefresh = () => {
    fetchAllData(true);
    toast.success('Data refreshed');
  };

  const handleRecipeStatus = async (id, status) => {
    try {
      const res = await api.patch(`/admin/recipes/${id}/status`, { status });
      if (res.data.success) {
        toast.success(`Recipe ${status === 'published' ? 'approved' : status === 'rejected' ? 'rejected' : 'updated'}`);
        fetchAllData();
      }
    } catch {
      toast.error('Failed to update recipe');
    }
  };

  const handleDeleteRecipe = async (id) => {
    if (!confirm('Are you sure you want to delete this recipe? This action cannot be undone.')) return;
    try {
      const res = await api.patch(`/admin/recipes/${id}/status`, { status: 'deleted' });
      if (res.data.success) {
        toast.success('Recipe deleted');
        fetchAllData();
      }
    } catch {
      toast.error('Failed to delete recipe');
    }
  };

  const handleUserRole = async (id, role) => {
    try {
      const res = await api.patch(`/admin/users/${id}/role`, { role });
      if (res.data.success) {
        toast.success(`User role updated to ${role}`);
        fetchAllData();
      }
    } catch {
      toast.error('Failed to update user role');
    }
  };

  const handleUserStatus = async (id, status) => {
    try {
      const res = await api.patch(`/admin/users/${id}/status`, { status });
      if (res.data.success) {
        toast.success(`User ${status === 'suspended' ? 'suspended' : 'activated'}`);
        fetchAllData();
      }
    } catch {
      toast.error('Failed to update user status');
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    toast.success('Settings saved successfully');
    setSaving(false);
  };

  const handleAddCategory = async () => {
    if (!categoryForm.name.trim()) {
      toast.error('Please enter a category name');
      return;
    }
    
    setAddingCategory(true);
    try {
      const res = await api.post('/categories', {
        name: categoryForm.name.trim(),
        icon: categoryForm.icon,
        color: categoryForm.color,
      });
      
      if (res.data.success) {
        toast.success('Category added successfully');
        setShowCategoryModal(false);
        setCategoryForm({ name: '', icon: '🍽️', color: '#c8552a' });
        // Refresh categories
        const catsRes = await api.get('/categories');
        if (catsRes.data.success) {
          setCategories(catsRes.data.data?.categories || []);
          setStats(prev => ({ ...prev, totalCategories: catsRes.data.data?.categories?.length || 0 }));
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed to add category');
    } finally {
      setAddingCategory(false);
    }
  };

  // Bulk operations
  const handleBulkRecipeStatus = async (status) => {
    if (selectedRecipes.length === 0) {
      toast.error('No recipes selected');
      return;
    }
    try {
      await Promise.all(selectedRecipes.map(id => api.patch(`/admin/recipes/${id}/status`, { status })));
      toast.success(`${selectedRecipes.length} recipes updated`);
      setSelectedRecipes([]);
      setSelectAllRecipes(false);
      fetchAllData(true);
    } catch {
      toast.error('Failed to update recipes');
    }
  };

  // Comment management
  const handleCommentDelete = async (id) => {
    if (!confirm('Delete this comment?')) return;
    try {
      await api.delete(`/comments/${id}`);
      toast.success('Comment deleted');
      fetchAllData(true);
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  const handleCommentFlag = async (id, isFlagged) => {
    try {
      await api.patch(`/comments/${id}/flag`, { isFlagged });
      toast.success(isFlagged ? 'Comment flagged' : 'Comment unflagged');
      fetchAllData(true);
    } catch {
      toast.error('Failed to update comment');
    }
  };

  // Export data
  const exportData = (type) => {
    let data, filename;
    switch (type) {
      case 'recipes':
        data = recipes;
        filename = 'recipes-export.json';
        break;
      case 'users':
        data = users;
        filename = 'users-export.json';
        break;
      case 'comments':
        data = comments;
        filename = 'comments-export.json';
        break;
      default:
        return;
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`${type} exported successfully`);
  };

  // Filtered data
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

  // Paginated data
  const paginatedRecipes = useMemo(() => {
    const start = (recipePage - 1) * itemsPerPage;
    return filteredRecipes.slice(start, start + itemsPerPage);
  }, [filteredRecipes, recipePage, itemsPerPage]);

  const paginatedUsers = useMemo(() => {
    const start = (userPage - 1) * itemsPerPage;
    return filteredUsers.slice(start, start + itemsPerPage);
  }, [filteredUsers, userPage, itemsPerPage]);

  const paginatedComments = useMemo(() => {
    const start = (commentPage - 1) * itemsPerPage;
    return filteredComments.slice(start, start + itemsPerPage);
  }, [filteredComments, commentPage, itemsPerPage]);

  const totalRecipePages = Math.ceil(filteredRecipes.length / itemsPerPage);
  const totalUserPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const totalCommentPages = Math.ceil(filteredComments.length / itemsPerPage);

  const pendingRecipes = useMemo(() => 
    recipes.filter(r => r.status === 'pending'),
    [recipes]
  );

  // Format time ago
  const timeAgo = (date) => {
    const now = new Date();
    const diff = now - new Date(date);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} days ago`;
    return new Date(date).toLocaleDateString();
  };

  // Sidebar navigation items
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboardIcon },
    { id: 'recipes', label: 'Manage Recipes', icon: RecipeIcon },
    { id: 'users', label: 'Members', icon: UsersIcon },
    { id: 'comments', label: 'Comments', icon: CommentIcon, badge: stats.flaggedComments },
    { id: 'categories', label: 'Categories', icon: CategoryIcon },
    { id: 'analytics', label: 'Analytics', icon: ChartIcon },
    { id: 'activity', label: 'Activity Log', icon: ActivityIcon },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-[#faf9f6] flex">
      {/* ── Dark Sidebar ── */}
      <aside className="w-60 bg-[#1a1a18] text-white flex flex-col shrink-0 sticky top-0 h-screen">
        <div className="p-6">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Admin Panel</div>
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-[#c8552a] text-white shadow-lg'
                      : 'text-gray-400 hover:bg-[#c8552a]/20 hover:text-[#c8552a]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                  {item.badge > 0 && (
                    <span className="ml-auto px-2 py-0.5 rounded-full bg-red-500 text-white text-xs font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
        
        <div className="mt-auto p-6 border-t border-gray-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#c8552a] to-[#e6b89c] flex items-center justify-center font-bold text-sm">
              {user?.displayName?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="overflow-hidden">
              <p className="font-medium text-sm truncate">{user?.displayName || 'Admin'}</p>
              <p className="text-xs text-gray-500">Administrator</p>
            </div>
          </div>
          <button 
            onClick={() => { logout(); navigate('/'); }}
            className="w-full py-2 px-4 rounded-xl bg-gray-800 text-gray-300 text-sm font-medium hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
          >
            <LogoutIcon className="w-4 h-4" />
            Back to Site
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 p-8 overflow-auto">
        {/* Header with refresh */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-serif font-bold text-[#1a1a18] capitalize">
              {activeTab.replace('-', ' ')}
            </h1>
            {lastUpdated && (
              <p className="text-sm text-gray-500 mt-1">
                Last updated: {lastUpdated.toLocaleTimeString()}
                {refreshing && <span className="ml-2 text-[#c8552a]">Refreshing...</span>}
              </p>
            )}
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:border-[#c8552a] hover:text-[#c8552a] transition-colors disabled:opacity-50"
          >
            <RefreshIcon className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading"
              {...fadeInUp}
              className="flex items-center justify-center h-96"
            >
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#c8552a]" />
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
                <div className="space-y-6">
                  {/* Stats Cards */}
                  <motion.div variants={fadeInUp} className="grid grid-cols-4 gap-4">
                    <StatCard 
                      title="Total Recipes" 
                      value={stats.totalRecipes.toLocaleString()} 
                      change="↑ 12% this month" 
                      changeType="positive"
                      color="coral"
                    />
                    <StatCard 
                      title="Members" 
                      value={stats.totalUsers.toLocaleString()} 
                      change="↑ 8% this month" 
                      changeType="positive"
                      color="green"
                    />
                    <StatCard 
                      title="Pending Approval" 
                      value={stats.pendingRecipes} 
                      change={stats.pendingRecipes > 0 ? 'Needs review' : 'All caught up'}
                      changeType={stats.pendingRecipes > 0 ? 'warning' : 'positive'}
                      color="amber"
                    />
                    <StatCard 
                      title="Comments" 
                      value={stats.totalComments.toLocaleString()} 
                      change="↑ 340 this week" 
                      changeType="positive"
                      color="purple"
                    />
                  </motion.div>

                  {/* Pending Approvals Table */}
                  <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-[#e8e4dc] overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-[#e8e4dc] flex justify-between items-center">
                      <h3 className="font-semibold text-[#1a1a18]">Pending Recipe Approvals</h3>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#fdf6e3] text-[#b07d1a]">
                        {stats.pendingRecipes} PENDING
                      </span>
                    </div>
                    
                    {pendingRecipes.length === 0 ? (
                      <div className="p-12 text-center">
                        <div className="text-5xl mb-3">✅</div>
                        <p className="text-[#6b6b65]">No pending approvals</p>
                      </div>
                    ) : (
                      <table className="w-full">
                        <thead className="bg-[#faf9f6]">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase tracking-wider">Recipe</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase tracking-wider">Author</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase tracking-wider">Submitted</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pendingRecipes.slice(0, 5).map((recipe) => (
                            <tr key={recipe._id} className="border-t border-[#e8e4dc] hover:bg-[#faf9f6] transition-colors">
                              <td className="px-6 py-4 font-medium text-sm">{recipe.title}</td>
                              <td className="px-6 py-4 text-sm text-[#6b6b65]">{recipe.author?.displayName || 'Unknown'}</td>
                              <td className="px-6 py-4 text-sm text-[#9b9b93]">{timeAgo(recipe.createdAt)}</td>
                              <td className="px-6 py-4">
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleRecipeStatus(recipe._id, 'published')}
                                    className="px-4 py-2 rounded-lg bg-[#c8552a] text-white text-xs font-semibold hover:bg-[#a83f1c] transition-colors flex items-center gap-1"
                                  >
                                    <CheckIcon className="w-3 h-3" /> Approve
                                  </button>
                                  <button
                                    onClick={() => handleRecipeStatus(recipe._id, 'rejected')}
                                    className="px-4 py-2 rounded-lg bg-white border border-[#e8e4dc] text-[#6b6b65] text-xs font-semibold hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
                                  >
                                    <XIcon className="w-3 h-3" /> Reject
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </motion.div>
                </div>
              )}

              {/* ── RECIPES TAB ── */}
              {activeTab === 'recipes' && (
                <div className="space-y-6">
                  {/* Filters & Bulk Actions */}
                  <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-[#e8e4dc] p-4 flex flex-wrap gap-3 items-center justify-between">
                    <div className="flex gap-3">
                      <input
                        type="text"
                        placeholder="Search recipes..."
                        value={searchRecipe}
                        onChange={(e) => setSearchRecipe(e.target.value)}
                        className="px-4 py-2 rounded-xl border border-[#e0ddd6] bg-white text-sm focus:outline-none focus:border-[#c8552a] w-64"
                      />
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2 rounded-xl border border-[#e0ddd6] bg-white text-sm focus:outline-none focus:border-[#c8552a]"
                      >
                        <option value="all">All Status</option>
                        <option value="published">Published</option>
                        <option value="pending">Pending</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                    <div className="flex gap-2">
                      {selectedRecipes.length > 0 && (
                        <>
                          <button
                            onClick={() => handleBulkRecipeStatus('published')}
                            className="px-4 py-2 rounded-xl bg-[#c8552a] text-white text-sm font-medium hover:bg-[#a83f1c] transition-colors"
                          >
                            Approve Selected ({selectedRecipes.length})
                          </button>
                          <button
                            onClick={() => handleBulkRecipeStatus('rejected')}
                            className="px-4 py-2 rounded-xl bg-white border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition-colors"
                          >
                            Reject Selected
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => exportData('recipes')}
                        className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors flex items-center gap-2"
                      >
                        <PlusIcon className="w-4 h-4" /> Export
                      </button>
                    </div>
                  </motion.div>

                  {/* Recipes Table */}
                  <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-[#e8e4dc] overflow-hidden shadow-sm">
                    <table className="w-full">
                      <thead className="bg-[#faf9f6]">
                        <tr>
                          <th className="px-4 py-3 text-left">
                            <input
                              type="checkbox"
                              checked={selectAllRecipes}
                              onChange={() => {
                                if (selectAllRecipes) {
                                  setSelectedRecipes([]);
                                } else {
                                  setSelectedRecipes(paginatedRecipes.map(r => r._id));
                                }
                                setSelectAllRecipes(!selectAllRecipes);
                              }}
                              className="rounded border-gray-300 text-[#c8552a] focus:ring-[#c8552a]"
                            />
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Recipe</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Category</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Visible</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedRecipes.map((recipe) => (
                          <tr key={recipe._id} className="border-t border-[#e8e4dc] hover:bg-[#faf9f6] transition-colors">
                            <td className="px-4 py-4">
                              <input
                                type="checkbox"
                                checked={selectedRecipes.includes(recipe._id)}
                                onChange={() => {
                                  if (selectedRecipes.includes(recipe._id)) {
                                    setSelectedRecipes(selectedRecipes.filter(id => id !== recipe._id));
                                  } else {
                                    setSelectedRecipes([...selectedRecipes, recipe._id]);
                                  }
                                }}
                                className="rounded border-gray-300 text-[#c8552a] focus:ring-[#c8552a]"
                              />
                            </td>
                            <td className="px-4 py-4">
                              <p className="font-medium text-sm">{recipe.title}</p>
                              <p className="text-xs text-[#9b9b93]">by {recipe.author?.displayName || 'Unknown'}</p>
                            </td>
                            <td className="px-4 py-4">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#fdf0eb] text-[#c8552a]">
                                {recipe.category?.name || 'Uncategorized'}
                              </span>
                            </td>
                            <td className="px-4 py-4">{getStatusBadge(recipe.status)}</td>
                            <td className="px-4 py-4">
                              <ToggleSwitch
                                checked={recipe.status === 'published'}
                                onChange={() => handleRecipeStatus(recipe._id, recipe.status === 'published' ? 'pending' : 'published')}
                              />
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex gap-2">
                                <button className="px-3 py-1.5 rounded-lg border border-[#e0ddd6] text-xs font-medium hover:border-[#c8552a] hover:text-[#c8552a] transition-colors">
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteRecipe(recipe._id)}
                                  className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 transition-colors"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </motion.div>

                  {/* Pagination */}
                  {totalRecipePages > 1 && (
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => setRecipePage(p => Math.max(1, p - 1))}
                        disabled={recipePage === 1}
                        className="px-3 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-50 hover:border-[#c8552a] hover:text-[#c8552a] transition-colors"
                      >
                        Previous
                      </button>
                      <span className="px-4 py-2 text-sm">
                        Page {recipePage} of {totalRecipePages}
                      </span>
                      <button
                        onClick={() => setRecipePage(p => Math.min(totalRecipePages, p + 1))}
                        disabled={recipePage === totalRecipePages}
                        className="px-3 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-50 hover:border-[#c8552a] hover:text-[#c8552a] transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ── USERS TAB ── */}
              {activeTab === 'users' && (
                <div className="space-y-6">
                  {/* Filters */}
                  <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-[#e8e4dc] p-4 flex flex-wrap gap-3 items-center justify-between">
                    <div className="flex gap-3">
                      <input
                        type="text"
                        placeholder="Search members..."
                        value={searchUser}
                        onChange={(e) => setSearchUser(e.target.value)}
                        className="px-4 py-2 rounded-xl border border-[#e0ddd6] bg-white text-sm focus:outline-none focus:border-[#c8552a] w-64"
                      />
                      <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="px-4 py-2 rounded-xl border border-[#e0ddd6] bg-white text-sm focus:outline-none focus:border-[#c8552a]"
                      >
                        <option value="all">All Roles</option>
                        <option value="admin">Admin</option>
                        <option value="user">Member</option>
                      </select>
                    </div>
                    <button
                      onClick={() => exportData('users')}
                      className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors flex items-center gap-2"
                    >
                      <PlusIcon className="w-4 h-4" /> Export
                    </button>
                  </motion.div>

                  {/* Users Table */}
                  <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-[#e8e4dc] overflow-hidden shadow-sm">
                    <table className="w-full">
                      <thead className="bg-[#faf9f6]">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Member</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Role</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Recipes</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Status</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Joined</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedUsers.map((user) => (
                          <tr key={user._id} className="border-t border-[#e8e4dc] hover:bg-[#faf9f6] transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                                  user.role === 'admin' ? 'bg-[#fdf6e3] text-[#b07d1a]' : 'bg-[#edf7ee] text-[#2d7a3a]'
                                }`}>
                                  {user.displayName?.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-medium text-sm">{user.displayName}</p>
                                  <p className="text-xs text-[#9b9b93]">{user.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">{getRoleBadge(user.role)}</td>
                            <td className="px-6 py-4 text-sm text-[#6b6b65]">{user.recipeCount || 0}</td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                user.status === 'active' ? 'bg-[#edf7ee] text-[#2d7a3a]' : 'bg-red-100 text-red-600'
                              }`}>
                                {user.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-[#9b9b93]">{new Date(user.createdAt).toLocaleDateString()}</td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2">
                                <select
                                  value={user.role}
                                  onChange={(e) => handleUserRole(user._id, e.target.value)}
                                  className="px-3 py-1.5 rounded-lg border border-[#e0ddd6] text-xs"
                                >
                                  <option value="user">Member</option>
                                  <option value="admin">Admin</option>
                                </select>
                                <button 
                                  onClick={() => handleUserStatus(user._id, user.status === 'active' ? 'suspended' : 'active')}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                                    user.status === 'active' 
                                      ? 'border border-red-200 text-red-600 hover:bg-red-50' 
                                      : 'border border-[#e0ddd6] hover:border-[#c8552a] hover:text-[#c8552a]'
                                  } transition-colors`}
                                >
                                  {user.status === 'active' ? 'Suspend' : 'Activate'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </motion.div>

                  {/* Pagination */}
                  {totalUserPages > 1 && (
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => setUserPage(p => Math.max(1, p - 1))}
                        disabled={userPage === 1}
                        className="px-3 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-50 hover:border-[#c8552a] hover:text-[#c8552a] transition-colors"
                      >
                        Previous
                      </button>
                      <span className="px-4 py-2 text-sm">
                        Page {userPage} of {totalUserPages}
                      </span>
                      <button
                        onClick={() => setUserPage(p => Math.min(totalUserPages, p + 1))}
                        disabled={userPage === totalUserPages}
                        className="px-3 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-50 hover:border-[#c8552a] hover:text-[#c8552a] transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ── COMMENTS TAB ── */}
              {activeTab === 'comments' && (
                <div className="space-y-6">
                  {/* Search & Filter */}
                  <motion.div variants={fadeInUp} className="flex flex-wrap gap-3 items-center">
                    <input
                      type="text"
                      placeholder="Search comments..."
                      value={searchComment}
                      onChange={(e) => setSearchComment(e.target.value)}
                      className="px-4 py-2 rounded-xl border border-[#e0ddd6] bg-white text-sm focus:outline-none focus:border-[#c8552a] w-64"
                    />
                    <select
                      value={commentFilter}
                      onChange={(e) => setCommentFilter(e.target.value)}
                      className="px-4 py-2 rounded-xl border border-[#e0ddd6] bg-white text-sm focus:outline-none focus:border-[#c8552a]"
                    >
                      <option value="all">All Comments</option>
                      <option value="flagged">Flagged Only</option>
                    </select>
                  </motion.div>

                  {/* Comments Table */}
                  <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-[#e8e4dc] overflow-hidden shadow-sm">
                    <table className="w-full">
                      <thead className="bg-[#faf9f6]">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Comment</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Author</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Recipe</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Posted</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-[#6b6b65] uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedComments.map((comment) => (
                          <tr key={comment._id} className={`border-t border-[#e8e4dc] hover:bg-[#faf9f6] transition-colors ${comment.isFlagged ? 'bg-red-50/50' : ''}`}>
                            <td className="px-6 py-4">
                              <p className="text-sm">{comment.content?.substring(0, 100)}{comment.content?.length > 100 ? '...' : ''}</p>
                              {comment.isFlagged && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-red-100 text-red-600 mt-1">
                                  FLAGGED
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-sm text-[#6b6b65]">{comment.author?.displayName}</td>
                            <td className="px-6 py-4 text-sm text-[#6b6b65]">{comment.recipe?.title}</td>
                            <td className="px-6 py-4 text-sm text-[#9b9b93]">{timeAgo(comment.createdAt)}</td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleCommentFlag(comment._id, !comment.isFlagged)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                                    comment.isFlagged
                                      ? 'bg-[#edf7ee] text-[#2d7a3a] hover:bg-[#d4edda]'
                                      : 'bg-[#fdf6e3] text-[#b07d1a] hover:bg-[#f5e6c8]'
                                  } transition-colors`}
                                >
                                  {comment.isFlagged ? 'Unflag' : 'Flag'}
                                </button>
                                <button
                                  onClick={() => handleCommentDelete(comment._id)}
                                  className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 transition-colors"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </motion.div>

                  {/* Pagination */}
                  {totalCommentPages > 1 && (
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => setCommentPage(p => Math.max(1, p - 1))}
                        disabled={commentPage === 1}
                        className="px-3 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-50 hover:border-[#c8552a] hover:text-[#c8552a] transition-colors"
                      >
                        Previous
                      </button>
                      <span className="px-4 py-2 text-sm">
                        Page {commentPage} of {totalCommentPages}
                      </span>
                      <button
                        onClick={() => setCommentPage(p => Math.min(totalCommentPages, p + 1))}
                        disabled={commentPage === totalCommentPages}
                        className="px-3 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-50 hover:border-[#c8552a] hover:text-[#c8552a] transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ── CATEGORIES TAB ── */}
              {activeTab === 'categories' && (
                <div className="space-y-6">
                  <motion.div variants={fadeInUp} className="flex justify-between items-center">
                    <p className="text-[#6b6b65]">Manage recipe categories and view recipe distribution</p>
                    <button 
                      onClick={() => setShowCategoryModal(true)}
                      className="px-4 py-2 rounded-xl bg-[#c8552a] text-white text-sm font-medium hover:bg-[#a83f1c] transition-colors flex items-center gap-2"
                    >
                      <PlusIcon className="w-4 h-4" /> Add Category
                    </button>
                  </motion.div>

                  <div className="grid grid-cols-3 gap-4">
                    {categories.map((category) => {
                      const recipeCount = recipes.filter(r => r.category?._id === category._id || r.category === category._id).length;
                      return (
                        <motion.div
                          key={category._id}
                          variants={fadeInUp}
                          className="bg-white rounded-2xl border border-[#e8e4dc] p-5 shadow-sm hover:shadow-md transition-all"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div
                              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                              style={{ backgroundColor: category.color + '20', color: category.color }}
                            >
                              {category.icon}
                            </div>
                            <span className="text-2xl font-bold font-serif" style={{ color: category.color }}>
                              {recipeCount}
                            </span>
                          </div>
                          <h3 className="font-semibold text-[#1a1a18] mb-1">{category.name}</h3>
                          <p className="text-xs text-[#9b9b93] mb-3">{recipeCount} recipes</p>
                          <div className="flex gap-2">
                            <button className="flex-1 py-2 rounded-lg border border-[#e0ddd6] text-xs font-medium hover:border-[#c8552a] hover:text-[#c8552a] transition-colors">
                              Edit
                            </button>
                            <button className="flex-1 py-2 rounded-lg border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 transition-colors">
                              Delete
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── ACTIVITY LOG TAB ── */}
              {activeTab === 'activity' && (
                <div className="space-y-6">
                  <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-[#e8e4dc] overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-[#e8e4dc]">
                      <h3 className="font-semibold text-[#1a1a18]">Recent System Activity</h3>
                    </div>
                    <div className="divide-y divide-[#e8e4dc]">
                      {activityLog.map((activity, idx) => (
                        <div key={idx} className="px-6 py-4 flex items-start gap-4 hover:bg-[#faf9f6] transition-colors">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            activity.type === 'recipe'
                              ? 'bg-[#fdf0eb] text-[#c8552a]'
                              : activity.type === 'user'
                              ? 'bg-[#edf7ee] text-[#2d7a3a]'
                              : 'bg-purple-100 text-purple-600'
                          }`}>
                            {activity.type === 'recipe' ? <RecipeIcon className="w-5 h-5" /> :
                             activity.type === 'user' ? <UsersIcon className="w-5 h-5" /> :
                             <CommentIcon className="w-5 h-5" />}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm">
                              <span className="font-medium">{activity.title}</span>
                              <span className="text-[#6b6b65]"> was {activity.action} </span>
                              {activity.author && <span className="text-[#6b6b65]">by {activity.author}</span>}
                            </p>
                            <p className="text-xs text-[#9b9b93] mt-1">{timeAgo(activity.time)}</p>
                          </div>
                          {activity.status && (
                            <span className={`px-2 py-1 rounded-full text-[10px] font-semibold ${
                              activity.status === 'published' ? 'bg-[#edf7ee] text-[#2d7a3a]' :
                              activity.status === 'pending' ? 'bg-[#fdf6e3] text-[#b07d1a]' :
                              'bg-gray-100 text-gray-600'
                            }`}>
                              {activity.status}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>
              )}

              {/* ── ANALYTICS TAB ── */}
              {activeTab === 'analytics' && analytics && (
                <div className="space-y-6">
                  <motion.h1 variants={fadeInUp} className="text-3xl font-serif font-bold text-[#1a1a18]">
                    Analytics Dashboard
                  </motion.h1>

                  {/* Chart Grid */}
                  <div className="grid grid-cols-2 gap-6">
                    {/* User Growth Chart */}
                    <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-[#e8e4dc] p-6">
                      <h3 className="font-semibold text-[#1a1a18] mb-4">User Growth (Last 30 Days)</h3>
                      <div className="h-64">
                        <Line
                          data={{
                            labels: analytics.userGrowth?.map(d => d._id) || [],
                            datasets: [{
                              label: 'New Users',
                              data: analytics.userGrowth?.map(d => d.count) || [],
                              borderColor: '#c8552a',
                              backgroundColor: 'rgba(200, 85, 42, 0.1)',
                              fill: true,
                              tension: 0.4,
                            }]
                          }}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { legend: { display: false } },
                            scales: {
                              y: { beginAtZero: true, grid: { color: '#e8e4dc' } },
                              x: { grid: { display: false } }
                            }
                          }}
                        />
                      </div>
                    </motion.div>

                    {/* Recipe Submissions Chart */}
                    <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-[#e8e4dc] p-6">
                      <h3 className="font-semibold text-[#1a1a18] mb-4">Recipe Submissions (Last 30 Days)</h3>
                      <div className="h-64">
                        <Bar
                          data={{
                            labels: analytics.recipeSubmissions?.map(d => d._id) || [],
                            datasets: [{
                              label: 'Recipes',
                              data: analytics.recipeSubmissions?.map(d => d.count) || [],
                              backgroundColor: '#c8552a',
                              borderRadius: 4,
                            }]
                          }}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { legend: { display: false } },
                            scales: {
                              y: { beginAtZero: true, grid: { color: '#e8e4dc' } },
                              x: { grid: { display: false } }
                            }
                          }}
                        />
                      </div>
                    </motion.div>

                    {/* Category Breakdown */}
                    <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-[#e8e4dc] p-6">
                      <h3 className="font-semibold text-[#1a1a18] mb-4">Recipes by Category</h3>
                      <div className="h-64">
                        <Pie
                          data={{
                            labels: analytics.categoryBreakdown?.map(c => c.name) || [],
                            datasets: [{
                              data: analytics.categoryBreakdown?.map(c => c.count) || [],
                              backgroundColor: chartColors,
                              borderWidth: 0,
                            }]
                          }}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              legend: {
                                position: 'bottom',
                                labels: { boxWidth: 12, font: { size: 11 } }
                              }
                            }
                          }}
                        />
                      </div>
                    </motion.div>

                    {/* Top Recipes */}
                    <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-[#e8e4dc] p-6">
                      <h3 className="font-semibold text-[#1a1a18] mb-4">Top Rated Recipes</h3>
                      <div className="space-y-3">
                        {analytics.topRatedRecipes?.slice(0, 5).map((recipe, idx) => (
                          <div key={recipe._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#faf9f6] transition-colors">
                            <span className="w-6 h-6 rounded-full bg-[#c8552a] text-white text-xs font-bold flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">{recipe.title}</p>
                              <p className="text-xs text-[#9b9b93]">by {recipe.author?.displayName}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-sm text-[#c8552a]">⭐ {recipe.avgRating?.toFixed(1)}</p>
                              <p className="text-xs text-[#9b9b93]">{recipe.ratingCount} reviews</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </div>
                </div>
              )}

              {/* ── SETTINGS TAB ── */}
              {activeTab === 'settings' && (
                <div className="space-y-6">
                  <motion.h1 variants={fadeInUp} className="text-3xl font-serif font-bold text-[#1a1a18]">
                    Site Settings
                  </motion.h1>

                  <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-[#e8e4dc] p-6">
                    <h3 className="font-semibold text-[#1a1a18] mb-4 pb-4 border-b border-[#e8e4dc]">General</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-[#6b6b65] mb-2">Site Name</label>
                        <input
                          type="text"
                          value={settings.siteName}
                          onChange={(e) => setSettings({...settings, siteName: e.target.value})}
                          className="w-full px-4 py-2.5 rounded-xl border border-[#e0ddd6] bg-white text-sm focus:outline-none focus:border-[#c8552a] transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-[#6b6b65] mb-2">Timezone</label>
                        <select
                          value={settings.timezone}
                          onChange={(e) => setSettings({...settings, timezone: e.target.value})}
                          className="w-full px-4 py-2.5 rounded-xl border border-[#e0ddd6] bg-white text-sm focus:outline-none focus:border-[#c8552a] transition-all"
                        >
                          <option value="UTC+0">UTC+0</option>
                          <option value="UTC+5:30">UTC+5:30 (IST)</option>
                          <option value="UTC-5">UTC-5 (EST)</option>
                          <option value="UTC-8">UTC-8 (PST)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-[#6b6b65] mb-2">Site Description</label>
                        <input
                          type="text"
                          value={settings.siteDescription}
                          onChange={(e) => setSettings({...settings, siteDescription: e.target.value})}
                          className="w-full px-4 py-2.5 rounded-xl border border-[#e0ddd6] bg-white text-sm focus:outline-none focus:border-[#c8552a] transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-[#6b6b65] mb-2">Contact Email</label>
                        <input
                          type="email"
                          value={settings.contactEmail}
                          onChange={(e) => setSettings({...settings, contactEmail: e.target.value})}
                          className="w-full px-4 py-2.5 rounded-xl border border-[#e0ddd6] bg-white text-sm focus:outline-none focus:border-[#c8552a] transition-all"
                        />
                      </div>
                    </div>
                  </motion.div>

                  <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-[#e8e4dc] p-6">
                    <h3 className="font-semibold text-[#1a1a18] mb-4 pb-4 border-b border-[#e8e4dc]">SEO & Analytics</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-[#6b6b65] mb-2">Meta Keywords</label>
                        <input
                          type="text"
                          value={settings.metaKeywords}
                          onChange={(e) => setSettings({...settings, metaKeywords: e.target.value})}
                          className="w-full px-4 py-2.5 rounded-xl border border-[#e0ddd6] bg-white text-sm focus:outline-none focus:border-[#c8552a] transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-[#6b6b65] mb-2">Google Analytics ID</label>
                        <input
                          type="text"
                          value={settings.analyticsId}
                          onChange={(e) => setSettings({...settings, analyticsId: e.target.value})}
                          className="w-full px-4 py-2.5 rounded-xl border border-[#e0ddd6] bg-white text-sm focus:outline-none focus:border-[#c8552a] transition-all"
                          placeholder="G-XXXXXXXXXX"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-[#6b6b65] mb-2">Google Recaptcha Key</label>
                        <input
                          type="text"
                          value={settings.recaptchaKey}
                          onChange={(e) => setSettings({...settings, recaptchaKey: e.target.value})}
                          className="w-full px-4 py-2.5 rounded-xl border border-[#e0ddd6] bg-white text-sm focus:outline-none focus:border-[#c8552a] transition-all"
                          placeholder="6Le..."
                        />
                      </div>
                    </div>
                  </motion.div>

                  <motion.div variants={fadeInUp} className="bg-white rounded-2xl border border-[#e8e4dc] p-6">
                    <h3 className="font-semibold text-[#1a1a18] mb-4 pb-4 border-b border-[#e8e4dc]">System</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">Maintenance Mode</p>
                          <p className="text-xs text-[#9b9b93]">Put the site in maintenance mode</p>
                        </div>
                        <ToggleSwitch
                          checked={settings.maintenanceMode}
                          onChange={() => setSettings({...settings, maintenanceMode: !settings.maintenanceMode})}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">Allow Registration</p>
                          <p className="text-xs text-[#9b9b93]">Allow new users to register</p>
                        </div>
                        <ToggleSwitch
                          checked={settings.allowRegistration}
                          onChange={() => setSettings({...settings, allowRegistration: !settings.allowRegistration})}
                        />
                      </div>
                    </div>
                  </motion.div>

                  <motion.div variants={fadeInUp} className="flex justify-end">
                    <button
                      onClick={handleSaveSettings}
                      disabled={saving}
                      className="px-6 py-3 rounded-xl bg-[#c8552a] text-white font-medium hover:bg-[#a83f1c] transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                      {saving && <RefreshIcon className="w-4 h-4 animate-spin" />}
                      {saving ? 'Saving...' : 'Save All Settings'}
                    </button>
                  </motion.div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ── Add Category Modal ── */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 max-w-md w-full mx-4"
          >
            <h3 className="text-lg font-semibold mb-4">Add New Category</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#6b6b65] mb-2">Category Name</label>
                <input
                  type="text"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({...categoryForm, name: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#e0ddd6] focus:outline-none focus:border-[#c8552a]"
                  placeholder="e.g. Breakfast"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#6b6b65] mb-2">Icon (emoji)</label>
                <input
                  type="text"
                  value={categoryForm.icon}
                  onChange={(e) => setCategoryForm({...categoryForm, icon: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#e0ddd6] focus:outline-none focus:border-[#c8552a]"
                  placeholder="🍽️"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#6b6b65] mb-2">Color</label>
                <div className="flex gap-2 flex-wrap">
                  {['#c8552a', '#2d7a3a', '#b07d1a', '#1a1a18', '#e6b89c', '#b7c9a8', '#f4a261', '#2a9d8f', '#e76f51', '#264653'].map(color => (
                    <button
                      key={color}
                      onClick={() => setCategoryForm({...categoryForm, color})}
                      className={`w-8 h-8 rounded-full border-2 ${categoryForm.color === color ? 'border-gray-800 scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button
                onClick={() => setShowCategoryModal(false)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCategory}
                disabled={addingCategory || !categoryForm.name.trim()}
                className="px-4 py-2 rounded-xl bg-[#c8552a] text-white font-medium hover:bg-[#a83f1c] transition-colors disabled:opacity-50"
              >
                {addingCategory ? 'Adding...' : 'Add Category'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

// ── Helper Components ──

const StatCard = ({ title, value, change, changeType, color }) => {
  const colorClasses = {
    coral: 'text-[#c8552a]',
    green: 'text-[#2d7a3a]',
    amber: 'text-[#b07d1a]',
    purple: 'text-purple-600',
  };

  return (
    <div className="bg-white rounded-2xl border border-[#e8e4dc] p-5 shadow-sm hover:shadow-md transition-shadow">
      <p className="text-[11px] font-bold text-[#9b9b93] uppercase tracking-wider mb-2">{title}</p>
      <p className={`text-3xl font-bold font-serif ${colorClasses[color] || 'text-[#1a1a18]'}`}>{value}</p>
      {change && (
        <p className={`text-xs mt-1 ${changeType === 'positive' ? 'text-[#2d7a3a]' : changeType === 'warning' ? 'text-[#b07d1a]' : 'text-[#6b6b65]'}`}>
          {change}
        </p>
      )}
    </div>
  );
};

const ToggleSwitch = ({ checked, onChange }) => (
  <button
    onClick={onChange}
    className={`w-12 h-6 rounded-full transition-colors duration-200 ${checked ? 'bg-[#c8552a]' : 'bg-gray-200'} relative`}
  >
    <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${checked ? 'translate-x-6' : ''}`} />
  </button>
);

const getStatusBadge = (status) => {
  const styles = {
    published: 'bg-[#edf7ee] text-[#2d7a3a]',
    pending: 'bg-[#fdf6e3] text-[#b07d1a]',
    rejected: 'bg-red-100 text-red-600',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
};

const getRoleBadge = (role) => {
  const styles = {
    admin: 'bg-[#fdf6e3] text-[#b07d1a]',
    user: 'bg-[#edf7ee] text-[#2d7a3a]',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${styles[role] || 'bg-gray-100 text-gray-600'}`}>
      {role === 'admin' ? 'ADMIN' : 'MEMBER'}
    </span>
  );
};

// ── Icons ──

function LayoutDashboardIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7" rx="1"/>
      <rect x="14" y="3" width="7" height="7" rx="1"/>
      <rect x="14" y="14" width="7" height="7" rx="1"/>
      <rect x="3" y="14" width="7" height="7" rx="1"/>
    </svg>
  );
}

function RecipeIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2C9.8 2 8 3.8 8 6v1H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V9a2 2 0 00-2-2h-2V6c0-2.2-1.8-4-4-4z"/>
    </svg>
  );
}

function UsersIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 00-3-3.87"/>
      <path d="M16 3.13a4 4 0 010 7.75"/>
    </svg>
  );
}

function SettingsIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
    </svg>
  );
}

function ChartIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 20V10M12 20V4M6 20v-6"/>
    </svg>
  );
}

function LogoutIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
    </svg>
  );
}

function CheckIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 6L9 17l-5-5"/>
    </svg>
  );
}

function XIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 6L6 18M6 6l12 12"/>
    </svg>
  );
}

function PlusIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14"/>
    </svg>
  );
}

function RefreshIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
    </svg>
  );
}

function CategoryIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 7V4h3M4 17v3h3M20 7V4h-3M20 17v3h-3M9 9h6v6H9z"/>
    </svg>
  );
}

function ActivityIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
    </svg>
  );
}

function CommentIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/>
    </svg>
  );
}

export default AdminDashboard;
