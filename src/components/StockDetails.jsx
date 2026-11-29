import './StockDetails.css';
import StockPerformanceChart from './StockPerformanceChart';

function StockDetails({ stock, onBack }) {

  if (!stock) {
    return <p>Select a stock to view details.</p>;
  }

  return (
    <section className="stock-details">

      {/* Stock Header */}
      <div className="stock-details-header">

        <div>
          <h2>{stock.name}</h2>
          <p>{stock.symbol} · NSE</p>
        </div>

        <button
          className="back-button"
          onClick={onBack}
        >
          ← Back to Watchlist
        </button>

      </div>

      {/* Stock Price */}
      <div className="stock-price-card">

        <p>Current Market Price</p>

        <h1>{stock.price}</h1>

        <span className={stock.status}>
          {stock.change}
        </span>

      </div>

      {/* Interactive Stock Performance Chart */}
      <StockPerformanceChart />

      {/* Stock Statistics */}
      <div className="stock-stats">

        <div className="stock-stat-card">
          <p>52 Week High</p>
          <h3>₹4,250.00</h3>
        </div>

        <div className="stock-stat-card">
          <p>52 Week Low</p>
          <h3>₹1,250.00</h3>
        </div>

        <div className="stock-stat-card">
          <p>Exchange</p>
          <h3>NSE</h3>
        </div>

      </div>

      {/* Stock Actions */}
      <div className="stock-actions">

        <button className="buy-stock">
          Buy Stock
        </button>

        <button className="sell-stock">
          Sell Stock
        </button>

      </div>

    </section>
  );
}

export default StockDetails;