import './ManageUsers.css';
import { useCallback, useEffect, useState } from 'react';
import { cmsAdminFetch } from './admin/cmsApi';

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
  ShieldCheck
} from 'lucide-react';

import './ManageUsers.css';

function ManageUsers() {

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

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
    role: 'investor'
  });

  const activeUsers = users.filter(u => u.status === 'Active').length;
  const inactiveUsers = users.filter(u => u.status === 'Inactive').length;

  const filteredUsers = users.filter(user => {

    const search = searchTerm.toLowerCase();

    const matchesSearch =
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search) ||
      `EN${String(user.id).padStart(3, '0')}`.toLowerCase().includes(search);

    const matchesFilter =
      filter === 'All' || user.status === filter;

    return matchesSearch && matchesFilter;
  });

  const openAddModal = () => {
    setSelectedUser(null);
    setForm({ name: '', email: '', phone: '', password: '', role: 'investor' });
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setForm({ name: user.name, email: user.email, phone: user.phone || '', password: '', role: user.role || 'investor' });
    setShowModal(true);
  };

  const saveUser = async (e) => {
    e.preventDefault();

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    if (!name || !email) return;

    setApiError('');
    try {
      if (selectedUser) {
        await cmsAdminFetch(`/admin/users/${selectedUser.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            name,
            email,
            phone: form.phone.trim(),
            role: form.role
          })
        });
      } else {
        if (form.password.length < 8) {
          setApiError('Password is required and must be at least 8 characters.');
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
            status: 'Active'
          })
        });
      }
      setShowModal(false);
      await loadUsers();
    } catch (err) {
      setApiError(err.message || 'Unable to save user.');
    }
  };

  const toggleStatus = async (id) => {
    const target = users.find(u => u.id === id);
    if (!target) return;
    const nextStatus = target.status === 'Active' ? 'Inactive' : 'Active';
    setApiError('');
    try {
      await cmsAdminFetch(`/admin/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus })
      });
      await loadUsers();
    } catch (err) {
      setApiError(err.message || 'Unable to update user status.');
    }
  };

  const deleteUser = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete this user and their records?'
    );
    if (!confirmed) return;

    setApiError('');
    try {
      await cmsAdminFetch(`/admin/users/${id}`, { method: 'DELETE' });
      await loadUsers();
    } catch (err) {
      setApiError(err.message || 'Unable to delete user.');
    }
  };

  const exportUsers = () => {
    const headers = ['User ID', 'Name', 'Email', 'Joined Date', 'Status'];

    const rows = filteredUsers.map(user => [
      `EN${String(user.id).padStart(3, '0')}`,
      user.name,
      user.email,
      user.joined,
      user.status
    ]);

    const csv = [headers, ...rows]
      .map(row => row.map(value =>
        `"${String(value).replace(/"/g, '""')}"`
      ).join(','))
      .join('\n');

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;'
    });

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
          <span className="users-eyebrow">ADMINISTRATION / USERS</span>
          <h2>User Management</h2>
          <p>Monitor, manage and organize your INVESQORA members.</p>
        </div>

        <button className="add-user-btn" onClick={openAddModal}>
          <UserPlus size={18} />
          Add New User
        </button>
      </div>

      {apiError ? (
        <div className="cms-notice error" role="alert" style={{ marginBottom: 14 }}>
          {apiError}
        </div>
      ) : null}
      {loading ? (
        <div className="cms-empty">Loading registered users from MongoDB...</div>
      ) : null}

      <div className="user-stats-grid">

        <div className="user-stat-card">
          <div className="user-stat-top">
            <span>Total Users</span>
            <Users />
          </div>
          <h2>{users.length}</h2>
          <small>Registered platform members</small>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-top">
            <span>Active Users</span>
            <UserCheck />
          </div>
          <h2>{activeUsers}</h2>
          <small>Currently active accounts</small>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-top">
            <span>Inactive Users</span>
            <UserX />
          </div>
          <h2>{inactiveUsers}</h2>
          <small>Deactivated accounts</small>
        </div>

      </div>

      <div className="users-table-card">

        <div className="users-table-heading">
          <div>
            <h3>Registered Members</h3>
            <p>Manage and monitor platform accounts.</p>
          </div>

          <button className="export-users-btn" onClick={exportUsers}>
            <Download size={17} />
            Export CSV
          </button>
        </div>

        <div className="users-toolbar">

          <div className="user-search">
            <Search size={18} />
            <input
              placeholder="Search by name, email or ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="user-filters">
            {['All', 'Active', 'Inactive'].map(item => (
              <button
                key={item}
                className={filter === item ? 'filter-active' : ''}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>

        </div>

        <div className="users-table-wrapper">

          <table className="users-table">
            <thead>
              <tr>
                <th>USER DETAILS</th>
                <th>USER ID</th>
                <th>JOINED DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {filteredUsers.map(user => (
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

                  <td>EN{String(user.id).padStart(3, '0')}</td>

                  <td>{user.joined}</td>

                  <td>
                    <span className={`user-status ${
                      user.status === 'Active'
                        ? 'status-active'
                        : 'status-inactive'
                    }`}>
                      {user.status}
                    </span>
                  </td>

                  <td>
                    <div className="user-actions">

                      <button title="View details" onClick={() => setViewUser(user)}>
                        <Eye size={17} />
                      </button>

                      <button title="Edit user" onClick={() => openEditModal(user)}>
                        <Pencil size={17} />
                      </button>

                      <button
                        title={user.status === 'Active' ? 'Deactivate' : 'Activate'}
                        onClick={() => toggleStatus(user.id)}
                      >
                        <ShieldCheck size={17} />
                      </button>

                      <button
                        title="Delete user"
                        className="delete-action"
                        onClick={() => deleteUser(user.id)}
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5" className="no-users">
                    No users found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>

        </div>

        <div className="users-table-footer">
          Showing {filteredUsers.length} of {users.length} users
        </div>

      </div>

      {showModal && (
        <div className="user-modal-overlay">
          <form className="user-modal" onSubmit={saveUser}>

            <div className="modal-heading">
              <div>
                <h3>{selectedUser ? 'Edit User' : 'Add New User'}</h3>
                <p>Enter the account information below.</p>
              </div>

              <button type="button" onClick={() => setShowModal(false)}>
                <X />
              </button>
            </div>

            <label>Full Name</label>
            <input
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="Enter full name"
            />

            <label>Email Address</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="Enter email address"
            />

            {!selectedUser && (
              <>
                <label>Password (min 8 characters)</label>
                <input
                  required
                  type="password"
                  minLength={8}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter strong password"
                />
              </>
            )}

            <label>Role</label>
            <select
              value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}
              className="cms-select"
              style={{ marginBottom: 14 }}
            >
              <option value="investor">Investor</option>
              <option value="admin">Admin</option>
            </select>

            <div className="modal-actions">
              <button type="button" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit">
                {selectedUser ? 'Save Changes' : 'Create User'}
              </button>
            </div>

          </form>
        </div>
      )}

      {viewUser && (
        <div className="user-modal-overlay">
          <div className="user-modal">

            <div className="modal-heading">
              <div>
                <h3>User Profile</h3>
                <p>Account information</p>
              </div>

              <button onClick={() => setViewUser(null)}>
                <X />
              </button>
            </div>

            <div className="profile-detail-avatar">
              {viewUser.name.charAt(0).toUpperCase()}
            </div>

            <h3 className="profile-detail-name">{viewUser.name}</h3>

            <div className="profile-details">
              <p><strong>User ID:</strong> EN{String(viewUser.id).padStart(3, '0')}</p>
              <p><strong>Email:</strong> {viewUser.email}</p>
              <p><strong>Joined:</strong> {viewUser.joined}</p>
              <p><strong>Status:</strong> {viewUser.status}</p>
            </div>

            <button
              className="profile-close-btn"
              onClick={() => setViewUser(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default ManageUsers;
