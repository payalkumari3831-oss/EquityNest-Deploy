import { useState } from 'react';
import { Search, ArrowDownLeft, ArrowUpRight, Filter } from 'lucide-react';

function ManageTransactions() {

  const [transactions] = useState([
    {
      id: 'TXN1001',
      user: 'Payal Kumari',
      stock: 'Reliance Industries',
      symbol: 'RELIANCE',
      type: 'Buy',
      quantity: 10,
      price: 1450,
      date: '23 Nov 2026',
      status: 'Completed'
    },
    {
      id: 'TXN1002',
      user: 'Rahul Sharma',
      stock: 'TCS',
      symbol: 'TCS',
      type: 'Sell',
      quantity: 5,
      price: 3200,
      date: '22 Nov 2026',
      status: 'Completed'
    },
    {
      id: 'TXN1003',
      user: 'Priya Kumar',
      stock: 'Infosys',
      symbol: 'INFY',
      type: 'Buy',
      quantity: 15,
      price: 1850,
      date: '21 Nov 2026',
      status: 'Pending'
    },
    {
      id: 'TXN1004',
      user: 'Arun Kumar',
      stock: 'HDFC Bank',
      symbol: 'HDFCBANK',
      type: 'Buy',
      quantity: 8,
      price: 1650,
      date: '20 Nov 2026',
      status: 'Completed'
    },
    {
      id: 'TXN1005',
      user: 'Sneha R',
      stock: 'ICICI Bank',
      symbol: 'ICICIBANK',
      type: 'Sell',
      quantity: 4,
      price: 1250,
      date: '19 Nov 2026',
      status: 'Failed'
    }
  ]);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredTransactions = transactions.filter(transaction => {

    const matchesSearch =
      transaction.id.toLowerCase().includes(search.toLowerCase()) ||
      transaction.user.toLowerCase().includes(search.toLowerCase()) ||
      transaction.stock.toLowerCase().includes(search.toLowerCase());

    const matchesType =
      typeFilter === 'All' || transaction.type === typeFilter;

    const matchesStatus =
      statusFilter === 'All' || transaction.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  const totalTransactions = transactions.length;

  const completedTransactions = transactions.filter(
    t => t.status === 'Completed'
  ).length;

  const pendingTransactions = transactions.filter(
    t => t.status === 'Pending'
  ).length;

  const failedTransactions = transactions.filter(
    t => t.status === 'Failed'
  ).length;

  const totalVolume = transactions.reduce(
    (total, t) => total + (t.quantity * t.price),
    0
  );

  return (

    <div className="admin-dashboard">

      {/* Header */}

      <div className="admin-header">
        <div>
          <h1>Manage Transactions</h1>
          <p>Monitor and track all platform transactions.</p>
        </div>
      </div>

      {/* Statistics */}

      <div className="transaction-stats-grid">

        <div className="transaction-stat-card">
          <span>Total Transactions</span>
          <h2>{totalTransactions}</h2>
          <p>All recorded transactions</p>
        </div>

        <div className="transaction-stat-card">
          <span>Completed</span>
          <h2>{completedTransactions}</h2>
          <p>Successfully processed</p>
        </div>

        <div className="transaction-stat-card">
          <span>Pending</span>
          <h2>{pendingTransactions}</h2>
          <p>Awaiting processing</p>
        </div>

        <div className="transaction-stat-card">
          <span>Failed</span>
          <h2>{failedTransactions}</h2>
          <p>Unsuccessful transactions</p>
        </div>

      </div>

      {/* Transaction Volume */}

      <div className="admin-section-card transaction-volume-card">
        <span>Total Transaction Volume</span>
        <h2>
          ₹{totalVolume.toLocaleString('en-IN')}
        </h2>
        <p>Combined value of sample transaction records</p>
      </div>

      {/* Transaction Table */}

      <div className="admin-section-card">

        <h2>Transaction History</h2>

        {/* Search and Filters */}

        <div className="transaction-filters">

          <div className="stock-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search ID, investor or stock..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="transaction-filter-select">
            <Filter size={17} />

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Types</option>
              <option value="Buy">Buy</option>
              <option value="Sell">Sell</option>
            </select>
          </div>

          <select
            className="transaction-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>

        </div>

        {/* Table */}

        <div className="stock-table-wrapper">

          <table className="transaction-table">

            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Investor</th>
                <th>Stock</th>
                <th>Type</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {filteredTransactions.map(transaction => (

                <tr key={transaction.id}>

                  <td>{transaction.id}</td>

                  <td>{transaction.user}</td>

                  <td>
                    <strong>{transaction.symbol}</strong>
                    <br />
                    <small>{transaction.stock}</small>
                  </td>

                  <td>
                    <span className={`transaction-type ${transaction.type.toLowerCase()}`}>
                      {transaction.type === 'Buy'
                        ? <ArrowDownLeft size={14} />
                        : <ArrowUpRight size={14} />
                      }
                      {transaction.type}
                    </span>
                  </td>

                  <td>{transaction.quantity}</td>

                  <td>₹{transaction.price.toLocaleString('en-IN')}</td>

                  <td>
                    <strong>
                      ₹{(transaction.quantity * transaction.price).toLocaleString('en-IN')}
                    </strong>
                  </td>

                  <td>{transaction.date}</td>

                  <td>
                    <span className={`transaction-status ${transaction.status.toLowerCase()}`}>
                      {transaction.status}
                    </span>
                  </td>

                </tr>

              ))}

              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="9" className="no-transactions">
                    No transactions found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default ManageTransactions;