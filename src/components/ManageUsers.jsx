import { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Users,
  UserCheck,
  UserX,
  UserPlus,
  Pencil,
  Trash2,
  Eye,
  Download,
  X,
  ShieldCheck,
} from 'lucide-react';
import { cmsAdminFetch } from './admin/cmsApi';
import './ManageUsers.css';

function csvCell(value) {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function formatUserCode(id) {
  const s = String(id || '');
  return `IQ-${s.slice(-6).toUpperCase()}`;
}

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewUser, setViewUser] = useState(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'investor',
  });

  const formatDate = (iso) =>
    iso
      ? new Date(iso).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—';

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const data = await cmsAdminFetch('/admin/users');
      setUsers(
        (data.users || []).map((u) => ({
          id: u.id,
          code: formatUserCode(u.id),
          name: u.name,
          email: u.email,
          phone: u.phone || '',
          role: u.role || 'investor',
          joined: formatDate(u.createdAt),
          status: u.status || 'Active',
        }))
      );
    } catch (err) {
      setApiError(err.message || 'Unable to load users from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (!showModal && !viewUser) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setShowModal(false);
        setViewUser(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showModal, viewUser]);

  const activeUsers = users.filter((u) => u.status === 'Active').length;
  const inactiveUsers = users.filter((u) => u.status === 'Inactive').length;

  const filteredUsers = users.filter((user) => {
    const search = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !search ||
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search) ||
      user.code.toLowerCase().includes(search) ||
      String(user.id).toLowerCase().includes(search);
    const matchesFilter = filter === 'All' || user.status === filter;
    return matchesSearch && matchesFilter;
  });

  const openAddModal = () => {
    setSelectedUser(null);
    setFormError('');
    setForm({ name: '', email: '', phone: '', password: '', role: 'investor' });
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormError('');
    setForm({
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      password: '',
      role: user.role || 'investor',
    });
    setShowModal(true);
  };

  const saveUser = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    if (!name || !email) {
      setFormError('Full name and email address are required.');
      return;
    }

    setFormError('');
    setApiError('');
    setSaving(true);
    try {
      if (selectedUser) {
        await cmsAdminFetch(`/admin/users/${selectedUser.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            name,
            email,
            phone: form.phone.trim(),
            role: form.role,
          }),
        });
      } else {
        if (form.password.length < 8) {
          setFormError('Password is required and must be at least 8 characters.');
          setSaving(false);
          return;
        }
        await cmsAdminFetch('/admin/users', {
          method: 'POST',
          body: JSON.stringify({
            name,
            email,
            phone: form.phone.trim(),
            password: form.password,
            role: form.role,
            status: 'Active',
          }),
        });
      }
      setShowModal(false);
      await loadUsers();
    } catch (err) {
      setFormError(err.message || 'Unable to save user.');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (id) => {
    const target = users.find((u) => u.id === id);
    if (!target) return;
    const nextStatus = target.status === 'Active' ? 'Inactive' : 'Active';
    setApiError('');
    try {
      await cmsAdminFetch(`/admin/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadUsers();
    } catch (err) {
      setApiError(err.message || 'Unable to update user status.');
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this user and their records?')) {
      return;
    }
    setApiError('');
    try {
      await cmsAdminFetch(`/admin/users/${id}`, { method: 'DELETE' });
      await loadUsers();
    } catch (err) {
      setApiError(err.message || 'Unable to delete user.');
    }
  };

  const exportUsers = () => {
    const headers = ['User Code', 'Name', 'Email', 'Phone', 'Role', 'Joined Date', 'Status'];
    const rows = filteredUsers.map((user) => [
      user.code,
      user.name,
      user.email,
      user.phone || '',
      user.role,
      user.joined,
      user.status,
    ]);
    const csv = [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'INVESQORA_Users.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="manage-users">
      <div className="users-header">
        <div>
          <span className="cms-eyebrow">Operations / Users</span>
          <h2>User Management</h2>
          <p>Monitor, manage, and organize registered INVESQORA accounts.</p>
        </div>

        <button type="button" className="cms-btn" onClick={openAddModal}>
          <UserPlus size={16} /> Add New User
        </button>
      </div>

      {apiError ? (
        <div className="cms-notice error" role="alert">
          {apiError}
        </div>
      ) : null}

      <div className="user-stats-grid">
        <div className="user-stat-card">
          <div className="user-stat-top">
            <span>Total Users</span>
            <Users size={18} />
          </div>
          <h2>{loading ? '—' : users.length}</h2>
          <small>Registered platform members</small>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-top">
            <span>Active Users</span>
            <UserCheck size={18} />
          </div>
          <h2>{loading ? '—' : activeUsers}</h2>
          <small>Currently active accounts</small>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-top">
            <span>Inactive Users</span>
            <UserX size={18} />
          </div>
          <h2>{loading ? '—' : inactiveUsers}</h2>
          <small>Deactivated accounts</small>
        </div>
      </div>

      <div className="cms-card">
        <div className="cms-card-head">
          <div>
            <h2>Registered Members</h2>
            <p>Manage roles, statuses, and account records stored in MongoDB.</p>
          </div>

          <button type="button" className="cms-btn cms-btn-secondary" onClick={exportUsers} disabled={filteredUsers.length === 0}>
            <Download size={15} /> Export CSV
          </button>
        </div>

        <div className="cms-toolbar">
          <div className="cms-search-box">
            <Search size={16} />
            <input
              className="cms-input"
              placeholder="Search by name, email, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="user-filters">
            {['All', 'Active', 'Inactive'].map((item) => (
              <button
                type="button"
                key={item}
                className={filter === item ? 'filter-active' : ''}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="cms-empty">Loading registered users from MongoDB...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="cms-empty">
            <span className="cms-empty-icon"><Users size={22} /></span>
            <h4>No matching users found</h4>
            <p>Adjust your search or status filter, or create a new account.</p>
          </div>
        ) : (
          <div className="cms-table-wrap">
            <table className="cms-table users-table">
              <thead>
                <tr>
                  <th>User Details</th>
                  <th>User ID</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-profile">
                        <div className="user-avatar">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>{user.name}</strong>
                          <small>{user.email}</small>
                        </div>
                      </div>
                    </td>
                    <td><span className="user-id-chip">{user.code}</span></td>
                    <td>
                      <span className={`cms-badge ${user.role === 'admin' ? 'admin' : 'investor'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="user-joined-cell">{user.joined}</td>
                    <td>
                      <span className={`cms-badge ${user.status === 'Active' ? 'active' : 'inactive'}`}>
                        {user.status}
                      </span>
                    </td>
                    <td>
                      <div className="cms-row-actions">
                        <button type="button" className="cms-btn cms-btn-secondary cms-btn-sm" title="View details" onClick={() => setViewUser(user)}>
                          <Eye size={14} />
                        </button>
                        <button type="button" className="cms-btn cms-btn-secondary cms-btn-sm" title="Edit user" onClick={() => openEditModal(user)}>
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="cms-btn cms-btn-secondary cms-btn-sm"
                          title={user.status === 'Active' ? 'Deactivate' : 'Activate'}
                          onClick={() => toggleStatus(user.id)}
                        >
                          <ShieldCheck size={14} />
                        </button>
                        <button
                          type="button"
                          className="cms-btn cms-btn-danger cms-btn-sm"
                          title="Delete user"
                          onClick={() => deleteUser(user.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="cms-table-footer">
          Showing {filteredUsers.length} of {users.length} users
        </div>
      </div>

      {showModal ? (
        <div className="cms-modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <form className="cms-modal cms-modal-sm" onSubmit={saveUser}>
            <div className="cms-modal-head">
              <h3>{selectedUser ? 'Edit User' : 'Add New User'}</h3>
              <button type="button" className="cms-btn cms-btn-secondary cms-btn-sm" onClick={() => setShowModal(false)} aria-label="Close modal">
                <X size={16} />
              </button>
            </div>

            {formError ? (
              <div className="cms-notice error" role="alert">{formError}</div>
            ) : null}

            <div className="cms-field">
              <label>Full Name</label>
              <input
                className="cms-input"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter full name"
              />
            </div>

            <div className="cms-field">
              <label>Email Address</label>
              <input
                className="cms-input"
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Enter email address"
              />
            </div>

            <div className="cms-field">
              <label>Phone (Optional)</label>
              <input
                className="cms-input"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 ..."
              />
            </div>

            {!selectedUser ? (
              <div className="cms-field">
                <label>Password (min 8 characters)</label>
                <input
                  className="cms-input"
                  required
                  type="password"
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter strong password"
                />
              </div>
            ) : null}

            <div className="cms-field">
              <label>Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="cms-select"
              >
                <option value="investor">Investor</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="cms-modal-actions">
              <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="cms-btn" disabled={saving}>
                {saving ? 'Saving...' : selectedUser ? 'Save Changes' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {viewUser ? (
        <div className="cms-modal-overlay" onClick={(e) => e.target === e.currentTarget && setViewUser(null)}>
          <div className="cms-modal cms-modal-sm">
            <div className="cms-modal-head">
              <h3>User Profile</h3>
              <button type="button" className="cms-btn cms-btn-secondary cms-btn-sm" onClick={() => setViewUser(null)} aria-label="Close modal">
                <X size={16} />
              </button>
            </div>

            <div className="profile-detail-avatar">
              {viewUser.name.charAt(0).toUpperCase()}
            </div>
            <h3 className="profile-detail-name">{viewUser.name}</h3>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <span className={`cms-badge ${viewUser.role === 'admin' ? 'admin' : 'investor'}`}>
                {viewUser.role}
              </span>
            </div>

            <div className="profile-details">
              <p><strong>User ID:</strong> {viewUser.code}</p>
              <p><strong>Email:</strong> {viewUser.email}</p>
              <p><strong>Phone:</strong> {viewUser.phone || '—'}</p>
              <p><strong>Joined:</strong> {viewUser.joined}</p>
              <p><strong>Status:</strong> {viewUser.status}</p>
            </div>

            <div className="cms-modal-actions">
              <button type="button" className="cms-btn cms-btn-navy" onClick={() => setViewUser(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default ManageUsers;
