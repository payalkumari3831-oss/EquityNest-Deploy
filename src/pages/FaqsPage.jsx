import { useMemo, useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import SeoHead from '../components/SeoHead';
import SafeMarkdown from '../components/SafeMarkdown';
import { useCmsResource } from '../hooks/useCmsResource';
import './PublicPages.css';

export default function FaqsPage() {
  const { data: pageData } = useCmsResource('/cms/pages/faqs', { optional: true });
  const { data, loading, error, reload } = useCmsResource('/cms/faqs');
  const [category, setCategory] = useState('All');
  const [openId, setOpenId] = useState(null);

  const faqs = data?.faqs || [];
  const categories = useMemo(
    () => ['All', ...new Set(faqs.map((f) => f.category).filter(Boolean))],
    [faqs]
  );
  const filtered = faqs.filter((f) => category === 'All' || f.category === category);
  const hero = pageData?.page?.hero || {};

  return (
    <PublicLayout>
      <SeoHead
        title={pageData?.page?.seoTitle || 'FAQs | INVESQORA'}
        description={pageData?.page?.seoDescription || 'Frequently asked questions about INVESQORA.'}
      />

      <section className="pg-hero">
        <div className="pg-hero-inner">
          <span className="pg-eyebrow">{hero.eyebrow || 'FREQUENTLY ASKED QUESTIONS'}</span>
          <h1>{hero.heading || 'Answers to Common Questions'}</h1>
          <p>{hero.subheading || 'Everything you need to know about the INVESQORA platform.'}</p>
        </div>
      </section>

      <section className="pg-section" style={{ maxWidth: 880 }}>
        {categories.length > 1 ? (
          <div className="pg-toolbar">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={`pg-btn ${category === c ? 'pg-btn-primary' : 'pg-btn-soft'}`}
                style={{ padding: '8px 14px', fontSize: 13 }}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        ) : null}

        {loading ? (
          <div className="pg-skeleton" style={{ height: 220 }} />
        ) : error ? (
          <div className="pg-state-box">
            <h3>Unable to load FAQs</h3>
            <p>{error}</p>
            <button type="button" className="pg-btn pg-btn-soft" onClick={reload}>Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="pg-state-box">
            <span className="pg-icon-box"><HelpCircle size={22} /></span>
            <h3>No FAQs published yet</h3>
            <p>FAQs added and published in the INVESQORA Admin CMS will appear here automatically.</p>
          </div>
        ) : (
          filtered.map((item) => {
            const isOpen = openId === item._id;
            return (
              <div className="pg-faq-item" key={item._id}>
                <button
                  type="button"
                  className="pg-faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item._id)}
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    size={18}
                    color="#6546C7"
                    style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.18s ease', flexShrink: 0 }}
                  />
                </button>
                {isOpen ? (
                  <div className="pg-faq-body">
                    <SafeMarkdown content={item.answer} />
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </section>
    </PublicLayout>
  );
}
