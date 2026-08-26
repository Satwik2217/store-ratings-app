import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get(`/admin/users/${id}`);
        setUser(res.data.user);
      } catch (err) {
        console.error('Failed to fetch user');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;
  if (!user) return <div style={{ padding: '20px' }}>User not found</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '600px' }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: '15px', padding: '5px 15px', cursor: 'pointer' }}>← Back</button>
      <h2>User Details</h2>
      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Address:</strong> {user.address || 'N/A'}</p>
        <p><strong>Role:</strong> {user.role?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
        {user.role === 'store_owner' && user.store && (
          <p><strong>Store Rating:</strong> {user.store.average_rating > 0 ? parseFloat(user.store.average_rating).toFixed(1) : 'No ratings yet'}</p>
        )}
      </div>
    </div>
  );
};

export default UserDetails;
