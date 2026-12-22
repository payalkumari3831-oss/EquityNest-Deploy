import { useState } from 'react';
import { MessageSquarePlus, Star, CheckCircle2, AlertCircle } from 'lucide-react';
import { getWebApiBaseUrl, trackEvent } from '../utils/analytics';

const CATEGORIES = [
  'General',
  'Bug Report',
  'Feature Request',
  'AI Assistant',
  'Portfolio',
  'UI/UX',
];

function FeedbackForm({ activePage = 'Help & Support' }) {
  const [category, setCategory] = useState('General');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackState, setFeedbackState] = useState(null); // { type: 'ok' | 'err', text: string }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 5) {
      setFeedbackState({ type: 'err', text: 'Please enter at least 5 characters of feedback.' });
      return;
    }

    const baseUrl = getWebApiBaseUrl();
    if (!baseUrl) {
      setFeedbackState({
        type: 'err',
        text: 'Backend API URL is not configured (set VITE_API_URL in deployment settings or configure it in Admin Dashboard).',
      });
      return;
    }

    setSubmitting(true);
    setFeedbackState(null);

    try {
      const response = await fetch(`${baseUrl}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          rating,
          message: trimmed,
          page: activePage,
          contactEmail: contactEmail.trim(),
          source: 'web',
          isDemo: String(import.meta.env.VITE_PREVIEW_MODE || '').toLowerCase() === 'true',
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Unable to submit feedback.');
      }

      trackEvent('feedback_submitted', { page: activePage, label: category });
      setMessage('');
      setContactEmail('');
      setRating(5);
      setFeedbackState({
        type: 'ok',
        text: data.message || 'Thank you! Your feedback has been saved safely.',
      });
    } catch (err) {
      setFeedbackState({
        type: 'err',
        text: err.message || 'Unable to reach the feedback server right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      style={{
        background: '#FFFFFF',
        border: '1px solid #E4E7F2',
        borderRadius: '18px',
        padding: '26px',
        marginTop: '20px',
        maxWidth: '680px',
        boxShadow: '0 5px 22px rgba(23, 27, 58, 0.04)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
        <MessageSquarePlus size={20} color="#6546C7" />
        <h3 style={{ margin: 0, color: '#171B3A', fontSize: '18px' }}>Share Customer Feedback</h3>
      </div>
      <p style={{ margin: '0 0 18px', color: '#5A6078', fontSize: '13.5px' }}>
        Tell us what works well or what we should improve. Do not include passwords or sensitive financial details.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '14px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
          <label style={{ display: 'grid', gap: '6px', fontSize: '13px', fontWeight: 600, color: '#171B3A' }}>
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1px solid #D6DCF0',
                background: '#F7F8FC',
                color: '#171B3A',
                fontSize: '14px',
              }}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <div style={{ display: 'grid', gap: '6px', fontSize: '13px', fontWeight: 600, color: '#171B3A' }}>
            <span>Experience Rating</span>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center', paddingTop: '6px' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} out of 5`}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '2px',
                  }}
                >
                  <Star
                    size={22}
                    color={star <= rating ? '#6546C7' : '#CBD2E6'}
                    fill={star <= rating ? '#6546C7' : 'none'}
                  />
                </button>
              ))}
              <span style={{ fontSize: '12.5px', color: '#5A6078', marginLeft: '4px' }}>
                {rating} / 5
              </span>
            </div>
          </div>
        </div>

        <label style={{ display: 'grid', gap: '6px', fontSize: '13px', fontWeight: 600, color: '#171B3A' }}>
          Your Feedback
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={1000}
            rows={4}
            required
            placeholder="Describe your experience, bug, or feature suggestion..."
            style={{
              padding: '10px 12px',
              borderRadius: '10px',
              border: '1px solid #D6DCF0',
              background: '#F7F8FC',
              color: '#171B3A',
              fontSize: '14px',
              resize: 'vertical',
              fontFamily: 'inherit',
            }}
          />
          <span style={{ fontSize: '11.5px', color: '#767D96', fontWeight: 400, textAlign: 'right' }}>
            {message.length} / 1000
          </span>
        </label>

        <label style={{ display: 'grid', gap: '6px', fontSize: '13px', fontWeight: 600, color: '#171B3A' }}>
          Optional Contact Email (only if you want a follow-up)
          <input
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            maxLength={120}
            placeholder="name@example.com"
            style={{
              padding: '10px 12px',
              borderRadius: '10px',
              border: '1px solid #D6DCF0',
              background: '#F7F8FC',
              color: '#171B3A',
              fontSize: '14px',
            }}
          />
        </label>

        {feedbackState && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 12px',
              borderRadius: '10px',
              fontSize: '13px',
              background: feedbackState.type === 'ok' ? '#E8F7F1' : '#FEF2F2',
              color: feedbackState.type === 'ok' ? '#0B6E4F' : '#B91C1C',
              border: `1px solid ${feedbackState.type === 'ok' ? '#A7F3D0' : '#FECACA'}`,
            }}
          >
            {feedbackState.type === 'ok' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{feedbackState.text}</span>
          </div>
        )}

        <div>
          <button
            type="submit"
            disabled={submitting}
            style={{
              background: '#6546C7',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '10px',
              padding: '11px 22px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.65 : 1,
            }}
          >
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default FeedbackForm;
