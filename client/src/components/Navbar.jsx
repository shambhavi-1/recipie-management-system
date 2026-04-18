import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiOutlineBars3, 
  HiXMark, 
  HiOutlineUser,
  HiOutlineBookmark,
  HiOutlinePlusCircle,
  HiOutlineArrowLeftOnRectangle,
  HiOutlineSquares2X2
} from 'react-icons/hi2';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const navLink = (to, label) => (
    <Link
      to={to}
      onClick={() => setIsOpen(false)}
      className={`relative text-[10px] font-bold uppercase tracking-[0.3em] transition-all duration-300 py-2 px-4 rounded-xl group ${
        isActive(to) ? 'text-brand-saffron bg-brand-saffron/5 shadow-sm' : 'text-brand-charcoal/60 hover:text-brand-charcoal hover:bg-brand-cream/30'
      }`}
    >
      {label}
      <span className={`absolute bottom-0 left-0 w-full h-[2px] bg-brand-saffron transition-transform duration-500 origin-left ${isActive(to) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
    </Link>
  );

  return (
    <nav className="sticky top-0 z-[100] w-full bg-white/70 backdrop-blur-2xl border-b border-brand-cream-dark">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="flex justify-between items-center h-20 lg:h-28">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-4 group">
            <div className="w-10 h-10 bg-brand-charcoal flex items-center justify-center rounded-sm rotate-45 group-hover:bg-brand-saffron transition-all duration-700 shadow-2xl shadow-brand-charcoal/20">
              <span className="text-white font-serif text-xl font-bold -rotate-45">R</span>
            </div>
            <div className="flex flex-col">
                <span className="text-2xl font-serif font-bold tracking-tighter text-brand-charcoal leading-none">
                Recipe<span className="italic text-brand-saffron">Craft</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-gray-300 mt-1 leading-none">Archives</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-16">
            {navLink('/', 'Home')}
            {navLink('/explore', 'Explore')}
            {user && navLink('/dashboard', 'Dashboard')}
            {user && navLink('/feed', 'Feed')}
            {user?.role === 'admin' && (
              <Link 
                to="/admin" 
                className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-2 border-2 border-brand-forest/20 text-brand-forest rounded-full hover:bg-brand-forest hover:text-white transition-all shadow-sm"
              >
                Admin
              </Link>
            )}
          </div>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-10">
            {user ? (
              <div className="relative group">
                <button className="flex items-center gap-4 py-2">
                  <div className="relative">
                    <img
                      src={
                        user.avatar ||
                        user.profilePicture ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || 'U')}&background=ea9121&color=fff`
                      }
                      alt="Profile"
                      className="w-12 h-12 rounded-2xl border-2 border-brand-cream-dark object-cover shadow-lg transition-transform group-hover:scale-105"
                    />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-brand-forest border-4 border-white rounded-full"></div>
                  </div>
                  <div className="text-left hidden xl:block">
                    <p className="text-sm font-serif font-bold italic text-brand-charcoal leading-none mb-1">{user.displayName}</p>
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{user.role}</p>
                  </div>
                </button>
                
                {/* Dropdown Menu */}
                <div className="absolute right-0 top-full mt-4 w-64 bg-white rounded-[2rem] shadow-perfume border border-brand-cream-dark opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 py-6 z-50 translate-y-4 group-hover:translate-y-0">
                  <div className="px-8 py-4 border-b border-brand-cream-dark mb-4">
                    <p className="text-[9px] font-bold text-gray-300 uppercase tracking-widest mb-2">Signed in as</p>
                    <p className="text-sm font-bold text-brand-charcoal truncate">{user.email}</p>
                  </div>
                  
                  <div className="px-4 space-y-1">
                      <Link to="/profile" className="flex items-center gap-4 px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-brand-charcoal hover:bg-brand-cream/50 rounded-2xl transition-all group/item">
                        <HiOutlineUser className="w-5 h-5 text-gray-300 group-hover/item:text-brand-saffron transition-colors" /> My Profile
                      </Link>
                      <Link to="/bookmarks" className="flex items-center gap-4 px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-brand-charcoal hover:bg-brand-cream/50 rounded-2xl transition-all group/item">
                        <HiOutlineBookmark className="w-5 h-5 text-gray-300 group-hover/item:text-brand-saffron transition-colors" /> Bookmarks
                      </Link>
                      <Link to="/create" className="flex items-center gap-4 px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-brand-charcoal hover:bg-brand-cream/50 rounded-2xl transition-all group/item">
                        <HiOutlinePlusCircle className="w-5 h-5 text-gray-300 group-hover/item:text-brand-saffron transition-colors" /> New Recipe
                      </Link>
                  </div>

                  <div className="mx-8 border-t border-brand-cream-dark my-4" />
                  
                  <div className="px-4">
                      <button onClick={handleLogout} className="flex items-center gap-4 w-full px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-red-500 hover:bg-red-50 rounded-2xl transition-all group/item">
                        <HiOutlineArrowLeftOnRectangle className="w-5 h-5 group-hover/item:translate-x-1 transition-transform" /> Sign Out
                      </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-8">
                <Link to="/auth?mode=login" className="text-[10px] font-bold uppercase tracking-[0.3em] text-brand-charcoal/40 hover:text-brand-charcoal transition-all">
                  Sign In
                </Link>
                <Link to="/auth?mode=register" className="bg-brand-charcoal text-white text-[10px] font-bold uppercase tracking-[0.3em] px-10 py-5 rounded-full hover:bg-brand-saffron shadow-2xl shadow-brand-charcoal/20 transition-all duration-500">
                  Join Now
                </Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden w-12 h-12 flex items-center justify-center rounded-2xl bg-brand-charcoal/5 text-brand-charcoal hover:bg-brand-saffron hover:text-white transition-all shadow-sm"
          >
            {isOpen ? <HiXMark className="h-5 w-5" /> : <HiOutlineBars3 className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden absolute top-full left-0 w-full bg-white border-t border-brand-cream-dark shadow-giant z-40 overflow-hidden"
          >
            <div className="px-10 py-16 flex flex-col gap-12">
              <div className="flex flex-col gap-8">
                {navLink('/', 'Home')}
                {navLink('/explore', 'Explore')}
                {user && navLink('/dashboard', 'Dashboard')}
                {user && navLink('/feed', 'Feed')}
              </div>
              
              {user ? (
                <div className="pt-12 border-t border-brand-cream-dark flex flex-col gap-8">
                  <div className="flex items-center gap-6">
                     <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.displayName}`} className="w-16 h-16 rounded-3xl object-cover shadow-lg border-2 border-brand-cream-dark" />
                     <div>
                       <p className="font-serif font-bold italic text-lg text-brand-charcoal">{user.displayName}</p>
                       <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">{user.role}</p>
                     </div>
                  </div>
                  
                  <div className="flex flex-col gap-6 pl-2">
                    <Link to="/profile" onClick={() => setIsOpen(false)} className="text-[11px] font-bold uppercase tracking-widest text-brand-charcoal hover:text-brand-saffron transition-colors">My Profile</Link>
                    <Link to="/bookmarks" onClick={() => setIsOpen(false)} className="text-[11px] font-bold uppercase tracking-widest text-brand-charcoal hover:text-brand-saffron transition-colors">Bookmarks</Link>
                    <Link to="/create" onClick={() => setIsOpen(false)} className="text-[11px] font-bold uppercase tracking-widest text-brand-charcoal hover:text-brand-saffron transition-colors">New Recipe</Link>
                    <button onClick={handleLogout} className="text-left text-[11px] font-bold uppercase tracking-widest text-red-500">Sign Out</button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4 pt-12 border-t border-brand-cream-dark">
                  <Link to="/auth?mode=login" onClick={() => setIsOpen(false)} className="text-center font-bold text-brand-charcoal py-6 border-2 border-brand-cream-dark rounded-full hover:bg-brand-cream transition-all">Sign In</Link>
                  <Link to="/auth?mode=register" onClick={() => setIsOpen(false)} className="text-center font-bold bg-brand-charcoal text-white py-6 rounded-full shadow-xl">Join Now</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
