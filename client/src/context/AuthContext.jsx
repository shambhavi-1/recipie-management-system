import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    try {
      const response = await api.get('/auth/me');
      if (response.data.success) {
        if (response.data.data && response.data.data.user !== undefined) {
          setUser(response.data.data.user);
        } else {
          setUser(response.data.data);
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.success) {
      setUser(response.data.data?.user || response.data.data);
    }
    return response.data;
  };

  // Register does NOT set user — caller handles redirect to /login
  const register = async (userData) => {
    const response = await api.post('/auth/register', userData);
    if (response.data.success) {
      setUser(response.data.data?.user || response.data.data);
    }
    return response.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch { /* silent */ }
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    fetchUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div className="min-h-screen flex items-center justify-center bg-brand-cream">
          <div className="w-12 h-12 border-4 border-brand-saffron border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};
