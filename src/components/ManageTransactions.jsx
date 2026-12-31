
import { useCallback, useEffect, useState } from 'react';
import { cmsAdminFetch } from './admin/cmsApi';

import {
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  Filter,
  IndianRupee,
  Activity,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  Download,
  X,
  Check,
  Ban
} from 'lucide-react';

import './ManageTransactions.css';

function ManageTransactions() {

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const data = await cmsAdminFetch('/admin/transactions');
      setTransactions(
        (data.transactions || []).map((t) => ({
          id: t.id,
          user: t.userName || 'Investor',
          stock: t.name || t.symbol,
          symbol: t.symbol,
          type: t.type === 'SELL' ? 'Sell' : 'Buy',
          quantity: Number(t.quantity) || 0,
          price: Number(t.price) || 0,
          date: t.date || (t.createdAt ? new Date(t.createdAt).toLocaleDateString('en-IN') : '—'),
          status: t.status || 'Pending'
        }))
      );
    } catch (err) {
      setApiError(err.message || 'Unable to load transactions from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Statistics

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

  const totalVolume = transactions
    .filter(t => t.status === 'Completed')
    .reduce((total, t) => total + t.quantity * t.price, 0);

  // Search and Filters

  const filteredTransactions = transactions.filter(transaction => {

    const searchValue = search.toLowerCase();

    const matchesSearch =
      transaction.id.toLowerCase().includes(searchValue) ||
      transaction.user.toLowerCase().includes(searchValue) ||
      transaction.stock.toLowerCase().includes(searchValue) ||
      transaction.symbol.toLowerCase().includes(searchValue);

    const matchesType =
      typeFilter === 'All' || transaction.type === typeFilter;

    const matchesStatus =
      statusFilter === 'All' || transaction.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  // Approve or Reject Pending Transaction
  // This updates demo data only. It does not execute a real trade.

  const updateStatus = async (id, newStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to mark this transaction as ${newStatus}?`
    );
    if (!confirmed) return;

    setApiError('');
    try {
      await cmsAdminFetch(`/admin/transactions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });
      setSelectedTransaction(null);
      await loadTransactions();
    } catch (err) {
      setApiError(err.message || 'Unable to update transaction status.');
    }
  };

  // Export CSV

  const exportTransactions = () => {

    const headers = [
      'Transaction ID',
      'Investor',
      'Stock',
      'Symbol',
      'Type',
      'Quantity',
      'Price',
      'Total',
      'Date',
      'Status'
    ];

    const rows = filteredTransactions.map(t => [
      t.id,
      t.user,
      t.stock,
      t.symbol,
      t.type,
      t.quantity,
      t.price,
      t.quantity * t.price,
      t.date,
      t.status
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'INVESQORA_Transactions.csv';
    link.click();

    URL.revokeObjectURL(url);
  };

  return (

    <div className="manage-transactions">

      {/* Header */}

      <div className="transaction-header">
        {apiError ? (
          <div className="cms-notice error" role="alert" style={{ width: '100%' }}>
            {apiError}
          </div>
        ) : null}
        {loading ? (
          <div style={{ fontSize: 13, color: '#5a6078' }}>Syncing transactions with MongoDB...</div>
        ) : null}

        <div>
          <span className="transaction-eyebrow">
            ADMINISTRATION / TRANSACTIONS
          </span>

          <h1>Manage Transactions</h1>

          <p>
            Monitor, review and manage platform transactions.
          </p>
        </div>

        <button
          className="transaction-export-btn"
          onClick={exportTransactions}
        >
          <Download size={18} />
          Export Report
        </button>

      </div>

      {/* Statistics */}

      <div className="transaction-stats-grid">

        <div className="transaction-stat-card">

          <div className="transaction-stat-top">
            <span>Total Transactions</span>
            <Activity />
          </div>

          <h2>{totalTransactions}</h2>

          <p>All recorded transactions</p>

        </div>

        <div className="transaction-stat-card">

          <div className="transaction-stat-top">
            <span>Completed</span>
            <CheckCircle />
          </div>

          <h2>{completedTransactions}</h2>

          <p>Successfully processed</p>

        </div>

        <div className="transaction-stat-card">

          <div className="transaction-stat-top">
            <span>Pending</span>
            <Clock />
          </div>

          <h2>{pendingTransactions}</h2>

          <p>Awaiting review</p>

        </div>

        <div className="transaction-stat-card">

          <div className="transaction-stat-top">
            <span>Failed</span>
            <XCircle />
          </div>

          <h2>{failedTransactions}</h2>

          <p>Unsuccessful transactions</p>

        </div>

      </div>

      {/* Transaction Volume */}

      <div className="transaction-volume-card">

        <div className="volume-icon">
          <IndianRupee size={25} />
        </div>

        <div>
          <span>Completed Transaction Volume</span>

          <h2>
            ₹{totalVolume.toLocaleString('en-IN')}
          </h2>

          <p>
            Combined value of completed sample transactions
          </p>
        </div>

      </div>

      {/* Transaction History */}

      <div className="transaction-table-card">

        <div className="transaction-table-heading">

          <div>
            <h2>Transaction History</h2>

            <p>
              Review and monitor investor activity.
            </p>
          </div>

        </div>

        {/* Search and Filters */}

        <div className="transaction-toolbar">

          <div className="transaction-search">

            <Search size={18} />

            <input
              type="text"
              placeholder="Search ID, investor or stock..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

          </div>

          <div className="transaction-select">

            <Filter size={17} />

            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
            >
              <option value="All">All Types</option>
              <option value="Buy">Buy</option>
              <option value="Sell">Sell</option>
            </select>

          </div>

          <select
            className="transaction-status-select"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>

        </div>

        {/* Table */}

        <div className="transaction-table-wrapper">

          <table className="transaction-table">

            <thead>

              <tr>
                <th>TRANSACTION ID</th>
                <th>INVESTOR</th>
                <th>STOCK</th>
                <th>TYPE</th>
                <th>QUANTITY</th>
                <th>PRICE</th>
                <th>TOTAL</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>

            </thead>

            <tbody>

              {filteredTransactions.map(transaction => (

                <tr key={transaction.id}>

                  <td>
                    <strong className="transaction-id">
                      {transaction.id}
                    </strong>
                  </td>

                  <td>{transaction.user}</td>

                  <td>
                    <strong>{transaction.symbol}</strong>
                    <small className="transaction-stock-name">
                      {transaction.stock}
                    </small>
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

                  <td>
                    ₹{transaction.price.toLocaleString('en-IN')}
                  </td>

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

                  <td>

                    <button
                      className="transaction-view-btn"
                      title="View Details"
                      onClick={() => setSelectedTransaction(transaction)}
                    >
                      <Eye size={17} />
                    </button>

                  </td>

                </tr>

              ))}

              {filteredTransactions.length === 0 && (

                <tr>
                  <td colSpan="10" className="no-transactions">
                    No transactions found.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

        <div className="transaction-footer">
          Showing {filteredTransactions.length} of {totalTransactions} transactions
        </div>

      </div>

      {/* Transaction Details Modal */}

      {selectedTransaction && (

        <div className="transaction-modal-overlay">

          <div className="transaction-modal">

            <div className="transaction-modal-heading">

              <div>
                <h2>Transaction Details</h2>
                <p>Complete transaction information</p>
              </div>

              <button onClick={() => setSelectedTransaction(null)}>
                <X size={20} />
              </button>

            </div>

            <div className="transaction-detail-id">
              {selectedTransaction.id}
            </div>

            <div className="transaction-detail-grid">

              <div>
                <span>Investor</span>
                <strong>{selectedTransaction.user}</strong>
              </div>

              <div>
                <span>Stock</span>
                <strong>{selectedTransaction.stock}</strong>
              </div>

              <div>
                <span>Symbol</span>
                <strong>{selectedTransaction.symbol}</strong>
              </div>

              <div>
                <span>Transaction Type</span>
                <strong>{selectedTransaction.type}</strong>
              </div>

              <div>
                <span>Quantity</span>
                <strong>{selectedTransaction.quantity}</strong>
              </div>

              <div>
                <span>Price Per Share</span>
                <strong>
                  ₹{selectedTransaction.price.toLocaleString('en-IN')}
                </strong>
              </div>

              <div>
                <span>Total Amount</span>
                <strong>
                  ₹{(
                    selectedTransaction.quantity *
                    selectedTransaction.price
                  ).toLocaleString('en-IN')}
                </strong>
              </div>

              <div>
                <span>Transaction Date</span>
                <strong>{selectedTransaction.date}</strong>
              </div>

            </div>

            <div className="transaction-detail-status">
              <span>Current Status</span>

              <span className={`transaction-status ${selectedTransaction.status.toLowerCase()}`}>
                {selectedTransaction.status}
              </span>
            </div>

            {selectedTransaction.status === 'Pending' && (

              <div className="transaction-modal-actions">

                <button
                  className="transaction-approve-btn"
                  onClick={() => updateStatus(
                    selectedTransaction.id,
                    'Completed'
                  )}
                >
                  <Check size={17} />
                  Approve
                </button>

                <button
                  className="transaction-reject-btn"
                  onClick={() => updateStatus(
                    selectedTransaction.id,
                    'Failed'
                  )}
                >
                  <Ban size={17} />
                  Reject
                </button>

              </div>

            )}

            <button
              className="transaction-close-btn"
              onClick={() => setSelectedTransaction(null)}
            >
              Close
            </button>

          </div>

        </div>

      )}

    </div>

  );

}

export default ManageTransactions;
