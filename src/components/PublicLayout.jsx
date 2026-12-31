import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getWebApiBaseUrl } from '../utils/analytics';
import './PublicLayout.css';

const DEFAULT_NAV = [
  { label: 'Home', url: '/' },
  { label: 'About', url: '/about' },
  { label: 'Services', url: '/services' },
  { label: 'Blog', url: '/blog' },
  { label: 'Careers', url: '/careers' },
  { label: 'Partners', url: '/partners' },
  { label: 'Testimonials', url: '/testimonials' },
  { label: 'FAQs', url: '/faqs' },
  { label: 'Contact', url: '/contact' },
];

const DEFAULT_FOOTER = [
  { label: 'About Us', url: '/about' },
  { label: 'Services', url: '/services' },
  { label: 'Blog', url: '/blog' },
  { label: 'Careers', url: '/careers' },
  { label: 'FAQs', url: '/faqs' },
  { label: 'Privacy & Terms', url: '/legal' },
];

export default function PublicLayout({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const base = getWebApiBaseUrl();
    if (!base) return;
    let active = true;
    fetch(`${base}/cms/settings`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d?.settings) setSettings(d.settings);
      })
      .catch(() => {
        // Keep safe defaults when backend is waking up
      });
    return () => {
      active = false;
    };
  }, []);

  const navLinks = settings?.navLinks?.length ? settings.navLinks : DEFAULT_NAV;
  const footerLinks = settings?.footerLinks?.length ? settings.footerLinks : DEFAULT_FOOTER;
  const tagline = settings?.tagline || 'Invest Beyond the Ordinary.';
  const banner = settings?.announcementBanner;

  return (
    <div className="pub-shell">
      {banner?.enabled && banner?.text ? (
        <div className="pub-announcement">
          <span>{banner.text}</span>
          {banner.linkUrl ? (
            <Link to={banner.linkUrl} className="pub-announcement-link">
              Learn more
            </Link>
          ) : null}
        </div>
      ) : null}

      <header className="pub-header">
        <div className="pub-header-inner">
          <Link to="/" className="pub-logo" onClick={() => setMenuOpen(false)}>
            INVES<span>QORA</span>
          </Link>

          <nav className={`pub-nav ${menuOpen ? 'open' : ''}`} aria-label="Primary navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.url}
                to={item.url}
                end={item.url === '/'}
                className={({ isActive }) => `pub-nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}

            <div className="pub-mobile-actions">
              {isAdmin ? (
                <Link to="/admin" className="pub-btn-ghost" onClick={() => setMenuOpen(false)}>
                  Admin CMS
                </Link>
              ) : null}
              <Link
                to={isAuthenticated ? '/app' : '/login'}
                className="pub-btn-primary"
                onClick={() => setMenuOpen(false)}
              >
                {isAuthenticated ? 'Dashboard' : 'Login'}
              </Link>
            </div>
          </nav>

          <div className="pub-actions">
            {isAdmin ? (
              <Link to="/admin" className="pub-btn-ghost">
                Admin CMS
              </Link>
            ) : null}
            <Link to={isAuthenticated ? '/app' : '/login'} className="pub-btn-primary">
              {isAuthenticated ? 'Dashboard' : 'Login'}
            </Link>
          </div>

          <button
            type="button"
            className="pub-burger"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <main className="pub-main">{children}</main>

      <footer className="pub-footer">
        <div className="pub-footer-inner">
          <div>
            <div className="pub-footer-logo">
              INVES<span>QORA</span>
            </div>
            <p className="pub-footer-tagline">{tagline}</p>
            {settings?.supportEmail ? (
              <p className="pub-footer-meta">{settings.supportEmail}</p>
            ) : null}
          </div>

          <div className="pub-footer-links">
            {footerLinks.map((item) => (
              <Link key={item.url} to={item.url}>
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="pub-footer-bottom">
          © 2026 INVESQORA. All Rights Reserved. Educational &amp; portfolio-tracking platform.
        </div>
      </footer>
    </div>
  );
}
