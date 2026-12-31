import { useCallback, useEffect, useState } from 'react';
import { Copy, Image as ImageIcon, Link2, Save, Search, Trash2, UploadCloud } from 'lucide-react';
import { cmsAdminFetch } from './cmsApi';

export default function CmsMediaLibrary({ token }) {
  const [assets, setAssets] = useState([]);
  const [cloudinaryConfigured, setCloudinaryConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [altDrafts, setAltDrafts] = useState({});
  const [notice, setNotice] = useState(null);
  const [externalUrl, setExternalUrl] = useState('');
  const [externalName, setExternalName] = useState('');
  const [altText, setAltText] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await cmsAdminFetch('/admin/cms/media', {}, token);
      const list = data.assets || [];
      setAssets(list);
      setCloudinaryConfigured(Boolean(data.cloudinaryConfigured));
      const drafts = {};
      list.forEach((a) => { drafts[a._id] = a.altText || ''; });
      setAltDrafts(drafts);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = assets.filter((a) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      String(a.originalName || '').toLowerCase().includes(q) ||
      String(a.altText || '').toLowerCase().includes(q) ||
      String(a.provider || '').toLowerCase().includes(q)
    );
  });

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setNotice(null);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('altText', altText);
    fd.append('folder', 'invesqora/cms');
    try {
      await cmsAdminFetch('/admin/cms/media/upload', { method: 'POST', body: fd }, token);
      setAltText('');
      setNotice({ type: 'success', text: 'Image uploaded to Cloudinary and saved to MongoDB.' });
      await load();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleExternalAdd = async (e) => {
    e.preventDefault();
    setNotice(null);
    try {
      await cmsAdminFetch('/admin/cms/media/external', {
        method: 'POST',
        body: JSON.stringify({
          secureUrl: externalUrl.trim(),
          originalName: externalName.trim() || 'External image',
          altText: altText.trim(),
        }),
      }, token);
      setExternalUrl('');
      setExternalName('');
      setAltText('');
      setNotice({ type: 'success', text: 'External HTTPS image saved to Media Library.' });
      await load();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const saveAltText = async (id) => {
    try {
      const nextAlt = String(altDrafts[id] || '').trim();
      await cmsAdminFetch(`/admin/cms/media/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ altText: nextAlt }),
      }, token);
      setAssets((prev) => prev.map((a) => (a._id === id ? { ...a, altText: nextAlt } : a)));
      setNotice({ type: 'success', text: 'Alt text updated.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleDelete = async (asset) => {
    if (!window.confirm(`Delete "${asset.originalName || asset.publicId}" from Media Library?`)) return;
    try {
      await cmsAdminFetch(`/admin/cms/media/${asset._id}`, { method: 'DELETE' }, token);
      setAssets((prev) => prev.filter((a) => a._id !== asset._id));
      setNotice({ type: 'success', text: 'Media asset deleted.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const copyUrl = (url) => {
    if (!navigator.clipboard?.writeText) {
      setNotice({ type: 'error', text: 'Clipboard access is unavailable in this browser. Copy the URL manually.' });
      return;
    }
    navigator.clipboard
      .writeText(url)
      .then(() => setNotice({ type: 'success', text: 'Image URL copied to clipboard.' }))
      .catch(() => setNotice({ type: 'error', text: 'Unable to copy URL. Check browser clipboard permissions.' }));
  };

  return (
    <div className="cms-card">
      <div className="cms-card-head">
        <div>
          <span className="cms-eyebrow">Website CMS</span>
          <h2>Media Library</h2>
          <p>Upload PNG, JPEG, or WebP assets (max 5 MB) via Cloudinary, or register external HTTPS URLs.</p>
        </div>
        <span className={`cms-badge ${cloudinaryConfigured ? 'published' : 'draft'}`}>
          {cloudinaryConfigured ? 'Cloudinary Connected' : 'Fallback Mode (External URLs)'}
        </span>
      </div>

      {!cloudinaryConfigured ? (
        <div className="cms-notice info">
          Cloudinary credentials are not configured on the backend yet. Add{' '}
          <code>CLOUDINARY_CLOUD_NAME</code>, <code>CLOUDINARY_API_KEY</code>, and{' '}
          <code>CLOUDINARY_API_SECRET</code> in Render later to enable direct file uploads.
          You can register external HTTPS image URLs below right now.
        </div>
      ) : null}

      {notice ? <div className={`cms-notice ${notice.type}`} role="alert">{notice.text}</div> : null}

      <div className="cms-grid-2" style={{ marginBottom: 20 }}>
        <div className="cms-section-box" style={{ marginBottom: 0 }}>
          <strong style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, color: '#171b3a' }}>
            <UploadCloud size={16} color="#6546C7" /> Upload to Cloudinary
          </strong>
          <div className="cms-field">
            <label>Alt Text (Optional)</label>
            <input
              className="cms-input"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Describe the image for accessibility"
            />
          </div>
          <label className="cms-btn" style={{ display: 'inline-flex', opacity: uploading ? 0.6 : 1 }}>
            <UploadCloud size={15} /> {uploading ? 'Uploading...' : 'Choose PNG / JPG / WebP'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              disabled={uploading}
              onChange={handleUpload}
            />
          </label>
          <div className="cms-field-hint">SVG uploads are blocked for security. Maximum size: 5 MB.</div>
        </div>

        <form className="cms-section-box" style={{ marginBottom: 0 }} onSubmit={handleExternalAdd}>
          <strong style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, color: '#171b3a' }}>
            <Link2 size={16} color="#6546C7" /> Save External HTTPS Image URL
          </strong>
          <div className="cms-field">
            <label>HTTPS Image URL</label>
            <input
              className="cms-input"
              type="url"
              required
              placeholder="https://example.com/banner.png"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
            />
          </div>
          <div className="cms-field">
            <label>Label</label>
            <input
              className="cms-input"
              placeholder="Homepage Hero Banner"
              value={externalName}
              onChange={(e) => setExternalName(e.target.value)}
            />
          </div>
          <button type="submit" className="cms-btn cms-btn-secondary">Save URL</button>
        </form>
      </div>

      <div className="cms-toolbar">
        <div className="cms-search-box">
          <Search size={16} />
          <input
            className="cms-input"
            placeholder="Search by label, alt text, or provider..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="cms-empty">Loading media assets from MongoDB...</div>
      ) : filtered.length === 0 ? (
        <div className="cms-empty">
          <span className="cms-empty-icon"><ImageIcon size={22} /></span>
          <h4>{assets.length === 0 ? 'No media assets saved yet' : 'No matching assets'}</h4>
          <p>Register an HTTPS image URL above (or upload a PNG/JPEG/WebP once Cloudinary is connected).</p>
        </div>
      ) : (
        <div className="cms-media-grid">
          {filtered.map((asset) => (
            <div className="cms-media-card" key={asset._id}>
              <img src={asset.secureUrl} alt={asset.altText || asset.originalName || 'CMS asset'} />
              <div className="cms-media-body">
                <div>
                  <div className="cms-media-name">{asset.originalName || asset.publicId}</div>
                  <div style={{ margin: '6px 0 8px' }}>
                    <span className="cms-badge investor">{asset.provider}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                    <input
                      className="cms-input"
                      style={{ padding: '5px 8px', fontSize: 12 }}
                      placeholder="Alt text..."
                      value={altDrafts[asset._id] ?? ''}
                      onChange={(e) => setAltDrafts((prev) => ({ ...prev, [asset._id]: e.target.value }))}
                    />
                    <button type="button" className="cms-btn cms-btn-secondary cms-btn-sm" title="Save alt text" onClick={() => saveAltText(asset._id)}>
                      <Save size={12} />
                    </button>
                  </div>
                </div>
                <div className="cms-row-actions">
                  <button type="button" className="cms-btn cms-btn-secondary cms-btn-sm" onClick={() => copyUrl(asset.secureUrl)}>
                    <Copy size={13} /> Copy URL
                  </button>
                  <button type="button" className="cms-btn cms-btn-danger cms-btn-sm" onClick={() => handleDelete(asset)} aria-label="Delete asset">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="cms-table-footer">
        Showing {filtered.length} of {assets.length} assets
      </div>
    </div>
  );
}
