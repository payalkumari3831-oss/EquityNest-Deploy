import { ExternalLink, Handshake } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import SeoHead from '../components/SeoHead';
import { useCmsResource } from '../hooks/useCmsResource';
import './PublicPages.css';

export default function PartnersPage() {
  const { data: pageData } = useCmsResource('/cms/pages/partners', { optional: true });
  const { data, loading, error, reload } = useCmsResource('/cms/partners');
  const partners = data?.partners || [];
  const hero = pageData?.page?.hero || {};

  return (
    <PublicLayout>
      <SeoHead
        title={pageData?.page?.seoTitle || 'Clients & Partners | INVESQORA'}
        description={pageData?.page?.seoDescription || 'Organizations collaborating with INVESQORA.'}
      />

      <section className="pg-hero">
        <div className="pg-hero-inner">
          <span className="pg-eyebrow">{hero.eyebrow || 'CLIENTS & PARTNERS'}</span>
          <h1>{hero.heading || 'Growing Together'}</h1>
          <p>
            {hero.subheading ||
              'Only verified client and partner organizations published via the Admin CMS appear on this page.'}
          </p>
        </div>
      </section>

      <section className="pg-section">
        {loading ? (
          <div className="pg-grid-3"><div className="pg-skeleton" /><div className="pg-skeleton" /><div className="pg-skeleton" /></div>
        ) : error ? (
          <div className="pg-state-box">
            <h3>Unable to load partners</h3>
            <p>{error}</p>
            <button type="button" className="pg-btn pg-btn-soft" onClick={reload}>Retry</button>
          </div>
        ) : partners.length === 0 ? (
          <div className="pg-state-box">
            <span className="pg-icon-box"><Handshake size={22} /></span>
            <h3>No partners published yet</h3>
            <p>
              We never display placeholder client logos. Verified partner organizations added in
              the Admin CMS will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="pg-grid-3">
            {partners.map((p) => (
              <div className="pg-card" key={p._id}>
                {p.logoUrl ? <img src={p.logoUrl} alt={p.name} className="pg-partner-logo" /> : null}
                <div><span className="pg-badge">{p.category || 'Partner'}</span></div>
                <h3>{p.name}</h3>
                {p.description ? <p style={{ marginBottom: 14 }}>{p.description}</p> : null}
                {p.websiteUrl ? (
                  <a href={p.websiteUrl} target="_blank" rel="noreferrer noopener" className="pg-btn pg-btn-soft" style={{ padding: '8px 14px', fontSize: 13 }}>
                    Visit Website <ExternalLink size={13} />
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
