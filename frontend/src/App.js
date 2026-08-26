import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import UpdatePassword from './pages/UpdatePassword';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import UserDetails from './pages/admin/UserDetails';
import AdminStores from './pages/admin/AdminStores';
import StoreList from './pages/StoreList';
import OwnerDashboard from './pages/owner/OwnerDashboard';

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/login" />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (isAuthenticated) {
    if (user?.role === 'system_admin') return <Navigate to="/admin/dashboard" />;
    if (user?.role === 'store_owner') return <Navigate to="/owner/dashboard" />;
    return <Navigate to="/stores" />;
  }
  return children;
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <div style={{ minHeight: 'calc(100vh - 50px)', background: '#f5f5f5' }}>
          <Routes>
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
            <Route path="/update-password" element={<ProtectedRoute><UpdatePassword /></ProtectedRoute>} />
            <Route path="/admin/dashboard" element={<ProtectedRoute roles={['system_admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute roles={['system_admin']}><AdminUsers /></ProtectedRoute>} />
            <Route path="/admin/users/:id" element={<ProtectedRoute roles={['system_admin']}><UserDetails /></ProtectedRoute>} />
            <Route path="/admin/stores" element={<ProtectedRoute roles={['system_admin']}><AdminStores /></ProtectedRoute>} />
            <Route path="/stores" element={<ProtectedRoute roles={['normal_user']}><StoreList /></ProtectedRoute>} />
            <Route path="/owner/dashboard" element={<ProtectedRoute roles={['store_owner']}><OwnerDashboard /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
