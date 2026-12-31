import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, User } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import SeoHead from '../components/SeoHead';
import SafeMarkdown from '../components/SafeMarkdown';
import { useCmsResource } from '../hooks/useCmsResource';
import './PublicPages.css';

export default function BlogDetailPage() {
  const { slug } = useParams();
  const { data, loading, error } = useCmsResource(slug ? `/cms/posts/${slug}` : '');
  const post = data?.post;

  return (
    <PublicLayout>
      <SeoHead
        title={post ? `${post.seoTitle || post.title} | INVESQORA` : 'Article | INVESQORA'}
        description={post?.seoDescription || post?.excerpt}
        image={post?.coverImageUrl}
      />

      <section className="pg-section" style={{ maxWidth: 840 }}>
        <Link to="/blog" className="pg-btn pg-btn-soft" style={{ marginBottom: 24, padding: '8px 14px', fontSize: 13.5 }}>
          <ArrowLeft size={15} /> Back to Blog
        </Link>

        {loading ? (
          <div className="pg-skeleton" style={{ height: 320 }} />
        ) : error || !post ? (
          <div className="pg-state-box">
            <h3>Article not found</h3>
            <p>{error || 'This article may still be a draft or has been removed.'}</p>
            <Link to="/blog" className="pg-btn pg-btn-primary">View All Articles</Link>
          </div>
        ) : (
          <article className="pg-card" style={{ padding: 34 }}>
            <span className="pg-badge" style={{ marginBottom: 14 }}>{post.category || 'Insights'}</span>
            <h1 style={{ fontSize: 'clamp(26px, 4vw, 38px)', color: '#171b3a', margin: '0 0 12px', lineHeight: 1.2 }}>
              {post.title}
            </h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, color: '#5a6078', fontSize: 13.5, marginBottom: 24 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <User size={14} /> {post.authorName || 'INVESQORA Team'}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Clock size={14} /> {post.readTimeMinutes || 3} min read
              </span>
              {post.publishedAt ? (
                <span>{new Date(post.publishedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
              ) : null}
            </div>
            {post.coverImageUrl ? (
              <img src={post.coverImageUrl} alt={post.title} style={{ width: '100%', maxHeight: 380, objectFit: 'cover', borderRadius: 14, marginBottom: 26 }} />
            ) : null}
            <SafeMarkdown content={post.contentMarkdown} />
          </article>
        )}
      </section>
    </PublicLayout>
  );
}
