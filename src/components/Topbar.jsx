import { Bell, Menu, Search, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'IQ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getRoleLabel(user, isAuthenticated) {
  if (!isAuthenticated || !user) return 'Preview';
  return user.role === 'admin' ? 'Admin' : 'Investor';
}

function Topbar({ activePage, onToggleMenu, menuOpen = false }) {
  const { user, isAuthenticated } = useAuth();
  const displayName = isAuthenticated && user?.name ? user.name : 'Guest User';
  const roleLabel = getRoleLabel(user, isAuthenticated);
  const initials = isAuthenticated && user?.name ? getInitials(user.name) : 'IQ';
  const isAdminRole = isAuthenticated && user?.role === 'admin';

  return (
    <header className="topbar">
      <div className="topbar-left">
        {onToggleMenu ? (
          <button
            type="button"
            className="topbar-burger"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={onToggleMenu}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        ) : null}

        <div className="topbar-title">
          <h2>{activePage || 'Dashboard'}</h2>
        </div>
      </div>

      <div className="topbar-actions">
        <div className="topbar-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="text"
            placeholder="Search stocks, companies..."
            aria-label="Search stocks or companies"
          />
        </div>

        <button type="button" className="notification-btn" aria-label="Notifications">
          <Bell size={18} />
          <span className="notification-dot" aria-hidden="true" />
        </button>

        <div className="topbar-profile" title={`${displayName} (${roleLabel})`}>
          <div className="profile-avatar" aria-hidden="true">
            {initials}
          </div>

          <div className="profile-info">
            <h4>{displayName}</h4>
            <p className={isAdminRole ? 'role-admin' : ''}>{roleLabel}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
