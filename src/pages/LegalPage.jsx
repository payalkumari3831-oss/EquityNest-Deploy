import { useState } from 'react';
import { FileText } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import SeoHead from '../components/SeoHead';
import SafeMarkdown from '../components/SafeMarkdown';
import { useCmsResource } from '../hooks/useCmsResource';
import './PublicPages.css';

export default function LegalPage({ initialTab = 'privacy' }) {
  const [tab, setTab] = useState(initialTab);
  const { data: privacyData, loading: pLoading } = useCmsResource('/cms/pages/privacy', { optional: true });
  const { data: termsData, loading: tLoading } = useCmsResource('/cms/pages/terms', { optional: true });

  const activePage = tab === 'privacy' ? privacyData?.page : termsData?.page;
  const loading = tab === 'privacy' ? pLoading : tLoading;
  const label = tab === 'privacy' ? 'Privacy Policy' : 'Terms of Service';

  return (
    <PublicLayout>
      <SeoHead
        title={`${label} | INVESQORA`}
        description={`Official INVESQORA ${label} managed via the Admin CMS.`}
      />

      <section className="pg-hero">
        <div className="pg-hero-inner">
          <span className="pg-eyebrow">LEGAL</span>
          <h1>Privacy Policy &amp; Terms of Service</h1>
          <p>Review our latest published policies managed directly through the INVESQORA CMS.</p>
        </div>
      </section>

      <section className="pg-section" style={{ maxWidth: 900 }}>
        <div className="pg-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'privacy'}
            className={`pg-tab ${tab === 'privacy' ? 'active' : ''}`}
            onClick={() => setTab('privacy')}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'terms'}
            className={`pg-tab ${tab === 'terms' ? 'active' : ''}`}
            onClick={() => setTab('terms')}
          >
            Terms of Service
          </button>
        </div>

        {loading ? (
          <div className="pg-skeleton" style={{ height: 260 }} />
        ) : !activePage ? (
          <div className="pg-state-box">
            <span className="pg-icon-box"><FileText size={22} /></span>
            <h3>{label} pending legal review</h3>
            <p>
              This document is currently in <strong>draft</strong> status (or not yet published)
              inside the INVESQORA Admin CMS. Please review and publish it before commercial launch.
            </p>
          </div>
        ) : (
          <article className="pg-card" style={{ padding: 34 }}>
            <h2 style={{ color: '#171b3a', marginTop: 0 }}>{activePage.title}</h2>
            {activePage.updatedAt ? (
              <p style={{ fontSize: 13, color: '#5a6078', marginBottom: 22 }}>
                Last updated: {new Date(activePage.updatedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
              </p>
            ) : null}
            {(activePage.sections || []).map((sec, idx) => (
              <div key={sec.id || idx} style={{ marginBottom: 20 }}>
                {sec.heading ? <h3 style={{ color: '#171b3a' }}>{sec.heading}</h3> : null}
                {sec.body ? <SafeMarkdown content={sec.body} /> : null}
              </div>
            ))}
          </article>
        )}
      </section>
    </PublicLayout>
  );
}
