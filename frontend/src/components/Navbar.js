import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated) return null;

  return (
    <nav style={{ background: '#1a73e8', padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ color: 'white', fontWeight: 'bold', fontSize: '18px' }}>Store Ratings</div>
      <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
        {user?.role === 'system_admin' && (
          <>
            <Link to="/admin/dashboard" style={{ color: 'white', textDecoration: 'none' }}>Dashboard</Link>
            <Link to="/admin/users" style={{ color: 'white', textDecoration: 'none' }}>Users</Link>
            <Link to="/admin/stores" style={{ color: 'white', textDecoration: 'none' }}>Stores</Link>
          </>
        )}
        {user?.role === 'normal_user' && (
          <Link to="/stores" style={{ color: 'white', textDecoration: 'none' }}>Stores</Link>
        )}
        {user?.role === 'store_owner' && (
          <Link to="/owner/dashboard" style={{ color: 'white', textDecoration: 'none' }}>Dashboard</Link>
        )}
        <Link to="/update-password" style={{ color: 'white', textDecoration: 'none' }}>Update Password</Link>
        <span style={{ color: '#e0e0e0' }}>{user?.name}</span>
        <button onClick={handleLogout} style={{ background: '#d32f2f', color: 'white', border: 'none', padding: '5px 15px', borderRadius: '4px', cursor: 'pointer' }}>Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;
