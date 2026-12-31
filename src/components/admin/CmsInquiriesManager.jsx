import { useCallback, useEffect, useState } from 'react';
import { Download, Inbox, Save, Search, Trash2 } from 'lucide-react';
import { cmsAdminFetch } from './cmsApi';

function csvCell(value) {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export default function CmsInquiriesManager({ token }) {
  const [inquiries, setInquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [notesDraft, setNotesDraft] = useState({});
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = statusFilter !== 'All' ? `?status=${encodeURIComponent(statusFilter)}` : '';
      const data = await cmsAdminFetch(`/admin/cms/inquiries${q}`, {}, token);
      const list = data.inquiries || [];
      setInquiries(list);
      const notes = {};
      list.forEach((x) => { notes[x._id] = x.adminNotes || ''; });
      setNotesDraft(notes);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, token]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = inquiries.filter((inq) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      String(inq.name || '').toLowerCase().includes(q) ||
      String(inq.email || '').toLowerCase().includes(q) ||
      String(inq.subject || '').toLowerCase().includes(q) ||
      String(inq.message || '').toLowerCase().includes(q)
    );
  });

  const updateStatus = async (id, status) => {
    try {
      await cmsAdminFetch(`/admin/cms/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }, token);
      setInquiries((prev) => prev.map((x) => (x._id === id ? { ...x, status } : x)));
      setNotice({ type: 'success', text: `Inquiry marked as ${status}.` });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const saveNotes = async (id) => {
    try {
      const adminNotes = String(notesDraft[id] || '').trim();
      await cmsAdminFetch(`/admin/cms/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ adminNotes }),
      }, token);
      setInquiries((prev) => prev.map((x) => (x._id === id ? { ...x, adminNotes } : x)));
      setNotice({ type: 'success', text: 'Internal admin notes saved.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleDelete = async (inq) => {
    if (!window.confirm(`Delete inquiry from "${inq.name}" permanently?`)) return;
    try {
      await cmsAdminFetch(`/admin/cms/inquiries/${inq._id}`, { method: 'DELETE' }, token);
      setInquiries((prev) => prev.filter((x) => x._id !== inq._id));
      setNotice({ type: 'success', text: 'Inquiry deleted.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const exportCsv = () => {
    const headers = ['Date', 'Source', 'Name', 'Email', 'Phone', 'Subject', 'Message', 'Status', 'Admin Notes'];
    const rows = filtered.map((x) => [
      x.createdAt ? new Date(x.createdAt).toLocaleDateString('en-IN') : '',
      x.source || 'web',
      x.name,
      x.email,
      x.phone || '',
      x.subject,
      x.message,
      x.status,
      x.adminNotes || '',
    ]);
    const csv = [headers, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'INVESQORA_Inquiries.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="cms-card">
      <div className="cms-card-head">
        <div>
          <span className="cms-eyebrow">Website CMS</span>
          <h2>Contact Inquiries &amp; Applications</h2>
          <p>Messages and career applications submitted from the public Contact and Careers pages.</p>
        </div>
        <button type="button" className="cms-btn cms-btn-secondary" onClick={exportCsv} disabled={filtered.length === 0}>
          <Download size={15} /> Export CSV
        </button>
      </div>

      {notice ? <div className={`cms-notice ${notice.type}`} role="alert">{notice.text}</div> : null}

      <div className="cms-toolbar">
        <div className="cms-search-box">
          <Search size={16} />
          <input
            className="cms-input"
            placeholder="Search name, email, subject, or message..."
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
          <option value="All">All Statuses</option>
          <option value="New">New</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {loading ? (
        <div className="cms-empty">Loading inquiries from MongoDB...</div>
      ) : filtered.length === 0 ? (
        <div className="cms-empty">
          <span className="cms-empty-icon"><Inbox size={22} /></span>
          <h4>{inquiries.length === 0 ? 'No inquiries received yet' : 'No matching inquiries'}</h4>
          <p>Messages from /contact and job applications from /careers will appear here automatically.</p>
        </div>
      ) : (
        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>From &amp; Date</th>
                <th>Subject, Message &amp; Notes</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((inq) => (
                <tr key={inq._id}>
                  <td>
                    <strong>{inq.name}</strong>
                    <div style={{ fontSize: 12, color: '#5a6078' }}>{inq.email}</div>
                    {inq.phone ? <div style={{ fontSize: 12, color: '#5a6078' }}>{inq.phone}</div> : null}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                      <span className={`cms-badge ${inq.source === 'mobile' ? 'mobile' : 'web'}`}>
                        {inq.source || 'web'}
                      </span>
                      <span style={{ fontSize: 11.5, color: '#5a6078' }}>
                        {inq.createdAt ? new Date(inq.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                      </span>
                    </div>
                  </td>
                  <td style={{ minWidth: 260 }}>
                    <strong>{inq.subject}</strong>
                    <div style={{ fontSize: 13, color: '#5a6078', margin: '4px 0 8px', lineHeight: 1.45 }}>{inq.message}</div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <input
                        className="cms-input"
                        style={{ padding: '6px 9px', fontSize: 12.5 }}
                        placeholder="Add internal admin note..."
                        value={notesDraft[inq._id] ?? ''}
                        onChange={(e) => setNotesDraft((prev) => ({ ...prev, [inq._id]: e.target.value }))}
                      />
                      <button type="button" className="cms-btn cms-btn-secondary cms-btn-sm" title="Save notes" onClick={() => saveNotes(inq._id)}>
                        <Save size={13} />
                      </button>
                    </div>
                  </td>
                  <td>
                    <span className={`cms-badge ${String(inq.status).toLowerCase().replace(/\s+/g, '-')}`}>
                      {inq.status}
                    </span>
                  </td>
                  <td>
                    <div className="cms-row-actions">
                      <select
                        className="cms-select"
                        style={{ width: 130, padding: '6px 8px' }}
                        value={inq.status}
                        onChange={(e) => updateStatus(inq._id, e.target.value)}
                      >
                        <option value="New">New</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                      <button type="button" className="cms-btn cms-btn-danger cms-btn-sm" onClick={() => handleDelete(inq)} aria-label="Delete inquiry">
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
        Showing {filtered.length} of {inquiries.length} inquiries
      </div>
    </div>
  );
}
