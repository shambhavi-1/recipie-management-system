import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * AdminRoute - Only allows admin users to access admin pages
 * Non-admin users are redirected to /explore
 * Unauthenticated users are redirected to /login
 */
const AdminRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth?mode=login" replace />;
  }

  // If user is not admin, redirect them away from admin pages
  if (user.role !== 'admin') {
    return <Navigate to="/explore" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;
