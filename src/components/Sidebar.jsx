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
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function Sidebar({ activePage, setActivePage, onGoPublic, onLogout }) {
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

  return (
    <aside className="sidebar">
      <h2 className="logo">
        INVES<span>QORA</span>
      </h2>

      <nav className="sidebar-nav">
        <p className="nav-heading">MENU</p>

        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? 'active' : ''}`}
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </button>
          );
        })}

        <p className="nav-heading">PREFERENCES</p>

        <button
          className={`nav-item ${activePage === 'Settings' ? 'active' : ''}`}
          onClick={() => setActivePage('Settings')}
        >
          <Settings size={20} />
          <span>Settings</span>
        </button>

        <button
          className={`nav-item ${activePage === 'Help & Support' ? 'active' : ''}`}
          onClick={() => setActivePage('Help & Support')}
        >
          <CircleHelp size={20} />
          <span>Help & Support</span>
        </button>

        {onGoPublic ? (
          <button className="nav-item" onClick={onGoPublic}>
            <Globe size={20} />
            <span>Public Website</span>
          </button>
        ) : null}

        {onLogout ? (
          <button className="nav-item" onClick={onLogout}>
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
  );
}

export default Sidebar;
