import { useState } from 'react';
import { Search, Plus, Trash2 } from 'lucide-react';
import { trackEvent } from '../utils/analytics';
import './Watchlist.css';

function Watchlist({ onViewStock }) {

  const [search, setSearch] = useState('');

  const [stocks, setStocks] = useState([
    {
      name: 'Reliance Industries',
      symbol: 'RELIANCE',
      price: '₹1,420.50',
      change: '+2.45%',
      status: 'positive'
    },
    {
      name: 'Tata Consultancy Services',
      symbol: 'TCS',
      price: '₹3,850.00',
      change: '+1.80%',
      status: 'positive'
    },
    {
      name: 'Infosys',
      symbol: 'INFY',
      price: '₹1,650.00',
      change: '-0.75%',
      status: 'negative'
    },
    {
      name: 'HDFC Bank',
      symbol: 'HDFCBANK',
      price: '₹1,720.00',
      change: '+1.25%',
      status: 'positive'
    }
  ]);

  const availableStocks = [
    {
      name: 'ICICI Bank',
      symbol: 'ICICIBANK',
      price: '₹1,280.00',
      change: '+1.50%',
      status: 'positive'
    },
    {
      name: 'Wipro',
      symbol: 'WIPRO',
      price: '₹290.00',
      change: '-0.60%',
      status: 'negative'
    },
    {
      name: 'ITC',
      symbol: 'ITC',
      price: '₹420.00',
      change: '+0.90%',
      status: 'positive'
    },
    {
      name: 'SBI',
      symbol: 'SBIN',
      price: '₹850.00',
      change: '+1.20%',
      status: 'positive'
    }
  ];

  const addStock = (stock) => {

    const exists = stocks.some(
      item => item.symbol === stock.symbol
    );

    if (!exists) {
      setStocks([...stocks, stock]);
      trackEvent('watchlist_add', { page: 'Watchlist', label: 'stock_added' });
    }

  };

  const removeStock = (symbol) => {

    setStocks(
      stocks.filter(stock => stock.symbol !== symbol)
    );

  };

  const filteredStocks = stocks.filter(stock =>
    stock.name.toLowerCase().includes(search.toLowerCase()) ||
    stock.symbol.toLowerCase().includes(search.toLowerCase())
  );

  return (

    <section className="watchlist-section">

      <div className="watchlist-header">
        <div>
          <h2>My Watchlist</h2>
          <p>Track your favourite stocks</p>
        </div>

        <span className="stock-count">
          {stocks.length} Stocks
        </span>
      </div>

      <div className="watchlist-search">
        <Search size={19} />

        <input
          type="text"
          placeholder="Search stocks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="watchlist-container">

        {filteredStocks.map((stock) => (

          <div className="watchlist-card" key={stock.symbol}>

            <div className="stock-info">
              <h3>{stock.name}</h3>
              <p>{stock.symbol} · NSE</p>
            </div>

            <div className="stock-price">
              <h3>{stock.price}</h3>

              <span className={stock.status}>
                {stock.change}
              </span>
            </div>

            <div className="stock-actions">

              <button
                className="view-btn"
                onClick={() => onViewStock?.(stock)}
              >
                View
              </button>

              <button
                className="remove-btn"
                onClick={() => removeStock(stock.symbol)}
                title="Remove stock"
              >
                <Trash2 size={17} />
              </button>

            </div>

          </div>

        ))}

        {filteredStocks.length === 0 && (
          <p className="empty-message">
            No stocks found.
          </p>
        )}

      </div>

      <div className="available-stocks">

        <h3>Add More Stocks</h3>

        <div className="available-stock-list">

          {availableStocks.map(stock => (

            <div className="available-stock" key={stock.symbol}>

              <div>
                <h4>{stock.name}</h4>
                <p>{stock.symbol}</p>
              </div>

              <button
                onClick={() => addStock(stock)}
                disabled={stocks.some(item => item.symbol === stock.symbol)}
              >
                <Plus size={16} />
                {stocks.some(item => item.symbol === stock.symbol)
                  ? 'Added'
                  : 'Add'}
              </button>

            </div>

          ))}

        </div>

      </div>

    </section>

  );

}

export default Watchlist;