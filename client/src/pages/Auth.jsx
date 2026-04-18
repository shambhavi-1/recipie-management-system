import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  HiOutlineEnvelope,
  HiOutlineLockClosed,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineUser,
  HiArrowLeft
} from 'react-icons/hi2';

const Auth = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';

  const { login, register, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : '/explore', { replace: true });
    }
  }, [user, navigate]);

  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ displayName: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const toggleMode = () => {
    const newMode = mode === 'login' ? 'register' : 'login';
    setMode(newMode);
    setError('');
    setForm({ displayName: '', email: '', password: '', confirmPassword: '' });
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const getErrorMessage = (err) => {
    const code = err?.response?.data?.error?.code || '';
    const msg  = err?.response?.data?.error?.message || '';
    const map = {
      INVALID_CREDENTIALS: 'Incorrect email or password. Please try again.',
      DUPLICATE_EMAIL:     'An account with this email already exists.',
      ACCOUNT_SUSPENDED:   'Your account has been suspended. Contact support.',
      VALIDATION_ERROR:    msg || 'Please check your inputs and try again.',
      RATE_LIMIT_EXCEEDED: 'Too many attempts. Please wait a moment and try again.',
    };
    return map[code] || msg || 'Something went wrong. Please try again.';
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
        const res = await register({
          displayName: form.displayName,
          email: form.email,
          password: form.password,
          confirmPassword: form.confirmPassword
        });
        if (res.success) {
          toast.success('Welcome to the community! 🎉');
        } else {
          setError(res.error?.message || 'Registration failed. Please try again.');
        }
      } else {
        const res = await login({ email: form.email, password: form.password });
        if (res.success) {
          toast.success('Welcome back! 👋');
        } else {
          setError(res.error?.message || 'Login failed. Please try again.');
        }
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const images = [
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=400",
    "https://images.unsplash.com/photo-1473093226795-af9932fe5856?auto=format&fit=crop&q=80&w=400",
    "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=400",
    "https://plus.unsplash.com/premium_photo-1695756121533-3f60bee7ba7b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&q=80&w=400",
    "https://plus.unsplash.com/premium_photo-1661419883163-bb4df1c10109?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=400",
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=400",
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=400",
  ];

  return (
    <div className="min-h-screen bg-white flex overflow-hidden">
      {/* --- Left Side: Form --- */}
      <div className="w-full lg:w-[45%] flex flex-col justify-center px-8 md:px-16 lg:px-20 py-12 relative">
        <div className="max-w-md w-full mx-auto">
          <Link to="/" className="inline-flex items-center gap-2 mb-12 text-gray-400 hover:text-brand-saffron transition-all group">
            <HiArrowLeft className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-bold uppercase tracking-widest">Back</span>
          </Link>

          <header className="mb-10 text-center">
            <div className="w-12 h-12 bg-brand-saffron rounded-xl mx-auto mb-6 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-brand-saffron/20">
              R
            </div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-brand-charcoal mb-2">
              {mode === 'login' ? 'Welcome Back!' : 'Good Morning!'}
            </h1>
            <p className="text-gray-400 font-medium">
              {mode === 'login' ? "Don't have an account?" : "Already have an account?"}
              <button
                onClick={toggleMode}
                className="ml-2 text-brand-saffron font-bold hover:underline"
              >
                {mode === 'login' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </header>

          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-red-50 text-red-600 p-4 rounded-2xl mb-6 text-sm font-medium border border-red-100 flex items-center gap-3"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence mode="wait">
              {mode === 'register' && (
                <motion.div
                  key="name"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-1 mb-2 block">Full Name</label>
                  <div className="relative group">
                    <HiOutlineUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand-saffron transition-colors" />
                    <input
                      type="text"
                      name="displayName"
                      required
                      placeholder="Chef Name"
                      value={form.displayName}
                      onChange={handleChange}
                      className="w-full bg-gray-50 border border-transparent focus:border-brand-saffron focus:bg-white rounded-2xl py-3 lg:py-4 pl-12 pr-4 transition-all outline-none font-medium text-sm"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-1 mb-2 block">Email Address</label>
              <div className="relative group">
                <HiOutlineEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand-saffron transition-colors" />
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="name@email.com"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border border-transparent focus:border-brand-saffron focus:bg-white rounded-2xl py-3 lg:py-4 pl-12 pr-4 transition-all outline-none font-medium text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-1 mb-2 block">Password</label>
              <div className="relative group">
                <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand-saffron transition-colors" />
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  required
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border border-transparent focus:border-brand-saffron focus:bg-white rounded-2xl py-3 lg:py-4 pl-12 pr-12 transition-all outline-none font-medium text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-brand-saffron transition-colors"
                >
                  {showPass ? <HiOutlineEyeSlash /> : <HiOutlineEye />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
              >
                <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-1 mb-2 block">Confirm Password</label>
                <div className="relative group">
                  <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-brand-saffron transition-colors" />
                  <input
                    type="password"
                    name="confirmPassword"
                    required
                    placeholder="••••••••"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    className="w-full bg-gray-50 border border-transparent focus:border-brand-saffron focus:bg-white rounded-2xl py-3 lg:py-4 pl-12 pr-4 transition-all outline-none font-medium text-sm"
                  />
                </div>
              </motion.div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gray-200 hover:bg-brand-charcoal text-gray-500 hover:text-white rounded-full font-bold transition-all flex items-center justify-center gap-2 group shadow-lg shadow-gray-100"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>{mode === 'login' ? 'Sign In' : 'Sign Up'}</span>
                    <HiArrowLeft className="rotate-180 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="relative my-10">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-tighter">
              <span className="bg-white px-4 text-gray-300 font-bold">Or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center gap-3 py-3 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all font-bold text-sm text-brand-charcoal">
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
              Google
            </button>
            <button className="flex items-center justify-center gap-3 py-3 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all font-bold text-sm text-brand-charcoal">
              <img src="https://www.svgrepo.com/show/305714/apple.svg" className="w-5 h-5" alt="Apple" />
              Apple
            </button>
          </div>

          <p className="mt-10 text-center text-[10px] text-gray-400 font-medium px-8 leading-relaxed">
            By clicking {mode === 'login' ? 'Sign In' : 'Sign Up'}, you agree to our <span className="underline cursor-pointer">Terms of Service</span> and <span className="underline cursor-pointer">Privacy Policy</span>.
          </p>
        </div>
      </div>

      {/* --- Right Side: Tight Image Grid --- */}
      <div className="hidden lg:grid w-[55%] grid-cols-3 gap-1 p-1 bg-gray-50 overflow-hidden h-screen">
        {images.map((img, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1, duration: 1 }}
            className="relative overflow-hidden group"
          >
            <img
              src={img}
              alt=""
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-brand-charcoal/20 opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Auth;
