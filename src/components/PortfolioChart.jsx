import { useState } from 'react';
import './PortfolioChart.css';

function PortfolioChart({ isSampleData = true }) {

  const [activeFilter, setActiveFilter] = useState('1Y');

  const chartData = {
    '1W': {
      value: '₹1,18,000.00',
      growth: '+2.5%',
      points: 'M0 190 L100 170 L200 180 L300 130 L400 145 L500 90 L600 100 L700 65'
    },
    '1M': {
      value: '₹1,20,000.00',
      growth: '+5.2%',
      points: 'M0 190 L100 180 L200 145 L300 160 L400 110 L500 120 L600 70 L700 55'
    },
    '1Y': {
      value: '₹1,25,000.00',
      growth: '+12.5%',
      points: 'M0 190 L100 160 L200 175 L300 110 L400 130 L500 75 L600 95 L700 35'
    },
    'ALL': {
      value: '₹1,30,000.00',
      growth: '+18.5%',
      points: 'M0 210 L100 190 L200 160 L300 175 L400 110 L500 90 L600 65 L700 25'
    }
  };

  const currentData = chartData[activeFilter];

  const chartPath = `${currentData.points} L700 250 L0 250 Z`;

  return (
    <section className="portfolio-chart">

      <div className="chart-header">
        <div>
          <div className="chart-title-row">
            <h2>Portfolio Performance</h2>
            {isSampleData ? (
              <span className="chart-sample-badge" title="Illustrative figures shown until live portfolio history is connected">
                Sample Data
              </span>
            ) : null}
          </div>
          <p>Track your investment growth over time</p>
        </div>

        <div className="chart-filters">
          {['1W', '1M', '1Y', 'ALL'].map((filter) => (
            <button
              key={filter}
              className={activeFilter === filter ? 'active' : ''}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-summary">
        <h1>{currentData.value}</h1>
        <span>{currentData.growth} ↑</span>
        <p>Total portfolio value</p>
      </div>

      <div className="chart-container">

        <div className="chart-values">
          <span>₹1.5L</span>
          <span>₹1.2L</span>
          <span>₹90K</span>
          <span>₹60K</span>
          <span>₹30K</span>
        </div>

        <svg
          viewBox="-4 0 708 254"
          preserveAspectRatio="none"
          className="chart-svg"
          role="img"
          aria-label={`Portfolio performance chart for ${activeFilter}`}
        >

          <defs>
            <linearGradient
              id="chartGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#7950ed" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#7950ed" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path
            d={chartPath}
            fill="url(#chartGradient)"
          />

          <path
            d={currentData.points}
            fill="none"
            stroke="#7950ed"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

        </svg>

      </div>

      <div className="chart-months">
        <span>Jan</span>
        <span>Feb</span>
        <span>Mar</span>
        <span>Apr</span>
        <span>May</span>
        <span>Jun</span>
        <span>Jul</span>
        <span>Aug</span>
      </div>

    </section>
  );
}

export default PortfolioChart;