import { useState, useEffect } from 'react';
import api from '../../utils/axios';
import { 
  HiOutlineEnvelope, HiOutlineShieldCheck, HiOutlineMagnifyingGlass, 
  HiOutlineUserMinus, HiOutlineEllipsisVertical, HiOutlineArrowPath
} from 'react-icons/hi2';
import UserDetailDrawer from '../../components/admin/UserDetailDrawer';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', {
        params: { search, role: roleFilter === 'all' ? '' : roleFilter, page, limit: 10 }
      });
      setUsers(data.data);
      setTotal(data.meta.total);
    } catch (err) {
      toast.error('Failed to load community members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 500); // Debounce search
    return () => clearTimeout(timer);
  }, [search, roleFilter, page]);

  const handleUpdateRole = async (userId, role) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role });
      toast.success(`Role updated to ${role}`);
      fetchUsers();
      if (selectedUser?._id === userId) setSelectedUser(prev => ({ ...prev, role }));
    } catch (err) {
      toast.error('Failed to change role');
    }
  };

  const handleUpdateStatus = async (userId, status) => {
    try {
      await api.patch(`/admin/users/${userId}/status`, { status });
      toast.success(`User set to ${status}`);
      fetchUsers();
      if (selectedUser?._id === userId) setSelectedUser(prev => ({ ...prev, status }));
    } catch (err) {
      toast.error('Status update failed');
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
           <div className="relative group">
              <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-brand-saffron transition-colors" />
              <input 
                type="text" 
                placeholder="Search by name, email, or handle..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-white border border-brand-cream-dark rounded-2xl pr-6 pl-12 py-3 text-sm focus:outline-none focus:border-brand-saffron transition-all w-full md:w-80 lg:w-96"
              />
           </div>
           
           <select 
             value={roleFilter}
             onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
             className="bg-white border border-brand-cream-dark rounded-2xl px-6 py-3 text-sm font-bold text-gray-500 hover:border-brand-saffron transition-all outline-none"
           >
              <option value="all">All Roles</option>
              <option value="user">Members</option>
              <option value="admin">Curators</option>
           </select>
        </div>

        <button onClick={fetchUsers} className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white border border-brand-cream-dark text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-brand-charcoal hover:border-brand-saffron transition-all group">
          <HiOutlineArrowPath className={`w-4 h-4 transition-transform group-hover:rotate-180 ${loading ? 'animate-spin text-brand-saffron' : ''}`} />
          Sync Data
        </button>
      </div>

      <div className="card-editorial overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
               <tr className="bg-brand-cream/50 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
                  <th className="px-8 py-5">Society Member</th>
                  <th className="px-6 py-5">Status</th>
                  <th className="px-6 py-5 text-center">Narratives</th>
                  <th className="px-6 py-5">Tier</th>
                  <th className="px-6 py-5">Access Level</th>
                  <th className="px-8 py-5 text-right">Settings</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-brand-cream-dark">
               {users.map((user) => (
                 <tr key={user._id} className="group hover:bg-brand-cream/30 transition-colors">
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-saffron to-amber-200 flex items-center justify-center font-bold text-white shadow-lg shadow-brand-saffron/10 shrink-0">
                            {user.displayName?.charAt(0).toUpperCase()}
                          </div>
                          <div className="overflow-hidden">
                             <p className="font-serif font-bold italic text-brand-charcoal truncate">{user.displayName}</p>
                             <div className="flex items-center gap-1.5 text-[10px] text-gray-400 mt-0.5">
                                <HiOutlineEnvelope className="w-3 h-3" />
                                <span className="truncate">{user.email}</span>
                             </div>
                          </div>
                       </div>
                    </td>
                    <td className="px-6 py-6">
                       <span className={`flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                         user.status === 'suspended' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
                       }`}>
                          <span className={`w-1 h-1 rounded-full ${user.status === 'suspended' ? 'bg-red-600' : 'bg-green-600 animate-pulse'}`} />
                          {user.status}
                       </span>
                    </td>
                    <td className="px-6 py-6 text-center">
                       <span className="text-xs font-serif font-bold text-gray-400">{user.recipeCount || 0}</span>
                    </td>
                    <td className="px-6 py-6 font-bold text-[10px] uppercase text-brand-sage tracking-widest">
                       {user.tier}
                    </td>
                    <td className="px-6 py-6">
                       <div className="flex items-center gap-2">
                          <HiOutlineShieldCheck className={`w-4 h-4 ${user.role === 'admin' ? 'text-brand-saffron' : 'text-gray-300'}`} />
                          <span className={`text-[10px] font-bold uppercase tracking-widest ${user.role === 'admin' ? 'text-brand-charcoal' : 'text-gray-400'}`}>
                             {user.role}
                          </span>
                       </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                       <button 
                         onClick={() => setSelectedUser(user)}
                         className="p-2.5 rounded-xl bg-brand-cream text-gray-400 hover:text-brand-charcoal hover:border-brand-saffron border border-brand-cream-dark transition-all"
                       >
                          <HiOutlineEllipsisVertical className="w-5 h-5" />
                       </button>
                    </td>
                 </tr>
               ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination component logic would go here, same as recipes */}

      <UserDetailDrawer 
        isOpen={!!selectedUser} 
        onClose={() => setSelectedUser(null)} 
        user={selectedUser}
        onUpdateRole={handleUpdateRole}
        onUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
};

export default AdminUsers;
