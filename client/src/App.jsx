import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import AppLayout from './layouts/AppLayout';

// Auth Guards
import ProtectedRoute from './components/ProtectedRoute';
import UserOnlyRoute from './components/UserOnlyRoute';
import AdminRoute from './components/AdminRoute';

// Pages — Public
import Home from './pages/Home';
import RecipeDetail from './pages/RecipeDetail';
import Auth from './pages/Auth';

// Pages — User Only (Admins cannot access)
import Explore from './pages/Explore';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import CreateRecipe from './pages/CreateRecipe';
import EditRecipe from './pages/EditRecipe';
import Bookmarks from './pages/Bookmarks';
import MyRecipes from './pages/MyRecipes';

// Pages — Admin Only
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <Routes>
      {/* ── Public Routes ── */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/recipe/:slug" element={<RecipeDetail />} />
        {/* Backwards compatibility */}
        <Route path="/recipes/:slug" element={<RecipeDetail />} />
      </Route>

      {/* ── Auth Pages (no layout wrapper) ── */}
      <Route path="/auth" element={<Auth />} />
      <Route path="/login" element={<Navigate to="/auth?mode=login" replace />} />
      <Route path="/register" element={<Navigate to="/auth?mode=register" replace />} />

      {/* ── User Only Routes (AppLayout) ── */}
      {/* Admin users CANNOT access these - they get redirected to /admin */}
      <Route element={<AppLayout />}>
        <Route element={<UserOnlyRoute />}>
          <Route path="/explore" element={<Explore />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/create" element={<CreateRecipe />} />
          <Route path="/edit/:id" element={<EditRecipe />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/my-recipes" element={<MyRecipes />} />
          {/* Redirects */}
          <Route path="/recipes" element={<Navigate to="/explore" replace />} />
          <Route path="/recipes/create" element={<Navigate to="/create" replace />} />
          <Route path="/saved" element={<Navigate to="/bookmarks" replace />} />
        </Route>
      </Route>

      {/* ── Admin Only Routes (No AppLayout - Admin has its own layout) ── */}
      {/* Non-admin users CANNOT access these - they get redirected to /explore */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/*" element={<AdminDashboard />} />
      </Route>

      {/* ── 404 Fallback ── */}
      <Route
        path="*"
        element={
          <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center px-4">
            <div className="text-7xl mb-4">🍽️</div>
            <h1 className="text-3xl font-serif text-textBase mb-2">Page Not Found</h1>
            <p className="text-textMuted mb-6">Looks like this recipe doesn't exist.</p>
            <a href="/" className="btn-primary">Go Home</a>
          </div>
        }
      />
    </Routes>
  );
}

export default App;
