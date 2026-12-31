import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { cmsAdminFetch } from './cmsApi';

export default function CmsInquiriesManager({ token }) {
  const [inquiries, setInquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = statusFilter !== 'All' ? `?status=${encodeURIComponent(statusFilter)}` : '';
      const data = await cmsAdminFetch(`/admin/cms/inquiries${q}`, {}, token);
      setInquiries(data.inquiries || []);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, token]);

  useEffect(() => {
    load();
  }, [load]);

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

  return (
    <div className="cms-card">
      <div className="cms-card-head">
        <div>
          <h2>Contact Inquiries</h2>
          <p>Messages submitted from the public Contact Us page.</p>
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

      {notice ? <div className={`cms-notice ${notice.type}`}>{notice.text}</div> : null}

      {loading ? (
        <div className="cms-empty">Loading inquiries...</div>
      ) : inquiries.length === 0 ? (
        <div className="cms-empty">No contact inquiries found.</div>
      ) : (
        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>From</th>
                <th>Subject &amp; Message</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inq) => (
                <tr key={inq._id}>
                  <td>
                    <strong>{inq.name}</strong>
                    <div style={{ fontSize: 12, color: '#5a6078' }}>{inq.email}</div>
                    {inq.phone ? <div style={{ fontSize: 12, color: '#5a6078' }}>{inq.phone}</div> : null}
                  </td>
                  <td>
                    <strong>{inq.subject}</strong>
                    <div style={{ fontSize: 13, color: '#5a6078', marginTop: 4 }}>{inq.message}</div>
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
                      <button type="button" className="cms-btn cms-btn-danger" onClick={() => handleDelete(inq)}>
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
    </div>
  );
}
