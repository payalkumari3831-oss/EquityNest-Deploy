import { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import SeoHead from '../components/SeoHead';
import { useCmsResource } from '../hooks/useCmsResource';
import { getWebApiBaseUrl } from '../utils/analytics';
import './PublicPages.css';

export default function ContactPage() {
  const { data: pageData } = useCmsResource('/cms/pages/contact', { optional: true });
  const { data: settingsData } = useCmsResource('/cms/settings', { optional: true });
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  const hero = pageData?.page?.hero || {};
  const settings = settingsData?.settings || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    const base = getWebApiBaseUrl();
    if (!base) {
      setAlert({ type: 'error', text: 'Backend API URL is not configured.' });
      return;
    }
    setSubmitting(true);
    setAlert(null);
    try {
      const res = await fetch(`${base}/cms/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, source: 'web' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || 'Unable to send inquiry right now.');
      setAlert({
        type: 'success',
        text: json.message || 'Thank you! Your inquiry has been saved for the INVESQORA team.',
      });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setAlert({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <SeoHead
        title={pageData?.page?.seoTitle || 'Contact Us | INVESQORA'}
        description={pageData?.page?.seoDescription || 'Reach out to the INVESQORA team for support, feedback, or partnerships.'}
      />

      <section className="pg-hero">
        <div className="pg-hero-inner">
          <span className="pg-eyebrow">{hero.eyebrow || 'CONTACT US'}</span>
          <h1>{hero.heading || "We'd Love to Hear From You"}</h1>
          <p>
            {hero.subheading ||
              'Questions about the platform, feedback, or partnership inquiries — send us a message directly.'}
          </p>
        </div>
      </section>

      <section className="pg-section">
        <div className="pg-grid-2">
          <div className="pg-card">
            <h2 style={{ color: '#171b3a', marginTop: 0 }}>Send an Inquiry</h2>
            <p style={{ marginBottom: 20 }}>
              Messages are stored safely in MongoDB and reviewed inside the Admin CMS portal.
              Never include passwords or sensitive financial credentials.
            </p>

            {alert ? <div className={`pg-alert ${alert.type}`} role="alert">{alert.text}</div> : null}

            <form onSubmit={handleSubmit}>
              <div className="pg-field">
                <label>Full Name</label>
                <input
                  className="pg-input"
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                />
              </div>
              <div className="pg-grid-2" style={{ gap: 12 }}>
                <div className="pg-field">
                  <label>Email Address</label>
                  <input
                    className="pg-input"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>
                <div className="pg-field">
                  <label>Phone (Optional)</label>
                  <input
                    className="pg-input"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 ..."
                  />
                </div>
              </div>
              <div className="pg-field">
                <label>Subject</label>
                <input
                  className="pg-input"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="General Inquiry / Partnership / Support"
                />
              </div>
              <div className="pg-field">
                <label>Message</label>
                <textarea
                  className="pg-textarea"
                  required
                  minLength={10}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How can we help?"
                />
              </div>
              <button type="submit" className="pg-btn pg-btn-primary" disabled={submitting}>
                <Send size={16} /> {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="pg-card">
              <span className="pg-icon-box"><Mail size={22} /></span>
              <h3>Email Support</h3>
              <p>
                {settings.supportEmail ||
                  'Official support email will appear here once configured in Admin Site Settings.'}
              </p>
            </div>
            <div className="pg-card">
              <span className="pg-icon-box"><Phone size={22} /></span>
              <h3>Phone</h3>
              <p>{settings.phone || 'Contact phone number can be configured in Admin Site Settings.'}</p>
            </div>
            <div className="pg-card">
              <span className="pg-icon-box"><MapPin size={22} /></span>
              <h3>Location</h3>
              <p>{settings.address || 'Office location can be configured in Admin Site Settings.'}</p>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
