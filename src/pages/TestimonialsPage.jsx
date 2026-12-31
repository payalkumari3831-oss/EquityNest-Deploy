import { MessageSquareQuote, Star } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import SeoHead from '../components/SeoHead';
import { useCmsResource } from '../hooks/useCmsResource';
import './PublicPages.css';

export default function TestimonialsPage() {
  const { data: pageData } = useCmsResource('/cms/pages/testimonials', { optional: true });
  const { data, loading, error, reload } = useCmsResource('/cms/testimonials');
  const testimonials = data?.testimonials || [];
  const hero = pageData?.page?.hero || {};

  return (
    <PublicLayout>
      <SeoHead
        title={pageData?.page?.seoTitle || 'Testimonials & Reviews | INVESQORA'}
        description={pageData?.page?.seoDescription || 'Verified feedback shared by INVESQORA users.'}
      />

      <section className="pg-hero">
        <div className="pg-hero-inner">
          <span className="pg-eyebrow">{hero.eyebrow || 'TESTIMONIALS'}</span>
          <h1>{hero.heading || 'What Our Users Say'}</h1>
          <p>
            {hero.subheading ||
              'Only genuine, administrator-verified user reviews published through the CMS appear here.'}
          </p>
        </div>
      </section>

      <section className="pg-section">
        {loading ? (
          <div className="pg-grid-3"><div className="pg-skeleton" /><div className="pg-skeleton" /><div className="pg-skeleton" /></div>
        ) : error ? (
          <div className="pg-state-box">
            <h3>Unable to load reviews</h3>
            <p>{error}</p>
            <button type="button" className="pg-btn pg-btn-soft" onClick={reload}>Retry</button>
          </div>
        ) : testimonials.length === 0 ? (
          <div className="pg-state-box">
            <span className="pg-icon-box"><MessageSquareQuote size={22} /></span>
            <h3>No published reviews yet</h3>
            <p>
              We do not publish fabricated testimonials. Verified reviews approved inside the
              INVESQORA Admin CMS will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="pg-grid-3">
            {testimonials.map((t) => (
              <div className="pg-card" key={t._id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div style={{ display: 'flex', gap: 3 }}>
                    {Array.from({ length: Math.min(5, Math.max(1, t.rating || 5)) }).map((_, i) => (
                      <Star key={i} size={15} fill="#6546C7" color="#6546C7" />
                    ))}
                  </div>
                  {t.isVerified ? <span className="pg-badge live">Verified</span> : null}
                </div>
                <p style={{ fontStyle: 'italic', color: '#2b3152', marginBottom: 18 }}>
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {t.avatarUrl ? (
                    <img src={t.avatarUrl} alt={t.authorName} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                  ) : null}
                  <div>
                    <strong style={{ display: 'block', color: '#171b3a', fontSize: 14.5 }}>{t.authorName}</strong>
                    {t.roleOrCompany ? (
                      <span style={{ fontSize: 12.5, color: '#5a6078' }}>{t.roleOrCompany}</span>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
