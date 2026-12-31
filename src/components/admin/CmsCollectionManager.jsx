import { useCallback, useEffect, useMemo, useState } from 'react';
import { FolderOpen, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { cmsAdminFetch } from './cmsApi';

/**
 * Reusable CRUD manager for Blog Posts, Careers, Partners, Testimonials, and FAQs.
 */
export default function CmsCollectionManager({
  token,
  title,
  subtitle,
  endpoint,
  listKey,
  primaryField,
  secondaryField,
  categoryField = '',
  fields,
  emptyDefaults,
  statusOptions = ['draft', 'published'],
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [notice, setNotice] = useState(null);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await cmsAdminFetch(`/admin/cms/${endpoint}`, {}, token);
      setItems(data[listKey] || []);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [endpoint, listKey, token]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!editing) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setEditing(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing]);

  const categories = useMemo(() => {
    if (!categoryField) return [];
    return [...new Set(items.map((x) => String(x[categoryField] || '').trim()).filter(Boolean))];
  }, [categoryField, items]);

  const filtered = items.filter((item) => {
    const q = search.trim().toLowerCase();
    const matchText =
      !q ||
      String(item[primaryField] || '').toLowerCase().includes(q) ||
      String(item[secondaryField] || '').toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchCategory =
      !categoryField ||
      categoryFilter === 'all' ||
      String(item[categoryField] || '').trim() === categoryFilter;
    return matchText && matchStatus && matchCategory;
  });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const payload = { ...editing };
    for (const f of fields) {
      if (f.type === 'csv') {
        payload[f.name] = String(payload[f.name] || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (f.type === 'lines') {
        payload[f.name] = String(payload[f.name] || '')
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (f.type === 'number') {
        payload[f.name] = Number(payload[f.name] || 0);
      }
    }

    try {
      if (editing._id) {
        await cmsAdminFetch(`/admin/cms/${endpoint}/${editing._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        }, token);
        setNotice({ type: 'success', text: 'Record updated in MongoDB.' });
      } else {
        await cmsAdminFetch(`/admin/cms/${endpoint}`, {
          method: 'POST',
          body: JSON.stringify(payload),
        }, token);
        setNotice({ type: 'success', text: 'Record created in MongoDB.' });
      }
      setEditing(null);
      await load();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (item) => {
    setNotice(null);
    const draft = { ...emptyDefaults, ...item };
    for (const f of fields) {
      if (f.type === 'csv' && Array.isArray(draft[f.name])) {
        draft[f.name] = draft[f.name].join(', ');
      } else if (f.type === 'lines' && Array.isArray(draft[f.name])) {
        draft[f.name] = draft[f.name].join('\n');
      }
    }
    setEditing(draft);
  };

  const handleDelete = async (item) => {
    const label = item[primaryField] || 'this record';
    if (!window.confirm(`Delete "${label}" permanently from MongoDB?`)) return;
    try {
      await cmsAdminFetch(`/admin/cms/${endpoint}/${item._id}`, { method: 'DELETE' }, token);
      setNotice({ type: 'success', text: 'Record deleted.' });
      await load();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="cms-card">
      <div className="cms-card-head">
        <div>
          <span className="cms-eyebrow">Website CMS</span>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="cms-btn" onClick={() => { setNotice(null); setEditing({ ...emptyDefaults }); }}>
          <Plus size={16} /> Add New
        </button>
      </div>

      {notice ? <div className={`cms-notice ${notice.type}`} role="alert">{notice.text}</div> : null}

      <div className="cms-toolbar">
        <div className="cms-search-box">
          <Search size={16} />
          <input
            className="cms-input"
            placeholder={`Search ${title.toLowerCase()}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="cms-select"
          style={{ maxWidth: 180 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          {statusOptions.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {categoryField && categories.length > 0 ? (
          <select
            className="cms-select"
            style={{ maxWidth: 190 }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        ) : null}
      </div>

      {loading ? (
        <div className="cms-empty">Loading {title === 'FAQs' ? 'FAQs' : title.toLowerCase()} from MongoDB...</div>
      ) : filtered.length === 0 ? (
        <div className="cms-empty">
          <span className="cms-empty-icon"><FolderOpen size={22} /></span>
          <h4>{items.length === 0 ? `No ${title === 'FAQs' ? 'FAQs' : title.toLowerCase()} yet` : 'No matching records'}</h4>
          <p>
            {items.length === 0
              ? 'We do not show placeholder content. Add your first real record to publish it live.'
              : 'Try clearing your search or filter selections.'}
          </p>
          {items.length === 0 ? (
            <button type="button" className="cms-btn" onClick={() => setEditing({ ...emptyDefaults })}>
              <Plus size={15} /> Add New
            </button>
          ) : null}
        </div>
      ) : (
        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Name / Title</th>
                <th>Details</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item._id}>
                  <td><strong>{item[primaryField]}</strong></td>
                  <td style={{ color: '#5a6078' }}>{String(item[secondaryField] || '—').slice(0, 120)}</td>
                  <td><span className={`cms-badge ${item.status}`}>{item.status}</span></td>
                  <td>
                    <div className="cms-row-actions">
                      <button type="button" className="cms-btn cms-btn-secondary cms-btn-sm" onClick={() => openEdit(item)}>
                        <Pencil size={14} /> Edit
                      </button>
                      <button type="button" className="cms-btn cms-btn-danger cms-btn-sm" onClick={() => handleDelete(item)} aria-label="Delete record">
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

      <div className="cms-table-footer">
        Showing {filtered.length} of {items.length} records
      </div>

      {editing ? (
        <div className="cms-modal-overlay" onClick={(e) => e.target === e.currentTarget && setEditing(null)}>
          <form className="cms-modal" onSubmit={handleSave}>
            <div className="cms-modal-head">
              <h3>{editing._id ? `Edit ${title}` : `New ${title}`}</h3>
              <button type="button" className="cms-btn cms-btn-secondary cms-btn-sm" onClick={() => setEditing(null)} aria-label="Close modal">
                <X size={16} />
              </button>
            </div>

            {fields.map((f) => (
              <div className="cms-field" key={f.name}>
                <label>{f.label}</label>
                {f.type === 'textarea' || f.type === 'lines' ? (
                  <textarea
                    className="cms-textarea"
                    required={f.required}
                    placeholder={f.placeholder || ''}
                    value={editing[f.name] ?? ''}
                    onChange={(e) => setEditing({ ...editing, [f.name]: e.target.value })}
                  />
                ) : f.type === 'select' ? (
                  <select
                    className="cms-select"
                    value={editing[f.name] ?? f.options[0]}
                    onChange={(e) => setEditing({ ...editing, [f.name]: e.target.value })}
                  >
                    {f.options.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : f.type === 'checkbox' ? (
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 500, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(editing[f.name])}
                      onChange={(e) => setEditing({ ...editing, [f.name]: e.target.checked })}
                    />
                    Enabled
                  </label>
                ) : (
                  <input
                    className="cms-input"
                    type={f.type === 'number' ? 'number' : f.type === 'url' ? 'url' : f.type === 'email' ? 'email' : 'text'}
                    required={f.required}
                    placeholder={f.placeholder || ''}
                    value={editing[f.name] ?? ''}
                    onChange={(e) => setEditing({ ...editing, [f.name]: e.target.value })}
                  />
                )}
              </div>
            ))}

            <div className="cms-modal-actions">
              <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" className="cms-btn" disabled={saving}>
                {saving ? 'Saving...' : 'Save Record'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
