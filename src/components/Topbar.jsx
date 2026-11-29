import { Search, Bell, ChevronDown } from 'lucide-react';

function Topbar({ activePage }) {

  return (
    <header className="topbar">

      <div className="topbar-title">
        <h2>{activePage || 'Dashboard'}</h2>
      </div>

      <div className="topbar-actions">

        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search stocks, companies..."
          />
        </div>

        <button className="notification-btn">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="user-profile">
          <div className="profile-avatar">PK</div>

          <div className="profile-info">
            <h4>Payal</h4>
            <p>Investor</p>
          </div>

          <ChevronDown size={16} />
        </div>

      </div>

    </header>
  );
}

export default Topbar;