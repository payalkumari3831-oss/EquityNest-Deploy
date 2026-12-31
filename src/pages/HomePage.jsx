import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  BriefcaseBusiness,
  Calculator,
  GraduationCap,
  PieChart,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import SeoHead from '../components/SeoHead';
import SafeMarkdown from '../components/SafeMarkdown';
import { useCmsResource } from '../hooks/useCmsResource';
import './PublicPages.css';

const ICON_MAP = { Bot, BriefcaseBusiness, Calculator, GraduationCap, PieChart, ShieldCheck, TrendingUp };

const DEFAULT_FEATURES = [
  {
    icon: 'Bot',
    badge: 'Live',
    title: 'AI Investment Assistant',
    description: 'Ask educational finance questions with Gemini-powered formatted Markdown guidance and fallback analysis.',
    linkLabel: 'Open AI Assistant',
    linkUrl: '/app',
  },
  {
    icon: 'BriefcaseBusiness',
    badge: 'Live',
    title: 'Portfolio Management',
    description: 'Track holdings, review asset allocation charts, and monitor buy/sell transaction records in one workspace.',
    linkLabel: 'View Portfolio',
    linkUrl: '/app',
  },
  {
    icon: 'TrendingUp',
    badge: 'Sample Data',
    title: 'Market Overview & Watchlist',
    description: 'Keep a focused stock watchlist alongside clearly labeled sample market index snapshots.',
    linkLabel: 'Explore Markets',
    linkUrl: '/app',
  },
  {
    icon: 'Calculator',
    badge: 'Live',
    title: 'SIP Calculator',
    description: 'Model monthly contributions, expected return %, and horizons with illustrative compounding projections.',
    linkLabel: 'Plan SIP',
    linkUrl: '/app',
  },
  {
    icon: 'GraduationCap',
    badge: 'Live',
    title: 'Investment Learning Journey',
    description: '21 structured lessons and 3 self-assessment quizzes across Beginner, Intermediate, and Advanced tracks.',
    linkLabel: 'Start Learning',
    linkUrl: '/app',
  },
  {
    icon: 'ShieldCheck',
    badge: 'Live',
    title: 'Web & Android Platform',
    description: 'Unified backend APIs with HTTPS, bcrypt password hashing, JWT authentication, and protected admin CMS.',
    linkLabel: 'See All Services',
    linkUrl: '/services',
  },
];

export default function HomePage() {
  const { data } = useCmsResource('/cms/pages/home', { optional: true });
  const page = data?.page;
  const hero = page?.hero || {};
  const cmsSections = page?.sections || [];

  const featureSection = cmsSections.find((s) => s.type === 'cards' && s.items?.length);
  const features = featureSection ? featureSection.items : DEFAULT_FEATURES;

  return (
    <PublicLayout>
      <SeoHead
        title={page?.seoTitle || 'INVESQORA – Invest Beyond the Ordinary'}
        description={page?.seoDescription || 'AI-Powered Investment Platform. Track. Analyze. Grow.'}
        image={page?.ogImage}
      />

      <section className="pg-hero">
        <div className="pg-hero-inner">
          <span className="pg-eyebrow">{hero.eyebrow || 'AI-POWERED FINTECH PLATFORM'}</span>
          <h1>{hero.heading || 'Invest Beyond the Ordinary.'}</h1>
          <p>
            {hero.subheading ||
              'Track portfolios, analyze diversification risk, model SIP growth, follow 21 structured investing lessons, and learn with Gemini-powered AI guidance — across Web and Android.'}
          </p>
          <div className="pg-hero-actions">
            <Link to={hero.primaryCtaUrl || '/app'} className="pg-btn pg-btn-primary">
              {hero.primaryCtaLabel || 'Launch Platform'} <ArrowRight size={17} />
            </Link>
            <Link to={hero.secondaryCtaUrl || '/services'} className="pg-btn pg-btn-light">
              {hero.secondaryCtaLabel || 'Explore Services'}
            </Link>
          </div>
        </div>
      </section>

      <section className="pg-section">
        <div className="pg-section-head">
          <span className="pg-eyebrow-dark">{featureSection?.eyebrow || 'CORE CAPABILITIES'}</span>
          <h2>{featureSection?.heading || 'Real Tools Built for Clarity'}</h2>
          <p>
            Every feature listed below is implemented in INVESQORA today. Sample market snapshots
            and Preview Mode balances are always labeled explicitly.
          </p>
        </div>

        <div className="pg-grid-3">
          {features.map((item, idx) => {
            const Icon = ICON_MAP[item.icon] || ShieldCheck;
            const isSample = /sample/i.test(item.badge || '');
            return (
              <div className="pg-card" key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="pg-icon-box"><Icon size={22} /></span>
                  {item.badge ? (
                    <span className={`pg-badge ${isSample ? 'sample' : 'live'}`}>{item.badge}</span>
                  ) : null}
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {cmsSections
        .filter((s) => s !== featureSection)
        .map((sec, idx) => (
          <section className="pg-section" key={sec.id || idx} style={{ paddingTop: 12 }}>
            {sec.eyebrow ? <span className="pg-eyebrow-dark">{sec.eyebrow}</span> : null}
            {sec.heading ? <h2 style={{ color: '#171b3a', marginTop: 10 }}>{sec.heading}</h2> : null}
            {sec.body ? <SafeMarkdown content={sec.body} /> : null}
          </section>
        ))}

      <section className="pg-section" style={{ paddingTop: 8 }}>
        <div className="pg-cta-band">
          <div>
            <h2>Start Exploring INVESQORA</h2>
            <p>
              Sign in to track your portfolio, try the SIP Calculator, explore our 21-lesson
              Learning Journey, or reach out with questions via Contact Us.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/register" className="pg-btn pg-btn-primary">Create Account</Link>
            <Link to="/contact" className="pg-btn pg-btn-light">Contact Us</Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
