import React from 'react';
import { trackEvent } from '../utils/analytics';

class WebErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    trackEvent('client_error', {
      page: 'ReactErrorBoundary',
      errorMessage: error?.message || 'React render crash',
      fatal: true,
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#F7F8FC',
            padding: '24px',
            fontFamily: "'Segoe UI', Roboto, sans-serif",
          }}
        >
          <div
            style={{
              maxWidth: '460px',
              background: '#FFFFFF',
              border: '1px solid #E4E7F2',
              borderRadius: '16px',
              padding: '28px',
              textAlign: 'center',
              boxShadow: '0 8px 24px rgba(23, 27, 58, 0.08)',
            }}
          >
            <h2 style={{ color: '#171B3A', margin: '0 0 10px' }}>Something went wrong</h2>
            <p style={{ color: '#5A6078', fontSize: '14px', lineHeight: 1.6, margin: '0 0 18px' }}>
              An unexpected error occurred. The error details have been recorded (without sensitive account data).
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                background: '#6546C7',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 20px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Reload EquityNest
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default WebErrorBoundary;
