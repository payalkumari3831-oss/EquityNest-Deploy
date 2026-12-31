import {
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  BrainCircuit,
  Wallet,
  PieChart,
  GraduationCap
} from 'lucide-react';

import './LandingPage.css';

function LandingPage({ onGetStarted, embedded = false }) {

  return (
    <div className="landing-page">

      {/* NAVBAR */}
      {!embedded && (
      <nav className="landing-navbar">

        <h2 className="landing-logo">
          INVES<span>QORA</span>
        </h2>

        <div className="landing-nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <button
          className="landing-login"
          onClick={onGetStarted}
        >
          Login
        </button>

      </nav>
      )}


      {/* HERO SECTION */}
      <section className="hero-section" id="home">

        <div className="hero-content">

          <span className="hero-tag">
            AI-POWERED FINTECH PLATFORM
          </span>

          <h1>
            Invest Beyond
            <br />
            the <span>Ordinary.</span>
          </h1>

          <p>
            Take control of your financial future with
            intelligent investment tools, portfolio tracking
            and AI-powered insights.
          </p>

          <button
            className="hero-button"
            onClick={onGetStarted}
          >
            Get Started <ArrowRight size={20} />
          </button>

          <div className="hero-trust">
            <ShieldCheck size={18} />
            Smart tools for smarter investment decisions
          </div>

        </div>

        <div className="hero-visual">

          <div className="investment-card">

            <div className="investment-card-top">
              <span>Portfolio Overview</span>
              <TrendingUp size={22} />
            </div>

            <h2>₹2,45,000</h2>

            <p className="growth-text">
              +12.8% Portfolio Growth
            </p>

            <div className="chart-bars">
              {[45, 65, 55, 80, 60, 90, 75, 100].map(
                (height, index) => (
                  <div
                    key={index}
                    className="chart-bar"
                    style={{ height: `${height}%` }}
                  />
                )
              )}
            </div>

            <div className="chart-labels">
              <span>Jan</span>
              <span>Mar</span>
              <span>May</span>
              <span>Jul</span>
            </div>

          </div>

        </div>

      </section>


      {/* FEATURES */}
      <section className="features-section" id="features">

        <div className="section-heading">
          <span>OUR FEATURES</span>
          <h2>Everything You Need to Invest Better</h2>
          <p>
            Powerful tools to help you understand,
            manage and grow your investments.
          </p>
        </div>

        <div className="features-grid">

          <div className="feature-card">
            <div className="feature-icon">
              <PieChart />
            </div>
            <h3>Portfolio Management</h3>
            <p>
              Track your investments and monitor
              your portfolio performance.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <BrainCircuit />
            </div>
            <h3>AI Investment Assistant</h3>
            <p>
              Get intelligent investment insights
              and assistance through AI.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Wallet />
            </div>
            <h3>SIP Calculator</h3>
            <p>
              Calculate potential returns and
              plan your monthly investments.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <TrendingUp />
            </div>
            <h3>Market Overview</h3>
            <p>
              Explore stock market movements
              and monitor market trends.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <GraduationCap />
            </div>
            <h3>Investment Learning</h3>
            <p>
              Learn investment concepts and
              improve your financial knowledge.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <ShieldCheck />
            </div>
            <h3>Secure Management</h3>
            <p>
              Manage your account and investment
              activities through one platform.
            </p>
          </div>

        </div>

      </section>


      {/* ABOUT */}
      <section className="about-section" id="about">

        <div>
          <span>WHY INVESQORA?</span>

          <h2>
            Your Financial Journey,
            <br />
            Our Smart Solutions.
          </h2>

          <p>
            INVESQORA brings investment tracking,
            market information, learning resources
            and intelligent assistance together
            in one platform.
          </p>

          <button
            className="hero-button"
            onClick={onGetStarted}
          >
            Explore Platform <ArrowRight size={18} />
          </button>
        </div>

      </section>


      {/* FOOTER */}
      {!embedded && (
      <footer className="landing-footer">

        <h2>
          INVES<span>QORA</span>
        </h2>

        <p>
          Invest Beyond the Ordinary.
        </p>

        <p className="copyright">
          © 2026 INVESQORA. All Rights Reserved.
        </p>

      </footer>
      )}

    </div>
  );
}

export default LandingPage;