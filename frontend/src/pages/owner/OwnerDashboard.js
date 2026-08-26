import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const OwnerDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/owner/dashboard');
        setDashboard({
          store: res.data.store,
          averageRating: res.data.store.average_rating,
          ratings: res.data.ratings,
        });
      } catch (err) {
        console.error('Failed to fetch dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;
  if (!dashboard) return <div style={{ padding: '20px' }}>No store found for your account.</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h2>Store Owner Dashboard</h2>
      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
        <h3>{dashboard.store.name}</h3>
        <p><strong>Email:</strong> {dashboard.store.email}</p>
        <p><strong>Address:</strong> {dashboard.store.address}</p>
        <p><strong>Average Rating:</strong> {dashboard.averageRating ? parseFloat(dashboard.averageRating).toFixed(1) : 'No ratings yet'}</p>
      </div>
      <h3>Users Who Rated Your Store</h3>
      {dashboard.ratings.length === 0 ? (
        <p>No ratings yet.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f5f5f5' }}>
              <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'left' }}>Name</th>
              <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'left' }}>Email</th>
              <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'left' }}>Rating</th>
              <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'left' }}>Date</th>
            </tr>
          </thead>
          <tbody>
            {dashboard.ratings.map((r, i) => (
              <tr key={i}>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{r.user_name}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{r.user_email}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{r.rating}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{new Date(r.rated_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default OwnerDashboard;
