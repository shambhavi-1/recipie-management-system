import { useNavigate, useLocation } from 'react-router-dom';
import {
  HiOutlineHome, HiHome,
  HiOutlineMagnifyingGlass, HiMagnifyingGlass,
  HiPlus,
  HiOutlineUser, HiUser,
  HiOutlineHeart, HiHeart,
} from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isActive = (path) => location.pathname === path;

  const tabs = [
    {
      path: '/',
      label: 'Home',
      icon: <HiOutlineHome className="w-6 h-6" />,
      activeIcon: <HiHome className="w-6 h-6" />,
    },
    {
      path: '/explore',
      label: 'Explore',
      icon: <HiOutlineMagnifyingGlass className="w-6 h-6" />,
      activeIcon: <HiMagnifyingGlass className="w-6 h-6" />,
    },
    null, // center FAB placeholder
    {
      path: user ? '/dashboard' : '/auth?mode=login',
      label: 'Saved',
      icon: <HiOutlineHeart className="w-6 h-6" />,
      activeIcon: <HiHeart className="w-6 h-6" />,
    },
    {
      path: user ? '/profile' : '/auth?mode=login',
      label: 'Profile',
      icon: <HiOutlineUser className="w-6 h-6" />,
      activeIcon: <HiUser className="w-6 h-6" />,
    },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-borderLight shadow-[0_-4px_20px_rgba(0,0,0,0.06)] z-50 h-[68px] flex items-center justify-around px-2">
      {tabs.map((tab, i) => {
        if (tab === null) {
          return (
            <div key="fab" className="relative flex items-center justify-center -mt-8">
              <button
                onClick={() => navigate(user ? '/create' : '/auth?mode=login')}
                className="w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-[0_8px_24px_rgba(234,145,33,0.45)] transition-all active:scale-90 hover:bg-primary/90"
              >
                <HiPlus className="w-7 h-7" />
              </button>
            </div>
          );
        }
        const active = isActive(tab.path);
        return (
          <button
            key={tab.label}
            onClick={() => navigate(tab.path)}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 transition-colors ${
              active ? 'text-primary' : 'text-textDim'
            }`}
          >
            {active ? tab.activeIcon : tab.icon}
            <span className="text-[10px] font-medium">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default BottomNav;
