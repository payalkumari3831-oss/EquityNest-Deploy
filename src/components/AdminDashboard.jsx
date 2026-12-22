import {
  Users,
  TrendingUp,
  IndianRupee,
  Activity,
  UserCog,
  PackagePlus,
  ReceiptText
} from 'lucide-react';

import AdminAnalyticsPanel from './AdminAnalyticsPanel';
import './AdminDashboard.css';

function AdminDashboard({ onNavigate }) {

  const stats = [
    {
      title: 'Total Users',
      value: '2,450',
      change: '+12.5%',
      icon: Users
    },
    {
      title: 'Total Stocks',
      value: '156',
      change: '+8.2%',
      icon: TrendingUp
    },
    {
      title: 'Transactions',
      value: '8,920',
      change: '+15.8%',
      icon: Activity
    },
    {
      title: 'Platform Revenue',
      value: '₹4.8L',
      change: '+10.3%',
      icon: IndianRupee
    }
  ];

  const growthData = [
    { month: 'Jan', users: 1200 },
    { month: 'Feb', users: 1450 },
    { month: 'Mar', users: 1600 },
    { month: 'Apr', users: 1750 },
    { month: 'May', users: 1950 },
    { month: 'Jun', users: 2200 },
    { month: 'Jul', users: 2450 }
  ];

  const quickActions = [
    {
      title: 'Manage Users',
      description: 'View and manage registered users',
      icon: UserCog,
      page: 'Manage Users'
    },
    {
      title: 'Manage Stocks',
      description: 'Add, update and remove stocks',
      icon: PackagePlus,
      page: 'Manage Stocks'
    },
    {
      title: 'Manage Transactions',
      description: 'Monitor platform transactions',
      icon: ReceiptText,
      page: 'Manage Transactions'
    }
  ];

  return (
    <div className="admin-dashboard">

      {/* Page Heading */}
      <div className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Monitor live analytics, acquisition, errors, feedback, and manage EquityNest.</p>
        </div>
      </div>

      {/* Live Backend Analytics, Daily Acquisition, Monitoring & Feedback */}
      <AdminAnalyticsPanel />

      {/* Clearly labelled legacy static snapshot (preserved without redesigning) */}
      <div className="analytics-legacy-banner">
        <strong>Illustrative Web Snapshot (Static Preview Data)</strong> — The cards below are the
        existing sample layout values and are separate from the live MongoDB analytics reports above.
      </div>

      {/* Statistics Cards */}
      <div className="admin-stats-grid">

        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div className="admin-stat-card" key={index}>

              <div className="admin-stat-top">

                <div className="admin-stat-icon">
                  <Icon size={22} />
                </div>

                <span className="admin-stat-change">
                  {stat.change}
                </span>

              </div>

              <h3>{stat.value}</h3>
              <p>{stat.title}</p>

            </div>
          );
        })}

      </div>

      {/* User Growth Chart */}
      <div className="admin-section-card">

        <div className="admin-section-heading">
          <div>
            <h2>User Growth</h2>
            <p>Monthly platform user growth</p>
          </div>
        </div>

        <div className="user-growth-chart">

          {growthData.map((item, index) => (

            <div className="growth-bar-item" key={index}>

              <span className="growth-value">
                {item.users.toLocaleString('en-IN')}
              </span>

              <div className="growth-bar-container">

                <div
                  className="growth-bar"
                  style={{
                    height: `${(item.users / 2500) * 100}%`
                  }}
                />

              </div>

              <span className="growth-month">
                {item.month}
              </span>

            </div>

          ))}

        </div>

      </div>

      {/* Platform Overview */}
      <div className="admin-section-card">

        <h2>Platform Overview</h2>

        <div className="platform-overview-grid">

          <div className="overview-item">
            <span>Active Users</span>
            <h3>2,180</h3>
          </div>

          <div className="overview-item">
            <span>Inactive Users</span>
            <h3>270</h3>
          </div>

          <div className="overview-item">
            <span>Buy Orders</span>
            <h3>5,620</h3>
          </div>

          <div className="overview-item">
            <span>Sell Orders</span>
            <h3>3,300</h3>
          </div>

        </div>

      </div>

      {/* Recent Activities */}
      <div className="admin-section-card">

        <h2>Recent Activities</h2>

        <div className="admin-activity-list">

          <div className="admin-activity-item">
            <div className="activity-dot" />
            <div>
              <h4>New user registered</h4>
              <p>A new user joined EquityNest.</p>
            </div>
            <span>2 min ago</span>
          </div>

          <div className="admin-activity-item">
            <div className="activity-dot" />
            <div>
              <h4>Stock transaction completed</h4>
              <p>A stock purchase was successfully completed.</p>
            </div>
            <span>15 min ago</span>
          </div>

          <div className="admin-activity-item">
            <div className="activity-dot" />
            <div>
              <h4>New stock added</h4>
              <p>A new stock was added to the platform.</p>
            </div>
            <span>1 hour ago</span>
          </div>

        </div>

      </div>

      {/* Quick Actions */}
      <div className="admin-section-card">

        <h2>Quick Actions</h2>

        <div className="quick-actions-grid">

          {quickActions.map((action, index) => {

            const Icon = action.icon;

            return (

              <div className="quick-action-card" key={index}>

                <div className="quick-action-icon">
                  <Icon size={25} />
                </div>

                <h3>{action.title}</h3>

                <p>{action.description}</p>

                <button onClick={() => onNavigate(action.page)}>
                  Open →
                </button>

              </div>

            );

          })}

        </div>

      </div>

    </div>
  );
}

export default AdminDashboard;