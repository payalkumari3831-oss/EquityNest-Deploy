import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import './App.css';
import FeedbackForm from './components/FeedbackForm';
import { trackEvent, trackPageView } from './utils/analytics';
import { useAuth } from './context/AuthContext';

import PublicLayout from './components/PublicLayout';
import ProtectedRoute from './components/ProtectedRoute';
import SeoHead from './components/SeoHead';

import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import LandingPage from './components/LandingPage';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import BlogPage from './pages/BlogPage';
import BlogDetailPage from './pages/BlogDetailPage';
import CareersPage from './pages/CareersPage';
import ContactPage from './pages/ContactPage';
import PartnersPage from './pages/PartnersPage';
import TestimonialsPage from './pages/TestimonialsPage';
import FaqsPage from './pages/FaqsPage';
import LegalPage from './pages/LegalPage';

import Login from './components/Login';
import Register from './components/Register';

import PortfolioChart from './components/PortfolioChart';
import AssetAllocation from './components/AssetAllocation';
import RecentTransactions from './components/RecentTransactions';
import MarketOverview from './components/MarketOverview';

import Watchlist from './components/Watchlist';
import StockDetails from './components/StockDetails';

import AdminDashboard from './components/AdminDashboard';
import ManageUsers from './components/ManageUsers';
import ManageStocks from './components/ManageStocks';
import ManageTransactions from './components/ManageTransactions';

import AIAssistant from './components/AIAssistant';
import SIPCalculator from './components/SIPCalculator';
import LearningJourney from './components/LearningJourney';

function AppShell({ initialPage = 'Dashboard', adminOnlyMode = false }) {
  const navigate = useNavigate();
  const { logout, isAdmin } = useAuth();
  const [activePage, setActivePage] = useState(initialPage);
  const [selectedStock, setSelectedStock] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setActivePage(initialPage);
    setSelectedStock(null);
    setMobileMenuOpen(false);
  }, [initialPage]);

  useEffect(() => {
    trackPageView(activePage);
  }, [activePage]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleSelectPage = (page) => {
    setMobileMenuOpen(false);
    if (page === 'Admin Dashboard' && !isAdmin) {
      navigate('/admin');
      return;
    }
    setActivePage(page);
    setSelectedStock(null);
  };

  const renderPage = () => {
    switch (activePage) {
      case 'Dashboard':
        return (
          <>
            <PortfolioChart />
            <AssetAllocation />
            <RecentTransactions />
            <MarketOverview />
          </>
        );
      case 'Admin Dashboard':
        return isAdmin ? <AdminDashboard onNavigate={handleSelectPage} /> : <Navigate to="/app" replace />;
      case 'Manage Users':
        return isAdmin ? <ManageUsers /> : <Navigate to="/app" replace />;
      case 'Manage Stocks':
        return isAdmin ? <ManageStocks /> : <Navigate to="/app" replace />;
      case 'Manage Transactions':
        return isAdmin ? <ManageTransactions /> : <Navigate to="/app" replace />;
      case 'Markets':
        return (
          <div className="page-content">
            <h2>Market Overview</h2>
            <p>Explore the latest market trends and stock performance.</p>
            <MarketOverview />
          </div>
        );
      case 'My Portfolio':
        return (
          <div className="page-content">
            <h2>My Portfolio</h2>
            <p>Track your investments and portfolio performance.</p>
            <PortfolioChart />
            <AssetAllocation />
          </div>
        );
      case 'Watchlist':
        return <Watchlist onViewStock={(stock) => setSelectedStock(stock)} />;
      case 'Transactions':
        return (
          <div className="page-content">
            <h2>Transactions</h2>
            <p>View your recent buying and selling activities.</p>
            <RecentTransactions />
          </div>
        );
      case 'AI Assistant':
        return <AIAssistant />;
      case 'SIP Calculator':
        return <SIPCalculator />;
      case 'Investment Learning':
        return <LearningJourney />;
      case 'Settings':
        return (
          <div className="page-content">
            <h2>Settings</h2>
            <p>Manage your account preferences.</p>
          </div>
        );
      case 'Help & Support':
        return (
          <div className="page-content">
            <h2>Help & Support</h2>
            <p>Welcome to INVESQORA support. Share your feedback or report an issue below.</p>
            <FeedbackForm activePage="Help & Support" />
          </div>
        );
      default:
        return <h2>Page not found</h2>;
    }
  };

  return (
    <div className="app-container">
      <Sidebar
        activePage={adminOnlyMode && activePage === 'Dashboard' ? 'Admin Dashboard' : activePage}
        setActivePage={handleSelectPage}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onGoPublic={() => {
          setMobileMenuOpen(false);
          navigate('/');
        }}
        onLogout={() => {
          setMobileMenuOpen(false);
          logout();
          navigate('/');
        }}
      />

      <main className="main-content">
        <Topbar
          activePage={activePage}
          menuOpen={mobileMenuOpen}
          onToggleMenu={() => setMobileMenuOpen((prev) => !prev)}
        />
        <div className="dashboard-content">
          {selectedStock ? (
            <StockDetails stock={selectedStock} onBack={() => setSelectedStock(null)} />
          ) : (
            renderPage()
          )}
        </div>
      </main>
    </div>
  );
}

function LoginRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const target = location.state?.from || '/app';

  return (
    <div className="auth-container">
      <SeoHead title="Login | INVESQORA" description="Sign in to your INVESQORA account." />
      <Login
        onLoginSuccess={(user) => {
          if (user?.role === 'admin' && target === '/app') {
            navigate('/admin', { replace: true });
          } else {
            navigate(target, { replace: true });
          }
        }}
      />
      <p>
        Don&apos;t have an account?{' '}
        <button type="button" onClick={() => navigate('/register')}>
          Register
        </button>
      </p>
      <p>
        <button type="button" onClick={() => navigate('/')}>
          Back to Home
        </button>
      </p>
    </div>
  );
}

function RegisterRoute() {
  const navigate = useNavigate();

  return (
    <div className="auth-container">
      <SeoHead title="Register | INVESQORA" description="Create your INVESQORA account." />
      <Register onRegisterSuccess={() => navigate('/login', { replace: true })} />
      <p>
        Already have an account?{' '}
        <button type="button" onClick={() => navigate('/login')}>
          Login
        </button>
      </p>
    </div>
  );
}

function HomeRoute() {
  const navigate = useNavigate();
  return (
    <PublicLayout>
      <SeoHead
        title="INVESQORA – Invest Beyond the Ordinary"
        description="AI-Powered Investment Platform. Track. Analyze. Grow."
      />
      <LandingPage
        embedded
        onGetStarted={() => {
          trackEvent('landing_cta_click', { page: 'Home', label: 'get_started' });
          navigate('/login');
        }}
      />
    </PublicLayout>
  );
}

function App() {
  const location = useLocation();

  useEffect(() => {
    trackPageView(location.pathname);
  }, [location.pathname]);

  return (
    <Routes>
      {/* 10 Dynamic Public Website Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/blog" element={<BlogPage />} />
      <Route path="/blog/:slug" element={<BlogDetailPage />} />
      <Route path="/careers" element={<CareersPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/partners" element={<PartnersPage />} />
      <Route path="/testimonials" element={<TestimonialsPage />} />
      <Route path="/faqs" element={<FaqsPage />} />
      <Route path="/legal" element={<LegalPage initialTab="privacy" />} />
      <Route path="/privacy" element={<LegalPage initialTab="privacy" />} />
      <Route path="/terms" element={<LegalPage initialTab="terms" />} />

      {/* Authentication */}
      <Route path="/login" element={<LoginRoute />} />
      <Route path="/register" element={<RegisterRoute />} />

      {/* Existing Investor Platform (All features intact) */}
      <Route path="/app/*" element={<AppShell initialPage="Dashboard" />} />

      {/* Protected Admin & CMS Portal */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute requireAdmin>
            <AppShell initialPage="Admin Dashboard" adminOnlyMode />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
