import { useCallback, useEffect, useState } from 'react';
import { Copy, Link2, Trash2, UploadCloud } from 'lucide-react';
import { cmsAdminFetch } from './cmsApi';

export default function CmsMediaLibrary({ token }) {
  const [assets, setAssets] = useState([]);
  const [cloudinaryConfigured, setCloudinaryConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [externalUrl, setExternalUrl] = useState('');
  const [externalName, setExternalName] = useState('');
  const [altText, setAltText] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await cmsAdminFetch('/admin/cms/media', {}, token);
      setAssets(data.assets || []);
      setCloudinaryConfigured(Boolean(data.cloudinaryConfigured));
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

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
    navigator.clipboard?.writeText(url).then(() => {
      setNotice({ type: 'success', text: 'Image URL copied to clipboard.' });
    });
  };

  return (
    <div className="cms-card">
      <div className="cms-card-head">
        <div>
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
          You can register HTTPS image URLs below right now.
        </div>
      ) : null}

      {notice ? <div className={`cms-notice ${notice.type}`}>{notice.text}</div> : null}

      <div className="cms-grid-2" style={{ marginBottom: 20 }}>
        <div className="cms-section-box">
          <strong style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
            <UploadCloud size={16} color="#6546C7" /> Upload to Cloudinary
          </strong>
          <div className="cms-field">
            <label>Alt Text (Optional)</label>
            <input
              className="cms-input"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Describe the image"
            />
          </div>
          <label className="cms-btn" style={{ display: 'inline-flex', opacity: uploading ? 0.6 : 1 }}>
            {uploading ? 'Uploading...' : 'Choose PNG / JPG / WebP'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              disabled={uploading}
              onChange={handleUpload}
            />
          </label>
        </div>

        <form className="cms-section-box" onSubmit={handleExternalAdd}>
          <strong style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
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

      {loading ? (
        <div className="cms-empty">Loading media assets...</div>
      ) : assets.length === 0 ? (
        <div className="cms-empty">No media assets saved yet.</div>
      ) : (
        <div className="cms-media-grid">
          {assets.map((asset) => (
            <div className="cms-media-card" key={asset._id}>
              <img src={asset.secureUrl} alt={asset.altText || asset.originalName || 'CMS asset'} />
              <div className="cms-media-body">
                <div className="cms-media-name">{asset.originalName || asset.publicId}</div>
                <div style={{ fontSize: 11.5, color: '#5a6078', margin: '4px 0 10px' }}>
                  {asset.provider}
                </div>
                <div className="cms-row-actions">
                  <button type="button" className="cms-btn cms-btn-secondary" onClick={() => copyUrl(asset.secureUrl)}>
                    <Copy size={13} /> Copy URL
                  </button>
                  <button type="button" className="cms-btn cms-btn-danger" onClick={() => handleDelete(asset)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
