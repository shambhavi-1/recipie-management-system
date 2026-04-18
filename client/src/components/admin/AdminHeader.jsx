import { HiBars3BottomLeft, HiOutlineBell, HiOutlineCheck } from 'react-icons/hi2';
import { useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import api from '../../utils/axios';

const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + ' years ago';
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + ' months ago';
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + ' days ago';
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + ' hours ago';
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + ' minutes ago';
  return Math.floor(seconds) + ' seconds ago';
};

const AdminHeader = ({ toggleMobile }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef(null);

  // Format page title from pathname
  const pageTitle = location.pathname.split('/').pop() || 'Dashboard';
  const displayTitle = pageTitle.charAt(0).toUpperCase() + pageTitle.slice(1).replace('-', ' ');

  useEffect(() => {
    fetchCount();
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchCount = async () => {
    try {
      const { data } = await api.get('/notifications/count');
      setUnreadCount(data.data.count || 0);
    } catch (e) {}
  };

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications', { params: { limit: 10 } });
      setNotifications(data.data || []);
    } catch (e) {}
  };

  const toggleNotifs = () => {
    if (!showNotifs) fetchNotifications();
    setShowNotifs(!showNotifs);
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (e) {}
  };

  const markAsRead = async (id, link) => {
    try {
      if (!notifications.find(n => n._id === id)?.isRead) {
        await api.patch(`/notifications/${id}/read`);
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      if (link) navigate(link);
      else fetchNotifications();
    } catch (e) {
      if (link) navigate(link);
    }
  };

  return (
    <header className="h-[72px] bg-white border-b border-brand-cream-dark px-6 md:px-8 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleMobile}
          className="p-2 -ml-2 rounded-xl text-gray-400 hover:bg-brand-cream hover:text-brand-charcoal lg:hidden transition-all"
        >
          <HiBars3BottomLeft className="w-6 h-6" />
        </button>

        <div className="hidden md:flex flex-col">
          <h1 className="text-xl font-serif font-bold italic text-brand-charcoal leading-none">
            {displayTitle === 'Admin' ? 'Overview' : displayTitle}
          </h1>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
            RMS Administrative Console
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 md:gap-6">
        <div className="flex items-center gap-2 md:gap-4 pl-2 md:pl-6">
           
           <div className="relative" ref={notifRef}>
             <button 
                onClick={toggleNotifs}
                className="p-2.5 rounded-full bg-brand-cream text-gray-400 hover:text-brand-saffron transition-all relative"
             >
               <HiOutlineBell className="w-5 h-5" />
               {unreadCount > 0 && (
                 <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-brand-saffron border-2 border-white" />
               )}
             </button>

             {showNotifs && (
               <div className="absolute right-0 mt-3 w-80 bg-white border border-brand-cream-dark shadow-2xl rounded-3xl overflow-hidden z-50">
                 <div className="p-4 border-b border-brand-cream-dark flex items-center justify-between bg-brand-cream/30">
                   <h3 className="font-serif font-bold text-brand-charcoal text-sm">Notifications</h3>
                   {unreadCount > 0 && (
                     <button onClick={markAllRead} className="text-[9px] font-bold uppercase tracking-widest text-brand-saffron hover:underline">
                       Mark All Read
                     </button>
                   )}
                 </div>
                 <div className="max-h-[360px] overflow-y-auto">
                   {notifications.length > 0 ? (
                     notifications.map(notif => (
                       <div 
                         key={notif._id} 
                         onClick={() => markAsRead(notif._id, notif.link)}
                         className={`p-4 border-b border-brand-cream-dark/50 cursor-pointer hover:bg-brand-cream/40 transition-colors ${!notif.isRead ? 'bg-brand-saffron/5' : ''}`}
                       >
                         <p className="text-xs text-brand-charcoal font-medium mb-1 leading-snug">{notif.message}</p>
                         <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-1.5">
                           {timeAgo(notif.createdAt)}
                         </p>
                       </div>
                     ))
                   ) : (
                     <div className="p-8 text-center text-gray-400">
                       <HiOutlineCheck className="w-8 h-8 mx-auto mb-2 opacity-50 text-gray-200" />
                       <p className="text-[10px] font-bold uppercase tracking-widest">You're all caught up</p>
                     </div>
                   )}
                 </div>
               </div>
             )}
           </div>

          <div className="w-10 h-10 rounded-full border-2 border-brand-cream-dark p-0.5 overflow-hidden shrink-0">
            <div className="w-full h-full rounded-full bg-brand-cream flex items-center justify-center font-bold text-brand-charcoal text-xs">
              AD
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
