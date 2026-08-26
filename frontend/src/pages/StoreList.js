import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const StoreList = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { user } = useAuth();

  const fetchStores = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      const res = await api.get('/stores', { params });
      setStores(res.data.stores);
      setTotalPages(Math.ceil(res.data.total / 10) || 1);
    } catch (err) {
      console.error('Failed to fetch stores');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStores(); }, [page, search]);

  const handleRate = async (storeId, rating) => {
    try {
      await api.post(`/stores/${storeId}/rate`, { rating });
      fetchStores();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit rating');
    }
  };

  const handleUpdateRating = async (storeId, rating) => {
    try {
      await api.put(`/stores/${storeId}/rate`, { rating });
      fetchStores();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update rating');
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Stores</h2>
      <input
        placeholder="Search by name or address..."
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px', width: '100%', marginBottom: '15px', boxSizing: 'border-box' }}
      />
      {loading ? <p>Loading...</p> : (
        <div>
          {stores.map((store) => (
            <div key={store.id} style={{ background: 'white', padding: '15px', marginBottom: '10px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: '0 0 5px' }}>{store.name}</h3>
                <p style={{ margin: '0 0 5px', color: '#666' }}>{store.address}</p>
                <p style={{ margin: '0' }}>Overall Rating: <strong>{store.average_rating ? parseFloat(store.average_rating).toFixed(1) : 'No ratings'}</strong></p>
                {store.user_rating !== null && <p style={{ margin: '0', color: '#1a73e8' }}>Your Rating: <strong>{store.user_rating}</strong></p>}
              </div>
              <div>
                {store.user_rating === null ? (
                  <div>
                    <span>Rate: </span>
                    {[1, 2, 3, 4, 5].map((r) => (
                      <button key={r} onClick={() => handleRate(store.id, r)} style={{ margin: '2px', padding: '5px 10px', cursor: 'pointer', background: '#e3f2fd', border: '1px solid #1a73e8', borderRadius: '4px' }}>{r}</button>
                    ))}
                  </div>
                ) : (
                  <div>
                    <span>Update: </span>
                    {[1, 2, 3, 4, 5].map((r) => (
                      <button key={r} onClick={() => handleUpdateRating(store.id, r)} style={{ margin: '2px', padding: '5px 10px', cursor: 'pointer', background: store.user_rating === r ? '#1a73e8' : '#e3f2fd', color: store.user_rating === r ? 'white' : '#1a73e8', border: '1px solid #1a73e8', borderRadius: '4px' }}>{r}</button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {stores.length === 0 && <p>No stores found.</p>}
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '15px' }}>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} style={{ padding: '5px 15px' }}>Prev</button>
        <span>Page {page} of {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} style={{ padding: '5px 15px' }}>Next</button>
      </div>
    </div>
  );
};

export default StoreList;
