import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to fetch dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h2>Admin Dashboard</h2>
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        <div style={{ flex: 1, background: '#e3f2fd', padding: '30px', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ fontSize: '36px', margin: '0', color: '#1565c0' }}>{stats.totalUsers}</h3>
          <p style={{ margin: '5px 0 0', color: '#333' }}>Total Users</p>
        </div>
        <div style={{ flex: 1, background: '#e8f5e9', padding: '30px', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ fontSize: '36px', margin: '0', color: '#2e7d32' }}>{stats.totalStores}</h3>
          <p style={{ margin: '5px 0 0', color: '#333' }}>Total Stores</p>
        </div>
        <div style={{ flex: 1, background: '#fff3e0', padding: '30px', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ fontSize: '36px', margin: '0', color: '#e65100' }}>{stats.totalRatings}</h3>
          <p style={{ margin: '5px 0 0', color: '#333' }}>Total Ratings</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
