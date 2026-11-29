import { useState } from 'react';

import {
  Search,
  Users,
  UserCheck,
  UserX
} from 'lucide-react';

function ManageUsers() {

  const [users, setUsers] = useState([
    {
      id: 1,
      name: 'Arun Kumar',
      email: 'arun@gmail.com',
      joined: '12 Jan 2026',
      status: 'Active'
    },
    {
      id: 2,
      name: 'Priya Sharma',
      email: 'priya@gmail.com',
      joined: '18 Feb 2026',
      status: 'Active'
    },
    {
      id: 3,
      name: 'Rahul Verma',
      email: 'rahul@gmail.com',
      joined: '05 Mar 2026',
      status: 'Inactive'
    },
    {
      id: 4,
      name: 'Sneha Patel',
      email: 'sneha@gmail.com',
      joined: '21 Apr 2026',
      status: 'Active'
    },
    {
      id: 5,
      name: 'Vikram Singh',
      email: 'vikram@gmail.com',
      joined: '10 May 2026',
      status: 'Inactive'
    },
    {
      id: 6,
      name: 'Ananya Rao',
      email: 'ananya@gmail.com',
      joined: '15 Jun 2026',
      status: 'Active'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  // Activate / Deactivate Users

  const toggleStatus = (id) => {

    setUsers(prevUsers =>
      prevUsers.map(user =>
        user.id === id
          ? {
              ...user,
              status: user.status === 'Active'
                ? 'Inactive'
                : 'Active'
            }
          : user
      )
    );

  };

  // Statistics

  const activeUsers = users.filter(
    user => user.status === 'Active'
  ).length;

  const inactiveUsers = users.filter(
    user => user.status === 'Inactive'
  ).length;

  // Search Users

  const filteredUsers = users.filter(user => {

    const search = searchTerm.toLowerCase();

    return (
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search) ||
      `EN${String(user.id).padStart(3, '0')}`
        .toLowerCase().includes(search)
    );

  });

  return (

    <div className="manage-users">

      {/* Page Header */}

      <div className="users-header">

        <div>
          <h2>Manage Users</h2>
          <p>View and manage all registered EquityNest users.</p>
        </div>

        <span className="admin-badge">
          User Management
        </span>

      </div>

      {/* Statistics */}

      <div className="user-stats-grid">

        <div className="user-stat-card">

          <div className="user-stat-icon">
            <Users size={22} />
          </div>

          <p>Total Users</p>
          <h2>{users.length}</h2>

        </div>

        <div className="user-stat-card">

          <div className="user-stat-icon">
            <UserCheck size={22} />
          </div>

          <p>Active Users</p>
          <h2>{activeUsers}</h2>

        </div>

        <div className="user-stat-card">

          <div className="user-stat-icon">
            <UserX size={22} />
          </div>

          <p>Inactive Users</p>
          <h2>{inactiveUsers}</h2>

        </div>

      </div>

      {/* User Table */}

      <div className="users-table-card">

        <div className="users-table-heading">

          <div>
            <h3>Registered Users</h3>
            <p>Manage your platform members.</p>
          </div>

          <div className="user-search">

            <Search size={18} />

            <input
              type="text"
              placeholder="Search name, email or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

          </div>

        </div>

        {/* Users Table */}

        <div className="users-table-wrapper">

          <table className="users-table">

            <thead>

              <tr>
                <th>User</th>
                <th>User ID</th>
                <th>Joined Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>

            </thead>

            <tbody>

              {filteredUsers.map(user => (

                <tr key={user.id}>

                  <td>

                    <div className="user-profile">

                      <div className="user-avatar">
                        {user.name.charAt(0)}
                      </div>

                      <div>
                        <strong>{user.name}</strong>
                        <small>{user.email}</small>
                      </div>

                    </div>

                  </td>

                  <td>
                    EN{String(user.id).padStart(3, '0')}
                  </td>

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

                    <button
                      type="button"
                      className="user-action-btn"
                      onClick={() => toggleStatus(user.id)}
                    >

                      {user.status === 'Active'
                        ? 'Deactivate'
                        : 'Activate'}

                    </button>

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

        {/* Footer */}

        <div className="users-table-footer">

          Showing {filteredUsers.length} of {users.length} users

        </div>

      </div>

    </div>

  );

}

export default ManageUsers;