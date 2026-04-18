import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  HiOutlineSquares2X2, 
  HiOutlineDocumentText, 
  HiOutlineUsers, 
  HiOutlineChatBubbleLeftRight,
  HiOutlineTag,
  HiOutlineChartBar,
  HiOutlineClipboardDocumentList,
  HiOutlineCreditCard,
  HiOutlineArrowLeftOnRectangle,
  HiOutlineStar
} from 'react-icons/hi2';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { id: 'overview', label: 'Dashboard', icon: HiOutlineSquares2X2, path: '/admin' },
  { id: 'recipes', label: 'Recipes', icon: HiOutlineDocumentText, path: '/admin/recipes', badgeKey: 'recipes' },
  { id: 'ratings', label: 'Ratings', icon: HiOutlineStar, path: '/admin/ratings' },
  { id: 'categories', label: 'Categories', icon: HiOutlineTag, path: '/admin/categories' },
  { id: 'users', label: 'Users', icon: HiOutlineUsers, path: '/admin/users' },
  { id: 'comments', label: 'Comments', icon: HiOutlineChatBubbleLeftRight, path: '/admin/comments', badgeKey: 'comments' },

  { id: 'audit-log', label: 'Audit Log', icon: HiOutlineClipboardDocumentList, path: '/admin/audit-log' },
];

const AdminSidebar = ({ isOpen, toggle, isMobile, pendingCounts }) => {
  const { logout, user } = useAuth();

  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const sidebarVariants = {
    open: { width: isMobile ? '280px' : '240px', transition: { duration: 0.3, ease: 'easeOut' } },
    closed: { width: '80px', transition: { duration: 0.3, ease: 'easeOut' } }
  };

  return (
    <motion.aside
      initial={isMobile ? { x: -300 } : false}
      animate={isMobile ? { x: 0 } : (isOpen ? 'open' : 'closed')}
      exit={isMobile ? { x: -300 } : false}
      variants={sidebarVariants}
      className={`
        ${isMobile ? 'fixed left-0 top-0 bottom-0 z-[60]' : 'relative hidden lg:flex'}
        bg-brand-charcoal text-white flex flex-col h-full border-r border-white/5
      `}
    >
      {/* Logo Area */}
      <div className={`p-8 mb-4 flex items-center ${!isOpen && !isMobile ? 'justify-center' : 'justify-between'}`}>
        {(isOpen || isMobile) && (
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-brand-saffron rotate-12 flex items-center justify-center font-bold text-brand-charcoal font-serif">R</div>
             <span className="text-xl font-serif font-bold italic tracking-tighter text-brand-cream">RMS Admin</span>
          </div>
        )}
        {!isOpen && !isMobile && (
          <div className="w-10 h-10 rounded-full bg-brand-saffron rotate-12 flex items-center justify-center font-bold text-brand-charcoal font-serif text-xl">R</div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-2 overflow-y-auto scrollbar-hide">
        {navItems.map((item) => {
          const Icon = item.icon;
          const badge = item.badgeKey ? pendingCounts[item.badgeKey] : 0;
          
          return (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === '/admin'}
              className={({ isActive }) => `
                flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group
                ${isActive 
                  ? 'bg-brand-saffron text-brand-charcoal shadow-lg shadow-brand-saffron/20 font-bold' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'}
                ${!isOpen && !isMobile ? 'justify-center' : ''}
              `}
            >
              <Icon className={`w-6 h-6 shrink-0 ${!isOpen && !isMobile ? '' : 'group-hover:scale-110'}`} />
              
              {(isOpen || isMobile) && (
                <div className="flex-1 flex items-center justify-between overflow-hidden">
                  <span className="truncate text-sm uppercase tracking-widest">{item.label}</span>
                  {badge > 0 && (
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-brand-saffron text-brand-charcoal text-[10px] font-bold animate-pulse">
                      {badge}
                    </span>
                  )}
                </div>
              )}
              
              {!isOpen && !isMobile && badge > 0 && (
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-saffron animate-pulse ring-4 ring-brand-saffron/20" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Area */}
      <div className="p-4 border-t border-white/5 bg-black/20">
        <div className={`flex items-center gap-4 mb-4 ${!isOpen && !isMobile ? 'justify-center' : ''}`}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-saffron to-amber-200 flex items-center justify-center font-bold text-brand-charcoal text-lg shrink-0">
            {user?.displayName?.charAt(0).toUpperCase() || 'A'}
          </div>
          {(isOpen || isMobile) && (
            <div className="overflow-hidden">
              <p className="font-serif font-bold italic text-sm text-brand-cream truncate">{user?.displayName || 'Administrator'}</p>
              <p className="text-[9px] text-brand-saffron font-bold uppercase tracking-widest truncate">System Curator</p>
            </div>
          )}
        </div>
        
        <button 
          onClick={handleLogout}
          className={`
            w-full flex items-center gap-3 py-3 px-4 rounded-xl bg-white/5 text-gray-400 text-xs font-bold uppercase tracking-widest 
            hover:bg-white/10 hover:text-white transition-all border border-white/5
            ${!isOpen && !isMobile ? 'justify-center' : ''}
          `}
        >
          <HiOutlineArrowLeftOnRectangle className="w-5 h-5" />
          {(isOpen || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </motion.aside>
  );
};

export default AdminSidebar;
