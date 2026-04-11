import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiOutlineEnvelope, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeSlash, HiOutlineUser } from 'react-icons/hi2';

const Auth = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  
  const { login, register, user } = useAuth();
  const navigate = useNavigate();
  
  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/explore', { replace: true });
      }
    }
  }, [user, navigate]);
  
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ displayName: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  // Switch mode logic
  const toggleMode = (newMode) => {
    setMode(newMode);
    setError('');
    setForm({ displayName: '', email: '', password: '', confirmPassword: '' });
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (mode === 'register') {
        if (form.password !== form.confirmPassword) {
          setError('Passwords do not match.');
          setLoading(false);
          return;
        }
        if (form.password.length < 6) {
          setError('Password must be at least 6 characters.');
          setLoading(false);
          return;
        }
        
        const res = await register({ displayName: form.displayName, email: form.email, password: form.password, confirmPassword: form.confirmPassword });
        if (res.success) {
          toast.success('Account created! Logging you in...');
          const loginRes = await login({ email: form.email, password: form.password });
          if (loginRes.success) {
            navigate('/');
          } else {
            toggleMode('login'); // Fallback if auto-login fails
          }
        } else {
          setError(res.error?.message || 'Registration failed.');
        }
      } else {
        // Login
        const res = await login({ email: form.email, password: form.password });
        if (res.success) {
          toast.success('Welcome back!');
          // Check if user is admin and redirect accordingly
          const loggedInUser = res.data?.user || res.data;
          if (loggedInUser?.role === 'admin') {
            navigate('/admin');
          } else {
            navigate('/explore');
          }
        } else {
          setError(res.error?.message || 'Invalid credentials.');
        }
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || `${mode === 'login' ? 'Login' : 'Registration'} failed. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const variants = {
    hidden: { opacity: 0, x: mode === 'login' ? -20 : 20 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: mode === 'login' ? 20 : -20 }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top orange band */}
      <div className="bg-primary h-48 relative flex items-end justify-center pb-0">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-lg absolute -bottom-10 border-4 border-white"
        >
          <span className="text-3xl">{mode === 'login' ? '🍳' : '👨‍🍳'}</span>
        </motion.div>
      </div>

      <div className="flex-1 flex flex-col items-center pt-16 px-5 pb-12">
        <div className="w-full max-w-sm">
          
          {/* Toggle Switch */}
          <div className="flex bg-surfaceHover p-1 rounded-2xl mb-8 relative">
            <motion.div
              layout
              className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-xl shadow-sm border border-borderLight"
              initial={false}
              animate={{
                left: mode === 'login' ? '4px' : 'calc(50%)'
              }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
            <button
              onClick={() => toggleMode('login')}
              className={`flex-1 py-2.5 text-sm font-bold z-10 transition-colors ${mode === 'login' ? 'text-primary' : 'text-textMuted'}`}
            >
              Login
            </button>
            <button
              onClick={() => toggleMode('register')}
              className={`flex-1 py-2.5 text-sm font-bold z-10 transition-colors ${mode === 'register' ? 'text-primary' : 'text-textMuted'}`}
            >
              Sign Up
            </button>
          </div>

          <h1 className="text-3xl font-serif text-textBase text-center mb-1">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-textMuted text-sm text-center mb-8">
            {mode === 'login' ? 'Login to your RecipeCraft account' : 'Join the RecipeCraft community'}
          </p>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl mb-5 border border-red-100 flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.form
              key={mode}
              variants={variants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.2 }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {mode === 'register' && (
                <div className="relative">
                  <HiOutlineUser className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-textDim" />
                  <input
                    type="text"
                    name="displayName"
                    required
                    placeholder="Your full name"
                    value={form.displayName}
                    onChange={handleChange}
                    className="input-field pl-11"
                  />
                </div>
              )}

              <div className="relative">
                <HiOutlineEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-textDim" />
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="Email address"
                  value={form.email}
                  onChange={handleChange}
                  className="input-field pl-11"
                />
              </div>

              <div className="relative">
                <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-textDim" />
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  required
                  placeholder={mode === 'register' ? "Password (min 6 chars)" : "Password"}
                  value={form.password}
                  onChange={handleChange}
                  className="input-field pl-11 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-textDim hover:text-primary"
                >
                  {showPass ? <HiOutlineEyeSlash className="w-5 h-5" /> : <HiOutlineEye className="w-5 h-5" />}
                </button>
              </div>

              {mode === 'register' && (
                <div className="relative">
                  <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-textDim" />
                  <input
                    type="password"
                    name="confirmPassword"
                    required
                    placeholder="Confirm password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    className="input-field pl-11"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2"
              >
                {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                {loading ? (mode === 'login' ? 'Logging in...' : 'Creating account...') : (mode === 'login' ? 'Login' : 'Create Account')}
              </button>
            </motion.form>
          </AnimatePresence>

          <div className="my-6 flex items-center gap-3 text-textDim text-xs">
            <div className="flex-1 h-px bg-borderLight" />
            OR CONTINUE WITH
            <div className="flex-1 h-px bg-borderLight" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-borderLight bg-white text-textMuted text-sm font-medium hover:border-primary/30 transition-colors shadow-sm">
              <span>🔵</span> Google
            </button>
            <button className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-borderLight bg-white text-textMuted text-sm font-medium hover:border-primary/30 transition-colors shadow-sm">
              <span>🍎</span> Apple
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default Auth;
