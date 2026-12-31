import { useCallback, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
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

  if (loading) return <div className="cms-card"><div className="cms-empty">Loading site settings...</div></div>;

  return (
    <form className="cms-card" onSubmit={handleSave}>
      <div className="cms-card-head">
        <div>
          <h2>Global Site Settings</h2>
          <p>Brand identity, contact details, announcement bar, and default SEO metadata.</p>
        </div>
        <button type="submit" className="cms-btn" disabled={saving}>
          <Save size={15} /> {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {notice ? <div className={`cms-notice ${notice.type}`}>{notice.text}</div> : null}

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
            value={form.logoUrl}
            onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
          />
        </div>
        <div className="cms-field">
          <label>Address</label>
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
        <div className="cms-field">
          <label>Default SEO Description</label>
          <input
            className="cms-input"
            value={form.defaultSeoDescription}
            onChange={(e) => setForm({ ...form, defaultSeoDescription: e.target.value })}
          />
        </div>
      </div>

      <div className="cms-section-box" style={{ marginTop: 10 }}>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600, marginBottom: 10 }}>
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
          <div className="cms-field">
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
          <div className="cms-field">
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
    </form>
  );
}
