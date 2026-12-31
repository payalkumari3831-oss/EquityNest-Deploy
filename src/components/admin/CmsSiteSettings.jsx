import { useCallback, useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { cmsAdminFetch } from './cmsApi';

const DEFAULT_SETTINGS = {
  brandName: 'INVESQORA',
  tagline: 'Invest Beyond the Ordinary.',
  logoUrl: '',
  faviconUrl: '',
  supportEmail: '',
  phone: '',
  address: '',
  announcementBanner: { enabled: false, text: '', linkUrl: '' },
  defaultSeoTitle: 'INVESQORA – Invest Beyond the Ordinary',
  defaultSeoDescription: 'AI-Powered Investment Platform. Track. Analyze. Grow.',
  navLinks: [],
  footerLinks: [],
  socialLinks: [],
};

function LinkListEditor({ title, description, links = [], onChange }) {
  const addLink = () => onChange([...links, { label: '', url: '', external: false }]);
  const updateLink = (idx, patch) => onChange(links.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  const removeLink = (idx) => onChange(links.filter((_, i) => i !== idx));

  return (
    <div className="cms-section-box" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
        <div>
          <strong style={{ color: '#171b3a', fontSize: 13.5 }}>{title}</strong>
          <div className="cms-field-hint" style={{ marginTop: 2 }}>{description}</div>
        </div>
        <button type="button" className="cms-btn cms-btn-secondary cms-btn-sm" onClick={addLink}>
          <Plus size={13} /> Add Link
        </button>
      </div>
      {links.length === 0 ? (
        <div className="cms-field-hint">No custom links set — built-in site defaults are used.</div>
      ) : (
        links.map((link, idx) => (
          <div className="cms-link-row" key={idx}>
            <input
              className="cms-input"
              placeholder="Label (e.g. About)"
              value={link.label || ''}
              onChange={(e) => updateLink(idx, { label: e.target.value })}
            />
            <input
              className="cms-input"
              placeholder="/about or https://..."
              value={link.url || ''}
              onChange={(e) => updateLink(idx, { url: e.target.value })}
            />
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: '#5a6078', whiteSpace: 'nowrap' }}>
              <input
                type="checkbox"
                checked={Boolean(link.external)}
                onChange={(e) => updateLink(idx, { external: e.target.checked })}
              />
              External
            </label>
            <button type="button" className="cms-btn cms-btn-danger cms-btn-sm" onClick={() => removeLink(idx)} aria-label="Remove link">
              <Trash2 size={13} />
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default function CmsSiteSettings({ token }) {
  const [form, setForm] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await cmsAdminFetch('/admin/cms/settings', {}, token);
      if (data.settings) {
        setForm({
          ...DEFAULT_SETTINGS,
          ...data.settings,
          announcementBanner: {
            ...DEFAULT_SETTINGS.announcementBanner,
            ...(data.settings.announcementBanner || {}),
          },
          navLinks: Array.isArray(data.settings.navLinks) ? data.settings.navLinks : [],
          footerLinks: Array.isArray(data.settings.footerLinks) ? data.settings.footerLinks : [],
          socialLinks: Array.isArray(data.settings.socialLinks) ? data.settings.socialLinks : [],
        });
      }
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await cmsAdminFetch('/admin/cms/settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      }, token);
      setNotice({ type: 'success', text: 'Site settings saved to MongoDB.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="cms-card"><div className="cms-empty">Loading site settings from MongoDB...</div></div>;

  return (
    <form className="cms-card" onSubmit={handleSave}>
      <div className="cms-card-head">
        <div>
          <span className="cms-eyebrow">Website CMS</span>
          <h2>Global Site Settings</h2>
          <p>Brand identity, contact details, announcement bar, navigation links, and default SEO metadata.</p>
        </div>
        <button type="submit" className="cms-btn" disabled={saving}>
          <Save size={15} /> {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {notice ? <div className={`cms-notice ${notice.type}`} role="alert">{notice.text}</div> : null}

      <div className="cms-grid-2">
        <div className="cms-field">
          <label>Brand Name</label>
          <input
            className="cms-input"
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
          />
        </div>
        <div className="cms-field">
          <label>Tagline</label>
          <input
            className="cms-input"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
          />
        </div>
        <div className="cms-field">
          <label>Support Email</label>
          <input
            className="cms-input"
            type="email"
            placeholder="Leave blank until official mailbox is live"
            value={form.supportEmail}
            onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
          />
        </div>
        <div className="cms-field">
          <label>Contact Phone</label>
          <input
            className="cms-input"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>
        <div className="cms-field">
          <label>Logo URL (HTTPS)</label>
          <input
            className="cms-input"
            type="url"
            placeholder="https://..."
            value={form.logoUrl}
            onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
          />
          <div className="cms-field-hint">Only HTTPS, HTTP, or relative paths are accepted.</div>
        </div>
        <div className="cms-field">
          <label>Favicon URL (HTTPS)</label>
          <input
            className="cms-input"
            type="url"
            placeholder="https://..."
            value={form.faviconUrl}
            onChange={(e) => setForm({ ...form, faviconUrl: e.target.value })}
          />
        </div>
        <div className="cms-field">
          <label>Office Address</label>
          <input
            className="cms-input"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>
        <div className="cms-field">
          <label>Default SEO Title</label>
          <input
            className="cms-input"
            value={form.defaultSeoTitle}
            onChange={(e) => setForm({ ...form, defaultSeoTitle: e.target.value })}
          />
        </div>
      </div>

      <div className="cms-field">
        <label>Default SEO Description</label>
        <textarea
          className="cms-textarea"
          style={{ minHeight: 72 }}
          value={form.defaultSeoDescription}
          onChange={(e) => setForm({ ...form, defaultSeoDescription: e.target.value })}
        />
      </div>

      <div className="cms-section-box" style={{ marginTop: 10 }}>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600, marginBottom: 10, color: '#171b3a', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={Boolean(form.announcementBanner?.enabled)}
            onChange={(e) =>
              setForm({
                ...form,
                announcementBanner: { ...form.announcementBanner, enabled: e.target.checked },
              })
            }
          />
          Show Top Announcement Banner
        </label>
        <div className="cms-grid-2">
          <div className="cms-field" style={{ marginBottom: 0 }}>
            <label>Banner Text</label>
            <input
              className="cms-input"
              value={form.announcementBanner?.text || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  announcementBanner: { ...form.announcementBanner, text: e.target.value },
                })
              }
            />
          </div>
          <div className="cms-field" style={{ marginBottom: 0 }}>
            <label>Banner Link URL</label>
            <input
              className="cms-input"
              placeholder="/services"
              value={form.announcementBanner?.linkUrl || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  announcementBanner: { ...form.announcementBanner, linkUrl: e.target.value },
                })
              }
            />
          </div>
        </div>
      </div>

      <LinkListEditor
        title="Header Navigation Links"
        description="Customize primary top navigation links across all public pages."
        links={form.navLinks}
        onChange={(navLinks) => setForm({ ...form, navLinks })}
      />
      <LinkListEditor
        title="Footer Links"
        description="Customize links shown in the dark navy site footer."
        links={form.footerLinks}
        onChange={(footerLinks) => setForm({ ...form, footerLinks })}
      />
      <LinkListEditor
        title="Social Links"
        description="Add official LinkedIn, Instagram, or X profile URLs (HTTPS)."
        links={form.socialLinks}
        onChange={(socialLinks) => setForm({ ...form, socialLinks })}
      />
    </form>
  );
}
