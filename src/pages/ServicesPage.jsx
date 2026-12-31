import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Calculator,
  GraduationCap,
  PieChart,
  ShieldCheck,
  Smartphone,
  TrendingUp,
} from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import SeoHead from '../components/SeoHead';
import { useCmsResource } from '../hooks/useCmsResource';
import './PublicPages.css';

const ICON_MAP = { Bot, Calculator, GraduationCap, PieChart, ShieldCheck, Smartphone, TrendingUp };

const DEFAULT_SERVICES = [
  {
    icon: 'Bot',
    badge: 'Live',
    title: 'AI Investment Assistant',
    description: 'Gemini-powered educational finance chat with formatted Markdown responses and a quantitative local fallback engine.',
  },
  {
    icon: 'PieChart',
    badge: 'Live',
    title: 'Portfolio & Asset Allocation',
    description: 'Record holdings, review allocation charts, and keep organized buy/sell transaction logs across devices.',
  },
  {
    icon: 'TrendingUp',
    badge: 'Sample Data',
    title: 'Market Overview & Watchlist',
    description: 'Save symbols you want to study and inspect clearly labeled sample market snapshots (NIFTY 50, SENSEX, BANK NIFTY, NIFTY IT).',
  },
  {
    icon: 'Calculator',
    badge: 'Live',
    title: 'SIP Calculator',
    description: 'Model monthly investment amounts, expected return rates, and time horizons with illustrative compounding outputs in INR.',
  },
  {
    icon: 'GraduationCap',
    badge: 'Live',
    title: 'Investment Learning Journey',
    description: '3 progressive tracks (Beginner, Intermediate, Advanced) featuring 21 lessons and 3 self-assessment quizzes.',
  },
  {
    icon: 'Smartphone',
    badge: 'Live',
    title: 'Web & Android Applications',
    description: 'Responsive web platform plus standalone Android preview APK connected to the same production backend API.',
  },
];

export default function ServicesPage() {
  const { data } = useCmsResource('/cms/pages/services', { optional: true });
  const page = data?.page;
  const hero = page?.hero || {};
  const cmsItems = page?.sections?.find((s) => s.type === 'cards' && s.items?.length)?.items;
  const services = cmsItems || DEFAULT_SERVICES;

  return (
    <PublicLayout>
      <SeoHead
        title={page?.seoTitle || 'Services & Products | INVESQORA'}
        description={page?.seoDescription || "Explore INVESQORA's web and Android FinTech capabilities."}
      />

      <section className="pg-hero">
        <div className="pg-hero-inner">
          <span className="pg-eyebrow">{hero.eyebrow || 'SERVICES & PRODUCTS'}</span>
          <h1>{hero.heading || 'Tools Designed Around Clarity & Learning'}</h1>
          <p>
            {hero.subheading ||
              'Explore the implemented capabilities available across the INVESQORA web platform and Android application.'}
          </p>
        </div>
      </section>

      <section className="pg-section">
        <div className="pg-grid-3">
          {services.map((svc, idx) => {
            const Icon = ICON_MAP[svc.icon] || ShieldCheck;
            const isSample = /sample/i.test(svc.badge || '');
            return (
              <div className="pg-card" key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="pg-icon-box"><Icon size={22} /></span>
                  {svc.badge ? (
                    <span className={`pg-badge ${isSample ? 'sample' : 'live'}`}>{svc.badge}</span>
                  ) : null}
                </div>
                <h3>{svc.title}</h3>
                <p>{svc.description}</p>
              </div>
            );
          })}
        </div>

        <div className="pg-cta-band" style={{ marginTop: 40 }}>
          <div>
            <h2>Ready to Try These Tools?</h2>
            <p>Open the INVESQORA platform or reach out to discuss demos and collaborations.</p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/app" className="pg-btn pg-btn-primary">
              Launch App <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="pg-btn pg-btn-light">Contact Team</Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
