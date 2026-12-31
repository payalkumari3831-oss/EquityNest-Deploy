import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F7F8FC',
          color: '#171B3A',
          fontWeight: 600,
        }}
      >
        Verifying session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F7F8FC',
          padding: '24px',
        }}
      >
        <div
          style={{
            maxWidth: '460px',
            background: '#FFFFFF',
            borderRadius: '18px',
            padding: '36px',
            textAlign: 'center',
            boxShadow: '0 12px 32px rgba(23, 27, 58, 0.08)',
            border: '1px solid #EEE9FA',
          }}
        >
          <ShieldAlert size={42} color="#6546C7" style={{ marginBottom: '12px' }} />
          <h2 style={{ color: '#171B3A', margin: '0 0 8px' }}>Administrator Access Required</h2>
          <p style={{ color: '#5A6078', margin: '0 0 24px', lineHeight: 1.6 }}>
            Your account does not have permission to open the INVESQORA Admin &amp; CMS portal.
          </p>
          <Link
            to="/app"
            style={{
              display: 'inline-block',
              background: '#6546C7',
              color: '#FFFFFF',
              padding: '10px 22px',
              borderRadius: '10px',
              textDecoration: 'none',
              fontWeight: 600,
            }}
          >
            Back to Platform
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
