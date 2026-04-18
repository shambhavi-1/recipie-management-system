import { useState, useEffect } from 'react';
import api from '../../utils/axios';
import { HiOutlineMagnifyingGlass, HiOutlineArrowDownTray, HiOutlineCalendarDays } from 'react-icons/hi2';
import toast from 'react-hot-toast';

const AdminAuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/audit-logs', {
        params: { action: search, page, limit: 15 }
      });
      setLogs(data.data);
      setTotal(data.meta.total);
    } catch (err) {
      toast.error('Audit trail synchronization failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, search]);

  const handleExport = async () => {
    try {
      window.open(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/v1/admin/audit-logs/export`, '_blank');
      toast.success('System record export initiated');
    } catch (err) {
      toast.error('Export failed');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="relative group">
          <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-brand-saffron transition-all" />
          <input 
            type="text" 
            placeholder="Filter by action (e.g. 'recipe.published')..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-white border border-brand-cream-dark rounded-2xl pr-6 pl-12 py-3 text-sm focus:outline-none focus:border-brand-saffron transition-all w-full md:w-80"
          />
        </div>

        <button 
          onClick={handleExport}
          className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-brand-charcoal text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:shadow-2xl hover:shadow-brand-charcoal/20 transition-all active:scale-95"
        >
          <HiOutlineArrowDownTray className="w-4 h-4" />
          Export System Records
        </button>
      </div>

      <div className="card-editorial overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-brand-cream/50 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
                <th className="px-8 py-5">Timestamp</th>
                <th className="px-6 py-5">Curator</th>
                <th className="px-6 py-5">Mutation</th>
                <th className="px-6 py-5">Target Identifier</th>
                <th className="px-6 py-5 text-right">Origin IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-cream-dark">
              {logs.map((log) => (
                <tr key={log._id} className="hover:bg-brand-cream/30 transition-colors">
                  <td className="px-8 py-5 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <HiOutlineCalendarDays className="w-4 h-4 text-brand-saffron/40" />
                      <span className="text-xs font-medium text-gray-500">{new Date(log.createdAt).toLocaleString()}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                       <span className="text-sm font-bold text-brand-charcoal">{log.admin?.displayName}</span>
                       <span className="text-[9px] text-gray-400 truncate max-w-[150px]">{log.admin?.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="px-3 py-1 rounded-lg bg-brand-cream border border-brand-cream-dark text-[9px] font-mono font-bold text-brand-charcoal">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-xs font-mono text-gray-400">{log.target?.id || '—'}</span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <span className="text-[10px] font-mono text-gray-300">{log.ip}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Simple pagination logic included here for completeness */}
      {total > 15 && (
        <div className="flex items-center justify-center gap-4 py-8">
           <button 
             disabled={page === 1}
             onClick={() => setPage(p => p - 1)}
             className="px-6 py-2 rounded-xl bg-white border border-brand-cream-dark text-[10px] font-bold uppercase tracking-widest disabled:opacity-30"
           >
             Prev
           </button>
           <span className="text-xs font-bold text-brand-charcoal">PAGE {page}</span>
           <button 
             disabled={page * 15 >= total}
             onClick={() => setPage(p => p + 1)}
             className="px-6 py-2 rounded-xl bg-white border border-brand-cream-dark text-[10px] font-bold uppercase tracking-widest disabled:opacity-30"
           >
             Next
           </button>
        </div>
      )}
    </div>
  );
};

export default AdminAuditLogs;
