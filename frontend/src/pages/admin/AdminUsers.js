import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import SortableTable from '../../components/SortableTable';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', address: '', role: 'normal_user' });
  const [formErrors, setFormErrors] = useState({});
  const navigate = useNavigate();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const res = await api.get('/admin/users', { params });
      setUsers(res.data.users);
      setTotalPages(Math.ceil(res.data.total / 10) || 1);
    } catch (err) {
      console.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [page, search, roleFilter]);

  const handleAddUser = async (e) => {
    e.preventDefault();
    setFormErrors({});
    try {
      await api.post('/admin/users', newUser);
      setShowAddModal(false);
      setNewUser({ name: '', email: '', password: '', address: '', role: 'normal_user' });
      fetchUsers();
    } catch (err) {
      if (err.response?.data?.errors) {
        const errs = {};
        err.response.data.errors.forEach((e) => { errs[e.path] = e.msg; });
        setFormErrors(errs);
      } else {
        setFormErrors({ general: err.response?.data?.message || 'Failed to add user' });
      }
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    { key: 'role', label: 'Role', render: (val) => val.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) },
  ];

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Manage Users</h2>
        <button onClick={() => setShowAddModal(true)} style={{ padding: '10px 20px', background: '#1a73e8', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Add User</button>
      </div>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
        <input placeholder="Search by name, email, address..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px', flex: 1 }} />
        <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }} style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}>
          <option value="">All Roles</option>
          <option value="normal_user">Normal User</option>
          <option value="system_admin">System Admin</option>
          <option value="store_owner">Store Owner</option>
        </select>
      </div>
      {loading ? <p>Loading...</p> : <SortableTable columns={columns} data={users} onRowClick={(row) => navigate(`/admin/users/${row.id}`)} />}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '15px' }}>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} style={{ padding: '5px 15px' }}>Prev</button>
        <span>Page {page} of {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} style={{ padding: '5px 15px' }}>Next</button>
      </div>

      {showAddModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', padding: '30px', borderRadius: '8px', width: '450px', maxHeight: '90vh', overflow: 'auto' }}>
            <h3>Add New User</h3>
            {formErrors.general && <div style={{ color: 'red', marginBottom: '10px' }}>{formErrors.general}</div>}
            <form onSubmit={handleAddUser}>
              {['name', 'email', 'password', 'address'].map((field) => (
                <div key={field} style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', textTransform: 'capitalize' }}>{field}</label>
                  <input
                    type={field === 'email' ? 'email' : field === 'password' ? 'password' : 'text'}
                    value={newUser[field]}
                    onChange={(e) => setNewUser({ ...newUser, [field]: e.target.value })}
                    required
                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }}
                  />
                  {formErrors[field] && <div style={{ color: 'red', fontSize: '12px' }}>{formErrors[field]}</div>}
                </div>
              ))}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Role</label>
                <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }}>
                  <option value="normal_user">Normal User</option>
                  <option value="system_admin">System Admin</option>
                  <option value="store_owner">Store Owner</option>
                </select>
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

export default AdminUsers;
