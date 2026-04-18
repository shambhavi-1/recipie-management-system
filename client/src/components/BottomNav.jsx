import { useNavigate, useLocation } from 'react-router-dom';
import {
  HiOutlineHome, HiHome,
  HiOutlineMagnifyingGlass, HiMagnifyingGlass,
  HiPlus,
  HiOutlineUser, HiUser,
  HiOutlineBookmark, HiBookmark,
} from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isActive = (path) => location.pathname === path;

  const tabs = [
    {
      path: '/',
      label: 'Journal',
      outline: <HiOutlineHome className="w-6 h-6" />,
      solid: <HiHome className="w-6 h-6" />,
    },
    {
      path: '/explore',
      label: 'Explore',
      outline: <HiOutlineMagnifyingGlass className="w-6 h-6" />,
      solid: <HiMagnifyingGlass className="w-6 h-6" />,
    },
    null, // FAB Center
    {
      path: '/bookmarks',
      label: 'Treasures',
      outline: <HiOutlineBookmark className="w-6 h-6" />,
      solid: <HiBookmark className="w-6 h-6" />,
      requiresAuth: true
    },
    {
      path: '/profile',
      label: 'Portrait',
      outline: <HiOutlineUser className="w-6 h-6" />,
      solid: <HiUser className="w-6 h-6" />,
      requiresAuth: true
    },
  ];

  return (
    <div className="md:hidden fixed bottom-6 left-6 right-6 z-[100]">
        <div className="bg-brand-charcoal/90 backdrop-blur-2xl rounded-[2.5rem] border border-white/10 shadow-giant px-6 py-3 flex items-center justify-between">
            {tabs.map((tab, i) => {
                if (tab === null) {
                    return (
                        <div key="center-fab" className="relative group">
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={() => navigate(user ? '/create' : '/auth?mode=login')}
                                className="w-16 h-16 bg-brand-saffron text-brand-charcoal rounded-[1.5rem] flex items-center justify-center shadow-luxury -mt-10 group-active:rotate-90 transition-transform duration-500"
                            >
                                <HiPlus className="w-8 h-8 font-bold" />
                            </motion.button>
                        </div>
                    );
                }

                const destination = tab.requiresAuth && !user ? '/auth?mode=login' : tab.path;
                const active = isActive(tab.path);

                return (
                    <button
                        key={tab.label}
                        onClick={() => navigate(destination)}
                        className={`flex flex-col items-center justify-center gap-1.5 transition-all duration-300 ${
                           active ? 'text-brand-saffron scale-110' : 'text-gray-400 opacity-60'
                        }`}
                    >
                        <div className="relative">
                            {active ? tab.solid : tab.outline}
                            {active && (
                                <motion.div 
                                    layoutId="bottom-indicator"
                                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-brand-saffron rounded-full"
                                />
                            )}
                        </div>
                        <span className={`text-[8px] font-bold uppercase tracking-[0.2em] ${active ? 'opacity-100' : 'opacity-0'}`}>
                            {tab.label}
                        </span>
                    </button>
                );
            })}
        </div>
    </div>
  );
};

export default BottomNav;
