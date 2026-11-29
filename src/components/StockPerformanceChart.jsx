import { useState } from 'react';
import './StockPerformanceChart.css';

function StockPerformanceChart() {

  const [period, setPeriod] = useState('1M');

  const data = {
    '1D': [30, 45, 35, 60, 50, 75, 65, 90],
    '1W': [40, 55, 45, 70, 60, 85, 75, 95],
    '1M': [25, 40, 35, 65, 50, 80, 70, 95],
    '6M': [35, 50, 40, 70, 60, 85, 75, 100],
    '1Y': [20, 45, 35, 60, 50, 75, 65, 95]
  };

  const points = data[period]
    .map((value, index) => `${index * 100},${120 - value}`)
    .join(' ');

  return (
    <section className="performance-section">

      <div className="performance-heading">
        <div>
          <h2>Stock Performance</h2>
          <p>Track stock price movements</p>
        </div>

        <div className="period-buttons">
          {Object.keys(data).map((item) => (
            <button
              key={item}
              className={period === item ? 'active' : ''}
              onClick={() => setPeriod(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="performance-chart">
        <svg viewBox="0 0 700 140" preserveAspectRatio="none">
          <polyline
            points={points}
            fill="none"
            stroke="#7138c8"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="performance-info">
        <div>
          <p>Highest Price</p>
          <h3>₹4,250.00</h3>
        </div>

        <div>
          <p>Lowest Price</p>
          <h3>₹1,250.00</h3>
        </div>

        <div>
          <p>Selected Period</p>
          <h3>{period}</h3>
        </div>
      </div>

    </section>
  );
}

export default StockPerformanceChart;