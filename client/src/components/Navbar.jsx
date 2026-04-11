import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineBars3, HiXMark, HiOutlineUser } from 'react-icons/hi2';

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
      className={`font-medium transition-colors ${
        isActive(to) ? 'text-primary' : 'text-textMuted hover:text-primary'
      }`}
    >
      {label}
    </Link>
  );

  return (
    <nav className="sticky top-0 z-50 w-full bg-surface/90 backdrop-blur-md border-b border-borderLight">
      <div className="container mx-auto px-4 lg:max-w-6xl">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl font-serif font-bold tracking-tight">
              <span className="text-primary">Recipe</span>
              <span className="text-secondary">Craft</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLink('/', 'Home')}
            {navLink('/explore', 'Explore')}
            {user && navLink('/dashboard', 'Dashboard')}
            {user?.role === 'admin' && (
              <Link to="/admin" className="font-medium text-amber-600 hover:text-amber-700 transition-colors">
                Admin
              </Link>
            )}
          </div>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <div className="relative group">
                <button className="flex items-center gap-2">
                  <img
                    src={
                      user.avatar ||
                      user.profilePicture ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || 'U')}&background=ea9121&color=fff`
                    }
                    alt="Profile"
                    className="w-9 h-9 rounded-full border-2 border-primary/30 object-cover"
                  />
                  <span className="text-sm font-medium text-textBase">{user.displayName}</span>
                </button>
                <div className="absolute right-0 top-full mt-2 w-48 bg-surface rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.1)] border border-borderLight opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 py-2 z-50">
                  <Link to="/profile" className="flex items-center gap-2 px-4 py-2.5 text-sm text-textBase hover:bg-surfaceHover hover:text-primary transition-colors">
                    <HiOutlineUser className="w-4 h-4" /> Profile
                  </Link>
                  <Link to="/create" className="block px-4 py-2.5 text-sm text-textBase hover:bg-surfaceHover hover:text-primary transition-colors">
                    Create Recipe
                  </Link>
                  <div className="border-t border-borderLight my-1" />
                  <button onClick={handleLogout} className="block w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors">
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/auth?mode=login" className="font-medium text-textMuted hover:text-primary transition-colors text-sm">
                  Log in
                </Link>
                <Link to="/auth?mode=register" className="btn-primary !py-2 !px-5 text-sm">
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-textMuted hover:text-primary focus:outline-none"
          >
            {isOpen ? <HiXMark className="h-6 w-6" /> : <HiOutlineBars3 className="h-6 w-6" />}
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
            className="md:hidden bg-surface border-t border-borderLight overflow-hidden"
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-1">
              <Link to="/" onClick={() => setIsOpen(false)} className="py-2.5 font-medium text-textMuted hover:text-primary">Home</Link>
              <Link to="/explore" onClick={() => setIsOpen(false)} className="py-2.5 font-medium text-textMuted hover:text-primary">Explore</Link>
              {user ? (
                <>
                  <Link to="/dashboard" onClick={() => setIsOpen(false)} className="py-2.5 font-medium text-textMuted hover:text-primary">Dashboard</Link>
                  <Link to="/profile" onClick={() => setIsOpen(false)} className="py-2.5 font-medium text-textMuted hover:text-primary">Profile</Link>
                  <Link to="/create" onClick={() => setIsOpen(false)} className="py-2.5 font-medium text-textMuted hover:text-primary">Create Recipe</Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" onClick={() => setIsOpen(false)} className="py-2.5 font-medium text-amber-600">Admin Panel</Link>
                  )}
                  <div className="border-t border-borderLight pt-3 mt-1">
                    <button onClick={handleLogout} className="py-2 font-medium text-red-500">Logout</button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col gap-3 pt-3 border-t border-borderLight">
                  <Link to="/auth?mode=login" onClick={() => setIsOpen(false)} className="py-2 font-medium text-textMuted hover:text-primary">Log in</Link>
                  <Link to="/auth?mode=register" onClick={() => setIsOpen(false)} className="btn-primary text-center">Sign up</Link>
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
