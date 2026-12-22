import { useEffect, useState } from 'react';
import './App.css';
import FeedbackForm from './components/FeedbackForm';
import { trackEvent, trackPageView } from './utils/analytics';

import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import LandingPage from './components/LandingPage';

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

function App() {

  const [activePage, setActivePage] = useState('Home');
  const [selectedStock, setSelectedStock] = useState(null);

  useEffect(() => {
    trackPageView(activePage);
  }, [activePage]);

  // HOME PAGE
  if (activePage === 'Home') {
    return (
      <LandingPage
        onGetStarted={() => {
          trackEvent('landing_cta_click', { page: 'Home', label: 'get_started' });
          setActivePage('Login');
        }}
      />
    );
  }

  // LOGIN PAGE
  if (activePage === 'Login') {
    return (
      <div className="auth-container">

        <Login
          onLoginSuccess={(user) => {
            console.log('Logged in user:', user);
            setActivePage('Dashboard');
          }}
        />

        <p>
          Don't have an account?

          <button onClick={() => setActivePage('Register')}>
            Register
          </button>
        </p>

      </div>
    );
  }

  // REGISTER PAGE
  if (activePage === 'Register') {
    return (
      <div className="auth-container">

        <Register
          onRegisterSuccess={() => setActivePage('Login')}
        />

        <p>
          Already have an account?

          <button onClick={() => setActivePage('Login')}>
            Login
          </button>
        </p>

      </div>
    );
  }

  // DASHBOARD PAGES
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
        return <AdminDashboard onNavigate={setActivePage} />;

      case 'Manage Users':
        return <ManageUsers />;

      case 'Manage Stocks':
        return <ManageStocks />;

      case 'Manage Transactions':
        return <ManageTransactions />;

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
        return (
          <Watchlist
            onViewStock={(stock) => setSelectedStock(stock)}
          />
        );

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
            <p>Welcome to EquityNest support. Share your feedback or report an issue below.</p>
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
        activePage={activePage}
        setActivePage={(page) => {
          setActivePage(page);
          setSelectedStock(null);
        }}
      />

      <main className="main-content">

        <Topbar activePage={activePage} />

        <div className="dashboard-content">

          {selectedStock ? (
            <StockDetails
              stock={selectedStock}
              onBack={() => setSelectedStock(null)}
            />
          ) : (
            renderPage()
          )}

        </div>

      </main>

    </div>
  );
}

export default App;