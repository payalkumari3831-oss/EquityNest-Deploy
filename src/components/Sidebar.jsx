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
  GraduationCap
} from 'lucide-react';

function Sidebar({ activePage, setActivePage }) {

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Admin Dashboard', icon: ShieldCheck },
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
        Equity<span>Nest</span>
      </h2>

      <nav className="sidebar-nav">

        <p className="nav-heading">MENU</p>

        {menuItems.map((item) => {

          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </button>

          );

        })}

        <p className="nav-heading">PREFERENCES</p>

        <button
          className={`nav-item ${
            activePage === 'Settings' ? 'active' : ''
          }`}
          onClick={() => setActivePage('Settings')}
        >
          <Settings size={20} />
          <span>Settings</span>
        </button>

        <button
          className={`nav-item ${
            activePage === 'Help & Support' ? 'active' : ''
          }`}
          onClick={() => setActivePage('Help & Support')}
        >
          <CircleHelp size={20} />
          <span>Help & Support</span>
        </button>

      </nav>

      <div className="sidebar-footer">
        <p>© 2026 EquityNest</p>
        <small>Invest Smart. Grow Wealth.</small>
      </div>

    </aside>
  );
}

export default Sidebar;