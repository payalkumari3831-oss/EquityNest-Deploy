import { useState } from 'react';
import './MarketOverview.css';

function MarketOverview() {

  const [marketData] = useState([
    {
      name: 'NIFTY 50',
      value: 26150.00,
      change: 125.50,
      percentage: 0.48,
      status: 'up',
      description: 'National Stock Exchange',
    },
    {
      name: 'SENSEX',
      value: 85450.00,
      change: 320.75,
      percentage: 0.38,
      status: 'up',
      description: 'Bombay Stock Exchange',
    },
    {
      name: 'BANK NIFTY',
      value: 58250.00,
      change: -85.20,
      percentage: -0.15,
      status: 'down',
      description: 'Banking Index',
    },
    {
      name: 'NIFTY IT',
      value: 40100.00,
      change: 110.50,
      percentage: 1.10,
      status: 'up',
      description: 'Information Technology',
    },
  ]);

  const [selectedMarket, setSelectedMarket] = useState(null);

  const formatNumber = (number) =>
    number.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <section className="market-overview">

      <div className="market-heading">

        <div>
          <h2>Market Overview</h2>
          <p>Track today's market performance</p>
        </div>

        <span className="market-live">
          ● Sample Market Data
        </span>

      </div>

      <div className="market-cards">

        {marketData.map((market, index) => (

          <div
            className="market-card"
            key={index}
            onClick={() =>
              setSelectedMarket(
                selectedMarket === index ? null : index
              )
            }
            style={{ cursor: 'pointer' }}
          >

            <h3>{market.name}</h3>

            <h2>
              {formatNumber(market.value)}
            </h2>

            <div className={`market-change ${market.status}`}>

              <span>
                {market.status === 'up' ? '▲' : '▼'}
              </span>

              {formatNumber(Math.abs(market.change))}
              {' '}({market.percentage > 0 ? '+' : ''}
              {market.percentage}%)

            </div>

            <p style={{
              fontSize: '12px',
              color: '#888',
              marginTop: '8px'
            }}>
              {market.description}
            </p>

            {selectedMarket === index && (

              <div style={{
                marginTop: '12px',
                padding: '10px',
                background: '#f5f2ff',
                borderRadius: '8px'
              }}>

                <p>
                  Index: <strong>{market.name}</strong>
                </p>

                <p>
                  Current Value: <strong>{formatNumber(market.value)}</strong>
                </p>

                <p>
                  Daily Change: <strong>{market.percentage}%</strong>
                </p>

              </div>

            )}

          </div>

        ))}

      </div>

      <p style={{
        fontSize: '12px',
        color: '#999',
        marginTop: '15px'
      }}>
        * Illustrative sample values. Not connected to live stock market data.
      </p>

    </section>
  );
}

export default MarketOverview;