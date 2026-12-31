import { useMemo, useState } from 'react';
import { Briefcase, MapPin, Send, X } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import SeoHead from '../components/SeoHead';
import { useCmsResource } from '../hooks/useCmsResource';
import { getWebApiBaseUrl } from '../utils/analytics';
import './PublicPages.css';

export default function CareersPage() {
  const { data: pageData } = useCmsResource('/cms/pages/careers', { optional: true });
  const { data, loading, error, reload } = useCmsResource('/cms/careers');
  const [department, setDepartment] = useState('All');
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyForm, setApplyForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const jobs = data?.jobs || [];
  const departments = useMemo(
    () => ['All', ...new Set(jobs.map((j) => j.department).filter(Boolean))],
    [jobs]
  );
  const filtered = jobs.filter((j) => department === 'All' || j.department === department);
  const hero = pageData?.page?.hero || {};

  const submitApplication = async (e) => {
    e.preventDefault();
    const base = getWebApiBaseUrl();
    if (!base) {
      setStatusMsg({ type: 'error', text: 'API URL is not configured.' });
      return;
    }
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`${base}/cms/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...applyForm,
          subject: `Career Application: ${selectedJob.title}`,
          source: 'web',
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || 'Unable to submit application.');
      setStatusMsg({ type: 'success', text: 'Application received! Our team will review it in the Admin portal.' });
      setApplyForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <SeoHead
        title={pageData?.page?.seoTitle || 'Careers | INVESQORA'}
        description={pageData?.page?.seoDescription || 'Explore open opportunities at INVESQORA.'}
      />

      <section className="pg-hero">
        <div className="pg-hero-inner">
          <span className="pg-eyebrow">{hero.eyebrow || 'CAREERS'}</span>
          <h1>{hero.heading || 'Build Transparent FinTech With Us'}</h1>
          <p>{hero.subheading || 'Browse open roles published directly via the INVESQORA Admin CMS.'}</p>
        </div>
      </section>

      <section className="pg-section">
        {departments.length > 1 ? (
          <div className="pg-toolbar">
            <select className="pg-select" style={{ maxWidth: 220 }} value={department} onChange={(e) => setDepartment(e.target.value)}>
              {departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        ) : null}

        {loading ? (
          <div className="pg-grid-2"><div className="pg-skeleton" /><div className="pg-skeleton" /></div>
        ) : error ? (
          <div className="pg-state-box">
            <h3>Unable to load openings</h3>
            <p>{error}</p>
            <button type="button" className="pg-btn pg-btn-soft" onClick={reload}>Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="pg-state-box">
            <span className="pg-icon-box"><Briefcase size={22} /></span>
            <h3>No open positions right now</h3>
            <p>
              We do not list placeholder roles. Check back soon or share a general introduction
              via our Contact page.
            </p>
          </div>
        ) : (
          <div className="pg-grid-2">
            {filtered.map((job) => (
              <div className="pg-card" key={job._id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="pg-badge">{job.department}</span>
                  <span className="pg-badge live">{job.employmentType}</span>
                </div>
                <h3>{job.title}</h3>
                <p style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                  <MapPin size={14} /> {job.location}
                </p>
                <p style={{ marginBottom: 18 }}>{job.summary}</p>
                <button
                  type="button"
                  className="pg-btn pg-btn-primary"
                  style={{ padding: '9px 16px', fontSize: 13.5 }}
                  onClick={() => {
                    setSelectedJob(job);
                    setStatusMsg(null);
                  }}
                >
                  View Role &amp; Apply
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {selectedJob ? (
        <div className="pg-modal-overlay">
          <div className="pg-modal">
            <div className="pg-modal-head">
              <div>
                <h3>{selectedJob.title}</h3>
                <span style={{ fontSize: 13, color: '#5a6078' }}>
                  {selectedJob.department} · {selectedJob.location} · {selectedJob.employmentType}
                </span>
              </div>
              <button type="button" className="pg-btn pg-btn-soft" style={{ padding: '8px 10px' }} onClick={() => setSelectedJob(null)}>
                <X size={16} />
              </button>
            </div>

            {selectedJob.summary ? <p style={{ color: '#2b3152', lineHeight: 1.65 }}>{selectedJob.summary}</p> : null}
            {selectedJob.responsibilities?.length > 0 ? (
              <>
                <h4 style={{ color: '#171b3a' }}>Responsibilities</h4>
                <ul className="smd-list">{selectedJob.responsibilities.map((r, i) => <li key={i}>{r}</li>)}</ul>
              </>
            ) : null}
            {selectedJob.requirements?.length > 0 ? (
              <>
                <h4 style={{ color: '#171b3a' }}>Requirements</h4>
                <ul className="smd-list">{selectedJob.requirements.map((r, i) => <li key={i}>{r}</li>)}</ul>
              </>
            ) : null}

            <hr className="smd-hr" />
            <h4 style={{ color: '#171b3a', marginTop: 0 }}>Apply for this Role</h4>
            {statusMsg ? <div className={`pg-alert ${statusMsg.type}`}>{statusMsg.text}</div> : null}

            <form onSubmit={submitApplication}>
              <div className="pg-field">
                <label>Full Name</label>
                <input className="pg-input" required value={applyForm.name} onChange={(e) => setApplyForm({ ...applyForm, name: e.target.value })} />
              </div>
              <div className="pg-grid-2" style={{ gap: 12 }}>
                <div className="pg-field">
                  <label>Email Address</label>
                  <input className="pg-input" type="email" required value={applyForm.email} onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })} />
                </div>
                <div className="pg-field">
                  <label>Phone (Optional)</label>
                  <input className="pg-input" value={applyForm.phone} onChange={(e) => setApplyForm({ ...applyForm, phone: e.target.value })} />
                </div>
              </div>
              <div className="pg-field">
                <label>Note / Portfolio or LinkedIn URL</label>
                <textarea className="pg-textarea" required minLength={10} value={applyForm.message} onChange={(e) => setApplyForm({ ...applyForm, message: e.target.value })} />
              </div>
              <button type="submit" className="pg-btn pg-btn-primary" disabled={submitting}>
                <Send size={15} /> {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </PublicLayout>
  );
}
