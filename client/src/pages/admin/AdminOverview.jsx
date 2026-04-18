import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/axios';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import { 
  HiOutlineUsers, HiOutlineDocumentText, HiOutlineChatBubbleLeftRight, 
  HiOutlineTag, HiOutlineArrowDownTray, HiOutlineEye, HiOutlineHeart,
  HiOutlineChevronLeft, HiOutlineChevronRight
} from 'react-icons/hi2';
import StatCard from '../../components/admin/StatCard';
import toast from 'react-hot-toast';

const AdminOverview = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [timeframe, setTimeframe] = useState('30d');
  const navigate = useNavigate();

  // Top Followed Creators pagination
  const [followers, setFollowers] = useState([]);
  const [followerPage, setFollowerPage] = useState(1);
  const [followerTotal, setFollowerTotal] = useState(0);
  const [followerLoading, setFollowerLoading] = useState(false);
  const FOLLOWER_LIMIT = 5;

  const periods = [
    { id: '7d', label: '7D', desc: 'Daily' },
    { id: '30d', label: '30D', desc: 'Snapshot' },
    { id: '12w', label: '12W', desc: 'Weekly' },
    { id: '12m', label: '12M', desc: 'Monthly' }
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [analyticsRes, statsRes] = await Promise.all([
          api.get(`/analytics/admin?period=${timeframe}`),
          api.get('/admin/stats')
        ]);
        setData(analyticsRes.data.data);
        setStats(statsRes.data.data);
      } catch (err) {
        toast.error('Failed to load dashboard metrics');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [timeframe]);

  useEffect(() => {
    const fetchFollowers = async () => {
      try {
        setFollowerLoading(true);
        const res = await api.get(`/admin/followers?page=${followerPage}&limit=${FOLLOWER_LIMIT}`);
        setFollowers(res.data.data || []);
        setFollowerTotal(res.data.pagination?.total || 0);
      } catch (err) {
        toast.error('Failed to load top creators');
      } finally {
        setFollowerLoading(false);
      }
    };
    fetchFollowers();
  }, [followerPage]);

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-brand-saffron border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest animate-pulse">Synchronizing Analytics...</p>
      </div>
    );
  }

  const COLORS = ['#E8A33A', '#2C4A3E', '#D97706', '#84A59D', '#1A1A1A', '#E6B89C'];

  return (
    <div className="space-y-10 pb-12">
      {/* Timeframe Selector Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-serif font-bold italic text-brand-charcoal">System Pulse</h2>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Live administrative terminal & analytics</p>
        </div>

        <div className="flex items-center p-1.5 bg-brand-cream-dark/30 backdrop-blur-md rounded-2xl border border-brand-cream-dark">
          {periods.map((p) => (
            <button
              key={p.id}
              onClick={() => setTimeframe(p.id)}
              className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${
                timeframe === p.id 
                  ? 'bg-white text-brand-saffron shadow-md shadow-brand-saffron/5' 
                  : 'text-gray-400 hover:text-brand-charcoal'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Community" 
          value={stats?.totalUsers || 0} 
          icon={HiOutlineUsers} 
          color="brand-charcoal" 
          trend={stats?.trends?.users?.trend} 
          trendValue={stats?.trends?.users?.value}
          onClick={() => navigate('/admin/users')}
        />
        <StatCard 
          title="Recipe Library" 
          value={stats?.totalRecipes || 0} 
          icon={HiOutlineDocumentText} 
          color="brand-forest" 
          trend={stats?.trends?.recipes?.trend} 
          trendValue={stats?.trends?.recipes?.value}
          isPending={stats?.pendingRecipes > 0}
          onClick={() => navigate('/admin/recipes')}
        />
        <StatCard 
          title="Engagement" 
          value={stats?.totalComments || 0} 
          icon={HiOutlineChatBubbleLeftRight} 
          color="brand-saffron" 
          trend={stats?.trends?.comments?.trend} 
          trendValue={stats?.trends?.comments?.value}
          isPending={stats?.flaggedComments > 0}
          onClick={() => navigate('/admin/comments')}
        />
        <StatCard 
          title="Categories" 
          value={stats?.totalCategories || 0} 
          icon={HiOutlineTag} 
          color="brand-sage" 
          onClick={() => navigate('/admin/categories')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Growth Chart */}
        <div className="lg:col-span-2 card-editorial p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-serif font-bold italic text-brand-charcoal">Network Expansion</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
                Growth dynamics ({timeframe === '7d' ? 'Last 7 Days' : timeframe === '30d' ? 'Snapshot' : timeframe === '12w' ? 'Last 12 Weeks' : 'Last 12 Months'})
              </p>
            </div>
            <button className="p-2.5 rounded-xl bg-brand-cream border border-brand-cream-dark text-gray-400 hover:text-brand-saffron transition-all">
              <HiOutlineArrowDownTray className="w-5 h-5" />
            </button>
          </div>
          
          <div className="h-[350px] w-full" style={{ minHeight: '350px', minWidth: '0' }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
              <AreaChart data={data?.userGrowth}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E8A33A" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#E8A33A" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0EDE4" />
                <XAxis 
                  dataKey="_id" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#A0A0A0' }} 
                  dy={10}
                  tickFormatter={(val) => {
                    if (timeframe === '12m') return val.split('-')[1]; // Month num
                    if (timeframe === '12w') return `W${val.split('-W')[1]}`; // Week num
                    return val.split('-')[2]; // Day num
                  }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#A0A0A0' }} 
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(26, 26, 26, 0.8)', 
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255,255,255,0.1)', 
                    borderRadius: '20px',
                    color: '#FDFBF7',
                    fontSize: '11px',
                    padding: '16px',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
                  }}
                  itemStyle={{ color: '#E8A33A', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                  cursor={{ stroke: '#E8A33A', strokeWidth: 2, strokeDasharray: '6 6' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#E8A33A" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorCount)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="card-editorial p-8 flex flex-col">
          <h3 className="text-xl font-serif font-bold italic text-brand-charcoal mb-1">Curation Core</h3>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-8">Recipe distribution across categories</p>
          
          <div className="flex-1 flex flex-col justify-center">
            <div className="h-[250px] w-full" style={{ minHeight: '250px', minWidth: '0' }}>
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
                <PieChart>
                  <Pie
                    data={data?.categoryBreakdown}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="name"
                  >
                    {data?.categoryBreakdown?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.9)', 
                      backdropFilter: 'blur(8px)',
                      border: 'none', 
                      borderRadius: '12px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.05)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-6">
               {data?.categoryBreakdown?.slice(0, 4).map((entry, index) => (
                 <div key={entry.name} className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                   <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider truncate">{entry.name}</span>
                 </div>
               ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         {/* Submissions Bar Chart */}
         <div className="card-editorial p-8">
            <h3 className="text-xl font-serif font-bold italic text-brand-charcoal mb-1">Creative Flow</h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-8">
              {timeframe === '7d' || timeframe === '30d' ? 'Daily' : timeframe === '12w' ? 'Weekly' : 'Monthly'} recipe submissions frequency
            </p>
            
            <div className="h-[300px] w-full" style={{ minHeight: '300px', minWidth: '0' }}>
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
                <BarChart data={data?.recipeSubmissions}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0EDE4" />
                  <XAxis 
                    dataKey="_id" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#A0A0A0' }} 
                    tickFormatter={(val) => {
                      if (timeframe === '12m') return val.split('-')[1]; // Month num
                      if (timeframe === '12w') return `W${val.split('-W')[1]}`; // Week num
                      return val.split('-')[2]; // Day num
                    }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#A0A0A0' }} 
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(232, 163, 58, 0.05)' }}
                    contentStyle={{ 
                      backgroundColor: '#1A1A1A', 
                      border: 'none', 
                      borderRadius: '16px',
                      color: '#FDFBF7',
                      fontSize: '11px',
                      padding: '12px'
                    }}
                  />
                  <Bar dataKey="count" fill="#E8A33A" radius={[6, 6, 0, 0]} barSize={16}>
                     {data?.recipeSubmissions?.map((entry, index) => (
                       <Cell 
                        key={`cell-${index}`} 
                        fill={entry.count > 0 ? '#E8A33A' : '#F0EDE4'} 
                        fillOpacity={entry.count > 0 ? 1 : 0.5}
                      />
                     ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
         </div>

         {/* Top Rated Recipes */}
         <div className="card-editorial p-8 overflow-hidden">
            <div className="flex items-center justify-between mb-8">
               <div>
                  <h3 className="text-xl font-serif font-bold italic text-brand-charcoal">Top Rated Recipes</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Highest rated recipes in the collection</p>
               </div>
               <button 
                 onClick={() => navigate('/admin/recipes')}
                 className="text-[10px] font-bold text-brand-saffron uppercase tracking-widest hover:underline transition-all"
               >
                 View Full List
               </button>
            </div>

            <div className="space-y-6">
               {data?.topRatedRecipes?.slice(0, 5).map((recipe, idx) => (
                 <div 
                   key={recipe._id} 
                   onClick={() => navigate(`/recipe/${recipe.slug}`)}
                   className="flex items-center justify-between group cursor-pointer transition-all"
                 >
                    <div className="flex items-center gap-4 overflow-hidden">
                       <span className="text-lg font-serif font-bold italic text-brand-saffron/30 group-hover:text-brand-saffron transition-colors">0{idx+1}</span>
                       <div className="overflow-hidden">
                          <p className="text-sm font-bold text-brand-charcoal truncate group-hover:text-brand-saffron transition-colors">{recipe.title}</p>
                          <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-0.5">{recipe.author?.displayName}</p>
                       </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0 pl-4">
                       <div className="flex items-center gap-1">
                          <span className="text-xs font-bold text-brand-charcoal">{recipe.avgRating.toFixed(1)}</span>
                          <span className="text-brand-saffron text-[10px]">★</span>
                       </div>
                       <div className="flex items-center gap-1.5 text-gray-400">
                          <HiOutlineEye className="w-4 h-4" />
                          <span className="text-[10px] font-bold">{recipe.viewCount}</span>
                       </div>
                    </div>
                 </div>
               ))}
            </div>
         </div>

         {/* Top Followed Creators */}
         <div className="card-editorial p-8 overflow-hidden">
            <div className="flex items-center justify-between mb-8">
               <div>
                  <h3 className="text-xl font-serif font-bold italic text-brand-charcoal">Top Followed Creators</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Most followed members in the community</p>
               </div>
               <button
                 onClick={() => navigate('/admin/users')}
                 className="text-[10px] font-bold text-brand-saffron uppercase tracking-widest hover:underline transition-all"
               >
                 View All Users
               </button>
            </div>

            {followerLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-brand-cream animate-pulse" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-brand-cream rounded-full w-2/3 animate-pulse" />
                      <div className="h-2 bg-brand-cream rounded-full w-1/3 animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : followers.length === 0 ? (
              <div className="text-center py-12">
                <HiOutlineHeart className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">No follow data yet</p>
              </div>
            ) : (
              <>
                <div className="space-y-5">
                  {followers.map((user, idx) => (
                    <div
                      key={user._id}
                      onClick={() => navigate(`/users/${user.username}`)}
                      className="flex items-center gap-4 group cursor-pointer"
                    >
                      <span className="text-lg font-serif font-bold italic text-brand-saffron/30 group-hover:text-brand-saffron transition-colors w-6 shrink-0">
                        {String((followerPage - 1) * FOLLOWER_LIMIT + idx + 1).padStart(2, '0')}
                      </span>
                      <img
                        src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || 'U')}&background=ea9121&color=fff&size=80`}
                        alt={user.displayName}
                        className="w-10 h-10 rounded-full object-cover border-2 border-brand-cream-dark group-hover:border-brand-saffron transition-colors shrink-0"
                      />
                      <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-bold text-brand-charcoal truncate group-hover:text-brand-saffron transition-colors">{user.displayName}</p>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">@{user.username}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 pl-2">
                        <div className="text-right">
                          <p className="text-sm font-bold text-brand-charcoal">{user.followerCount.toLocaleString()}</p>
                          <p className="text-[9px] text-gray-400 uppercase tracking-widest">Followers</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-brand-charcoal">{user.recipeCount}</p>
                          <p className="text-[9px] text-gray-400 uppercase tracking-widest">Recipes</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {followerTotal > FOLLOWER_LIMIT && (
                  <div className="flex items-center justify-between mt-8 pt-6 border-t border-brand-cream-dark">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      Page {followerPage} of {Math.ceil(followerTotal / FOLLOWER_LIMIT)}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setFollowerPage(p => Math.max(1, p - 1))}
                        disabled={followerPage === 1}
                        className="p-2 rounded-xl bg-brand-cream border border-brand-cream-dark text-gray-400 hover:text-brand-charcoal disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                      >
                        <HiOutlineChevronLeft className="w-4 h-4" />
                      </button>
                      {Array.from({ length: Math.ceil(followerTotal / FOLLOWER_LIMIT) }, (_, i) => i + 1)
                        .filter(n => n === 1 || n === Math.ceil(followerTotal / FOLLOWER_LIMIT) || Math.abs(n - followerPage) <= 1)
                        .reduce((acc, n, i, arr) => {
                          if (i > 0 && n - arr[i - 1] > 1) acc.push('...');
                          acc.push(n);
                          return acc;
                        }, [])
                        .map((item, i) =>
                          item === '...' ? (
                            <span key={`ellipsis-${i}`} className="text-[10px] text-gray-300 font-bold px-1">…</span>
                          ) : (
                            <button
                              key={item}
                              onClick={() => setFollowerPage(item)}
                              className={`w-8 h-8 rounded-xl text-[10px] font-bold transition-all ${
                                followerPage === item
                                  ? 'bg-brand-charcoal text-white shadow-md'
                                  : 'bg-brand-cream border border-brand-cream-dark text-gray-400 hover:text-brand-charcoal'
                              }`}
                            >
                              {item}
                            </button>
                          )
                        )
                      }
                      <button
                        onClick={() => setFollowerPage(p => Math.min(Math.ceil(followerTotal / FOLLOWER_LIMIT), p + 1))}
                        disabled={followerPage === Math.ceil(followerTotal / FOLLOWER_LIMIT)}
                        className="p-2 rounded-xl bg-brand-cream border border-brand-cream-dark text-gray-400 hover:text-brand-charcoal disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                      >
                        <HiOutlineChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
         </div>
      </div>
    </div>
  );
};

export default AdminOverview;
