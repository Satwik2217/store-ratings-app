import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import SortableTable from '../../components/SortableTable';

const AdminStores = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStore, setNewStore] = useState({ name: '', email: '', address: '', owner_id: '' });
  const [formErrors, setFormErrors] = useState({});

  const fetchStores = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      const res = await api.get('/admin/stores', { params });
      setStores(res.data.stores);
      setTotalPages(Math.ceil(res.data.total / 10) || 1);
    } catch (err) {
      console.error('Failed to fetch stores');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStores(); }, [page, search]);

  const handleAddStore = async (e) => {
    e.preventDefault();
    setFormErrors({});
    try {
      const payload = { ...newStore };
      if (!payload.owner_id) delete payload.owner_id;
      else payload.owner_id = parseInt(payload.owner_id);
      await api.post('/admin/stores', payload);
      setShowAddModal(false);
      setNewStore({ name: '', email: '', address: '', owner_id: '' });
      fetchStores();
    } catch (err) {
      if (err.response?.data?.errors) {
        const errs = {};
        err.response.data.errors.forEach((e) => { errs[e.path] = e.msg; });
        setFormErrors(errs);
      } else {
        setFormErrors({ general: err.response?.data?.message || 'Failed to add store' });
      }
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    { key: 'average_rating', label: 'Rating', render: (val) => val ? parseFloat(val).toFixed(1) : 'No ratings' },
  ];

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Manage Stores</h2>
        <button onClick={() => setShowAddModal(true)} style={{ padding: '10px 20px', background: '#1a73e8', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Add Store</button>
      </div>
      <input placeholder="Search by name, email, address..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px', width: '100%', marginBottom: '15px', boxSizing: 'border-box' }} />
      {loading ? <p>Loading...</p> : <SortableTable columns={columns} data={stores} />}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '15px' }}>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} style={{ padding: '5px 15px' }}>Prev</button>
        <span>Page {page} of {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} style={{ padding: '5px 15px' }}>Next</button>
      </div>

      {showAddModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', padding: '30px', borderRadius: '8px', width: '450px' }}>
            <h3>Add New Store</h3>
            {formErrors.general && <div style={{ color: 'red', marginBottom: '10px' }}>{formErrors.general}</div>}
            <form onSubmit={handleAddStore}>
              {['name', 'email', 'address'].map((field) => (
                <div key={field} style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', textTransform: 'capitalize' }}>{field}</label>
                  <input
                    type={field === 'email' ? 'email' : 'text'}
                    value={newStore[field]}
                    onChange={(e) => setNewStore({ ...newStore, [field]: e.target.value })}
                    required
                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                  {formErrors[field] && <div style={{ color: 'red', fontSize: '12px' }}>{formErrors[field]}</div>}
                </div>
              ))}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Owner ID (optional)</label>
                <input type="number" value={newStore.owner_id} onChange={(e) => setNewStore({ ...newStore, owner_id: e.target.value })} style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }} />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowAddModal(false)} style={{ padding: '8px 20px', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ padding: '8px 20px', background: '#1a73e8', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Add</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStores;
