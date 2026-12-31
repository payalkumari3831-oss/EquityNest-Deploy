import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import SeoHead from '../components/SeoHead';
import { useCmsResource } from '../hooks/useCmsResource';
import './PublicPages.css';

export default function BlogPage() {
  const { data: pageData } = useCmsResource('/cms/pages/blog', { optional: true });
  const { data, loading, error, reload } = useCmsResource('/cms/posts');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const posts = data?.posts || [];
  const categories = useMemo(
    () => ['All', ...new Set(posts.map((p) => p.category).filter(Boolean))],
    [posts]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      const matchCat = category === 'All' || p.category === category;
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.excerpt || '').toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [posts, search, category]);

  const hero = pageData?.page?.hero || {};

  return (
    <PublicLayout>
      <SeoHead
        title={pageData?.page?.seoTitle || 'Blog & Insights | INVESQORA'}
        description={pageData?.page?.seoDescription || 'Educational articles and updates published via the INVESQORA Admin CMS.'}
      />

      <section className="pg-hero">
        <div className="pg-hero-inner">
          <span className="pg-eyebrow">{hero.eyebrow || 'BLOG & INSIGHTS'}</span>
          <h1>{hero.heading || 'Guides, Explainers & Product Updates'}</h1>
          <p>{hero.subheading || 'Articles published directly by the INVESQORA editorial team.'}</p>
        </div>
      </section>

      <section className="pg-section">
        <div className="pg-toolbar">
          <input
            className="pg-input"
            style={{ maxWidth: 340 }}
            placeholder="Search articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="pg-select"
            style={{ maxWidth: 200 }}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="pg-grid-3">
            <div className="pg-skeleton" />
            <div className="pg-skeleton" />
            <div className="pg-skeleton" />
          </div>
        ) : error ? (
          <div className="pg-state-box">
            <h3>Unable to load articles</h3>
            <p>{error}</p>
            <button type="button" className="pg-btn pg-btn-soft" onClick={reload}>Try Again</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="pg-state-box">
            <span className="pg-icon-box"><BookOpen size={22} /></span>
            <h3>No published articles yet</h3>
            <p>
              Articles created and marked <strong>Published</strong> inside the INVESQORA Admin
              CMS will appear here automatically.
            </p>
            <Link to="/app" className="pg-btn pg-btn-soft">Explore Learning Journey</Link>
          </div>
        ) : (
          <div className="pg-grid-3">
            {filtered.map((post) => (
              <article className="pg-card" key={post._id}>
                {post.coverImageUrl ? (
                  <img src={post.coverImageUrl} alt={post.title} className="pg-blog-cover" />
                ) : null}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="pg-badge">{post.category || 'Insights'}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12.5, color: '#5a6078' }}>
                    <Clock size={13} /> {post.readTimeMinutes || 3} min
                  </span>
                </div>
                <h3>{post.title}</h3>
                <p style={{ marginBottom: 16 }}>{post.excerpt}</p>
                <Link to={`/blog/${post.slug}`} className="pg-btn pg-btn-soft" style={{ padding: '8px 14px', fontSize: 13.5 }}>
                  Read Article <ArrowRight size={14} />
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
