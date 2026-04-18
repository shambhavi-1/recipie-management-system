import { useState, useEffect } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminHeader from '../components/admin/AdminHeader';
import { AnimatePresence, motion } from 'framer-motion';

const AdminLayout = () => {
  const { user, loading } = useAuth();
  const socket = useSocket();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [pendingCounts, setPendingCounts] = useState({
    recipes: 0,
    comments: 0
  });

  // Socket listener for live badges
  useEffect(() => {
    if (socket) {
      socket.on('admin:recipe_pending', (data) => {
        setPendingCounts(prev => ({ ...prev, recipes: data.pendingCount }));
      });

      return () => {
        socket.off('admin:recipe_pending');
      };
    }
  }, [socket]);

  // Role guard (Moved AFTER all hooks to follow React rules)
  if (!loading && (!user || user.role !== 'admin')) {
    return <Navigate to="/dashboard" replace />;
  }

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const toggleMobile = () => setIsMobileOpen(!isMobileOpen);

  return (
    <div className="min-h-screen bg-brand-cream flex font-sans text-brand-charcoal overflow-hidden">
      {/* Sidebar - Desktop */}
      <AdminSidebar 
        isOpen={isSidebarOpen} 
        toggle={toggleSidebar} 
        isMobile={false}
        pendingCounts={pendingCounts}
      />

      {/* Sidebar - Mobile Drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={toggleMobile}
              className="fixed inset-0 bg-brand-charcoal/40 backdrop-blur-sm z-50 lg:hidden"
            />
            <AdminSidebar 
              isOpen={true} 
              toggle={toggleMobile} 
              isMobile={true}
              pendingCounts={pendingCounts}
            />
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <AdminHeader 
          toggleMobile={toggleMobile} 
          isSidebarOpen={isSidebarOpen}
        />
        
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 md:p-8 lg:p-12">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <Outlet context={{ pendingCounts, setPendingCounts }} />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
