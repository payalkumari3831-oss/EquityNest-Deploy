import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import { cmsAdminFetch } from './cmsApi';

const EMPTY_PAGE = {
  slug: '',
  title: '',
  status: 'draft',
  seoTitle: '',
  seoDescription: '',
  ogImage: '',
  hero: {
    eyebrow: '',
    heading: '',
    subheading: '',
    primaryCtaLabel: '',
    primaryCtaUrl: '',
    secondaryCtaLabel: '',
    secondaryCtaUrl: '',
    imageUrl: '',
  },
  sections: [],
};

export default function CmsPagesManager({ token }) {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await cmsAdminFetch('/admin/cms/pages', {}, token);
      setPages(data.pages || []);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!editing) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setEditing(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editing]);

  const openEdit = (page) => {
    setNotice(null);
    setEditing({
      ...EMPTY_PAGE,
      ...page,
      hero: { ...EMPTY_PAGE.hero, ...(page.hero || {}) },
      sections: Array.isArray(page.sections) ? page.sections.map((s) => ({ ...s })) : [],
    });
  };

  const addSection = () => {
    setEditing((prev) => ({
      ...prev,
      sections: [
        ...(prev.sections || []),
        {
          id: `section-${Date.now()}`,
          type: 'text',
          eyebrow: '',
          heading: '',
          body: '',
          imageUrl: '',
          ctaLabel: '',
          ctaUrl: '',
          order: (prev.sections?.length || 0) + 1,
          visible: true,
          items: [],
        },
      ],
    }));
  };

  const updateSection = (idx, patch) => {
    setEditing((prev) => ({
      ...prev,
      sections: prev.sections.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));
  };

  const removeSection = (idx) => {
    setEditing((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      if (editing._id) {
        await cmsAdminFetch(`/admin/cms/pages/${editing._id}`, {
          method: 'PUT',
          body: JSON.stringify(editing),
        }, token);
        setNotice({ type: 'success', text: `Page "${editing.title}" updated in MongoDB.` });
      } else {
        await cmsAdminFetch('/admin/cms/pages', {
          method: 'POST',
          body: JSON.stringify(editing),
        }, token);
        setNotice({ type: 'success', text: `Page "${editing.title}" created in MongoDB.` });
      }
      setEditing(null);
      await load();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (page) => {
    if (!window.confirm(`Delete CMS page "${page.title}" (/${page.slug}) permanently?`)) return;
    try {
      await cmsAdminFetch(`/admin/cms/pages/${page._id}`, { method: 'DELETE' }, token);
      setNotice({ type: 'success', text: `Page "${page.title}" deleted.` });
      await load();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const previewHref = (slug) => (slug === 'home' ? '/' : slug === 'privacy' || slug === 'terms' ? '/legal' : `/${slug}`);

  return (
    <div className="cms-card">
      <div className="cms-card-head">
        <div>
          <h2>Pages CMS</h2>
          <p>Edit hero content, structured sections, SEO metadata, and draft/published state.</p>
        </div>
        <button type="button" className="cms-btn" onClick={() => setEditing({ ...EMPTY_PAGE })}>
          <Plus size={16} /> New Page
        </button>
      </div>

      {notice ? <div className={`cms-notice ${notice.type}`}>{notice.text}</div> : null}

      {loading ? (
        <div className="cms-empty">Loading CMS pages...</div>
      ) : pages.length === 0 ? (
        <div className="cms-empty">
          No CMS pages found in MongoDB yet. Run the idempotent seed script or click &ldquo;New Page&rdquo;.
        </div>
      ) : (
        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Slug</th>
                <th>Status</th>
                <th>Sections</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((p) => (
                <tr key={p._id}>
                  <td><strong>{p.title}</strong></td>
                  <td><code>/{p.slug === 'home' ? '' : p.slug}</code></td>
                  <td><span className={`cms-badge ${p.status}`}>{p.status}</span></td>
                  <td>{Array.isArray(p.sections) ? p.sections.length : 0}</td>
                  <td>
                    <div className="cms-row-actions">
                      <a
                        href={previewHref(p.slug)}
                        target="_blank"
                        rel="noreferrer"
                        className="cms-btn cms-btn-secondary"
                        title="Open route"
                      >
                        <ExternalLink size={14} />
                      </a>
                      <button type="button" className="cms-btn cms-btn-secondary" onClick={() => openEdit(p)}>
                        <Pencil size={14} /> Edit
                      </button>
                      <button type="button" className="cms-btn cms-btn-danger" onClick={() => handleDelete(p)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing ? (
        <div
          className="cms-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditing(null);
          }}
        >
          <form
            className="cms-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cms-page-modal-title"
            onSubmit={handleSave}
          >
            <div className="cms-modal-head">
              <h3 id="cms-page-modal-title">{editing._id ? `Edit Page: ${editing.title}` : 'Create CMS Page'}</h3>
              <button
                type="button"
                className="cms-btn cms-btn-secondary"
                aria-label="Close modal"
                onClick={() => setEditing(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="cms-grid-2">
              <div className="cms-field">
                <label>Page Title</label>
                <input
                  className="cms-input"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>
              <div className="cms-field">
                <label>Slug</label>
                <input
                  className="cms-input"
                  required
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value.toLowerCase() })}
                  placeholder="about"
                />
              </div>
            </div>

            <div className="cms-grid-2">
              <div className="cms-field">
                <label>Status</label>
                <select
                  className="cms-select"
                  value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                >
                  <option value="draft">Draft (hidden from public)</option>
                  <option value="published">Published (live)</option>
                </select>
              </div>
              <div className="cms-field">
                <label>OG Image URL (HTTPS)</label>
                <input
                  className="cms-input"
                  value={editing.ogImage || ''}
                  onChange={(e) => setEditing({ ...editing, ogImage: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="cms-grid-2">
              <div className="cms-field">
                <label>SEO Title</label>
                <input
                  className="cms-input"
                  value={editing.seoTitle || ''}
                  onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                />
              </div>
              <div className="cms-field">
                <label>SEO Description</label>
                <input
                  className="cms-input"
                  value={editing.seoDescription || ''}
                  onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })}
                />
              </div>
            </div>

            <div className="cms-section-box">
              <strong style={{ display: 'block', marginBottom: 10 }}>Hero Block</strong>
              <div className="cms-grid-2">
                <div className="cms-field">
                  <label>Eyebrow</label>
                  <input
                    className="cms-input"
                    value={editing.hero.eyebrow || ''}
                    onChange={(e) => setEditing({ ...editing, hero: { ...editing.hero, eyebrow: e.target.value } })}
                  />
                </div>
                <div className="cms-field">
                  <label>Heading</label>
                  <input
                    className="cms-input"
                    value={editing.hero.heading || ''}
                    onChange={(e) => setEditing({ ...editing, hero: { ...editing.hero, heading: e.target.value } })}
                  />
                </div>
              </div>
              <div className="cms-field">
                <label>Subheading</label>
                <textarea
                  className="cms-textarea"
                  value={editing.hero.subheading || ''}
                  onChange={(e) => setEditing({ ...editing, hero: { ...editing.hero, subheading: e.target.value } })}
                />
              </div>
              <div className="cms-grid-2">
                <div className="cms-field">
                  <label>Primary CTA Label</label>
                  <input
                    className="cms-input"
                    value={editing.hero.primaryCtaLabel || ''}
                    onChange={(e) => setEditing({ ...editing, hero: { ...editing.hero, primaryCtaLabel: e.target.value } })}
                  />
                </div>
                <div className="cms-field">
                  <label>Primary CTA URL</label>
                  <input
                    className="cms-input"
                    value={editing.hero.primaryCtaUrl || ''}
                    onChange={(e) => setEditing({ ...editing, hero: { ...editing.hero, primaryCtaUrl: e.target.value } })}
                  />
                </div>
              </div>
            </div>

            <div className="cms-card-head" style={{ marginTop: 16 }}>
              <strong style={{ color: '#171b3a' }}>Content Sections ({editing.sections.length})</strong>
              <button type="button" className="cms-btn cms-btn-secondary" onClick={addSection}>
                <Plus size={14} /> Add Section
              </button>
            </div>

            {editing.sections.map((sec, idx) => (
              <div className="cms-section-box" key={sec.id || idx}>
                <div className="cms-grid-2">
                  <div className="cms-field">
                    <label>Type</label>
                    <select
                      className="cms-select"
                      value={sec.type || 'text'}
                      onChange={(e) => updateSection(idx, { type: e.target.value })}
                    >
                      <option value="text">Text</option>
                      <option value="cards">Cards</option>
                      <option value="stats">Stats</option>
                      <option value="split">Split</option>
                      <option value="cta">CTA</option>
                      <option value="legal">Legal (Markdown)</option>
                    </select>
                  </div>
                  <div className="cms-field">
                    <label>Order</label>
                    <input
                      type="number"
                      className="cms-input"
                      value={sec.order ?? idx + 1}
                      onChange={(e) => updateSection(idx, { order: Number(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="cms-field">
                  <label>Section Heading</label>
                  <input
                    className="cms-input"
                    value={sec.heading || ''}
                    onChange={(e) => updateSection(idx, { heading: e.target.value })}
                  />
                </div>
                <div className="cms-field">
                  <label>Body / Markdown</label>
                  <textarea
                    className="cms-textarea"
                    value={sec.body || ''}
                    onChange={(e) => updateSection(idx, { body: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                    <input
                      type="checkbox"
                      checked={sec.visible !== false}
                      onChange={(e) => updateSection(idx, { visible: e.target.checked })}
                    />
                    Visible on public page
                  </label>
                  <button type="button" className="cms-btn cms-btn-danger" onClick={() => removeSection(idx)}>
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
              <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" className="cms-btn" disabled={saving}>
                {saving ? 'Saving...' : 'Save Page'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
