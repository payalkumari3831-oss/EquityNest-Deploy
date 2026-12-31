import { Eye, Layers, ShieldCheck } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import SeoHead from '../components/SeoHead';
import SafeMarkdown from '../components/SafeMarkdown';
import { useCmsResource } from '../hooks/useCmsResource';
import './PublicPages.css';

const PILLARS = [
  {
    icon: Eye,
    title: 'Radical Transparency',
    description:
      'Sample market snapshots and Preview Mode portfolios are clearly labeled so learners never confuse illustrative values with live exchange feeds.',
  },
  {
    icon: ShieldCheck,
    title: 'Security First',
    description:
      'HTTPS transport, bcrypt password hashing, JWT authentication, strict CORS allowlists, and role-based administrator protection on all CMS writes.',
  },
  {
    icon: Layers,
    title: 'Unified Web & Android Experience',
    description:
      'One Express & MongoDB backend powers the responsive web application, dynamic CMS, and standalone Android mobile application.',
  },
];

export default function AboutPage() {
  const { data, loading } = useCmsResource('/cms/pages/about', { optional: true });
  const page = data?.page;
  const hero = page?.hero || {};
  const sections = page?.sections || [];

  return (
    <PublicLayout>
      <SeoHead
        title={page?.seoTitle || 'About Us | INVESQORA'}
        description={page?.seoDescription || "Learn about INVESQORA's mission to make portfolio tracking and financial learning transparent."}
      />

      <section className="pg-hero">
        <div className="pg-hero-inner">
          <span className="pg-eyebrow">{hero.eyebrow || 'ABOUT INVESQORA'}</span>
          <h1>{hero.heading || 'Clarity-First Financial Intelligence'}</h1>
          <p>
            {hero.subheading ||
              'INVESQORA brings portfolio tracking, educational AI guidance, SIP planning, and structured investing lessons into one calm, transparent workspace.'}
          </p>
        </div>
      </section>

      <section className="pg-section">
        <div className="pg-section-head">
          <span className="pg-eyebrow-dark">OUR PRINCIPLES</span>
          <h2>Built Around Education and Honesty</h2>
          <p>
            INVESQORA is an educational and portfolio-tracking FinTech platform — not a broker
            or SEBI-registered investment advisor. We focus on clarity, not hype.
          </p>
        </div>

        <div className="pg-grid-3">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div className="pg-card" key={p.title}>
                <span className="pg-icon-box"><Icon size={22} /></span>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {loading ? (
        <section className="pg-section" style={{ paddingTop: 0 }}>
          <div className="pg-skeleton" />
        </section>
      ) : sections.length > 0 ? (
        <section className="pg-section" style={{ paddingTop: 0 }}>
          {sections.map((sec, i) => (
            <div className="pg-card" key={sec.id || i} style={{ marginBottom: 20 }}>
              {sec.eyebrow ? <span className="pg-eyebrow-dark">{sec.eyebrow}</span> : null}
              {sec.heading ? <h3 style={{ marginTop: 12 }}>{sec.heading}</h3> : null}
              {sec.body ? <SafeMarkdown content={sec.body} /> : null}
            </div>
          ))}
        </section>
      ) : null}
    </PublicLayout>
  );
}
