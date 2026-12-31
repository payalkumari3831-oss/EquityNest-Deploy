import {
  LayoutDashboard,
  TrendingUp,
  BriefcaseBusiness,
  Eye,
  ArrowLeftRight,
  Settings,
  CircleHelp,
  ShieldCheck,
  Bot,
  Calculator,
  GraduationCap,
  Globe,
  LogOut,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function Sidebar({
  activePage,
  setActivePage,
  onGoPublic,
  onLogout,
  isOpen = false,
  onClose
}) {
  const { isAdmin } = useAuth();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    ...(isAdmin ? [{ name: 'Admin Dashboard', icon: ShieldCheck }] : []),
    { name: 'Markets', icon: TrendingUp },
    { name: 'My Portfolio', icon: BriefcaseBusiness },
    { name: 'Watchlist', icon: Eye },
    { name: 'Transactions', icon: ArrowLeftRight },
    { name: 'AI Assistant', icon: Bot },
    { name: 'SIP Calculator', icon: Calculator },
    { name: 'Investment Learning', icon: GraduationCap }
  ];

  const handleNav = (page) => {
    setActivePage(page);
    onClose?.();
  };

  return (
    <>
      {isOpen ? (
        <div
          className="sidebar-backdrop"
          aria-hidden="true"
          onClick={onClose}
        />
      ) : null}

      <aside
        className={`sidebar ${isOpen ? 'open' : ''}`}
        aria-label="Primary application navigation"
      >
        <div className="sidebar-header">
          <h2 className="logo">
            INVES<span>QORA</span>
          </h2>
          {onClose ? (
            <button
              type="button"
              className="sidebar-close-btn"
              aria-label="Close navigation menu"
              onClick={onClose}
            >
              <X size={20} />
            </button>
          ) : null}
        </div>

        <nav className="sidebar-nav">
          <p className="nav-heading">MENU</p>

          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                type="button"
                key={item.name}
                className={`nav-item ${activePage === item.name ? 'active' : ''}`}
                onClick={() => handleNav(item.name)}
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </button>
            );
          })}

          <p className="nav-heading">PREFERENCES</p>

          <button
            type="button"
            className={`nav-item ${activePage === 'Settings' ? 'active' : ''}`}
            onClick={() => handleNav('Settings')}
          >
            <Settings size={20} />
            <span>Settings</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activePage === 'Help & Support' ? 'active' : ''}`}
            onClick={() => handleNav('Help & Support')}
          >
            <CircleHelp size={20} />
            <span>Help &amp; Support</span>
          </button>

          {onGoPublic ? (
            <button
              type="button"
              className="nav-item"
              onClick={() => {
                onClose?.();
                onGoPublic();
              }}
            >
              <Globe size={20} />
              <span>Public Website</span>
            </button>
          ) : null}

          {onLogout ? (
            <button
              type="button"
              className="nav-item"
              onClick={() => {
                onClose?.();
                onLogout();
              }}
            >
              <LogOut size={20} />
              <span>Sign Out</span>
            </button>
          ) : null}
        </nav>

        <div className="sidebar-footer">
          <p>© 2026 INVESQORA</p>
          <small>Invest Beyond the Ordinary.</small>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
