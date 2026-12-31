import { useCallback, useEffect, useState } from 'react';
import {
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  IndianRupee,
  Activity,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  Download,
  X,
  Check,
  Ban,
  ReceiptText,
} from 'lucide-react';
import { cmsAdminFetch } from './admin/cmsApi';
import './ManageTransactions.css';

function csvCell(value) {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function ManageTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedTransaction, setSelectedTransaction] = useState(null);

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
          status: t.status || 'Pending',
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

  useEffect(() => {
    if (!selectedTransaction) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedTransaction(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedTransaction]);

  const totalTransactions = transactions.length;
  const completedTransactions = transactions.filter((t) => t.status === 'Completed').length;
  const pendingTransactions = transactions.filter((t) => t.status === 'Pending').length;
  const failedTransactions = transactions.filter((t) => t.status === 'Failed').length;
  const totalVolume = transactions
    .filter((t) => t.status === 'Completed')
    .reduce((total, t) => total + t.quantity * t.price, 0);

  const filteredTransactions = transactions.filter((transaction) => {
    const searchValue = search.trim().toLowerCase();
    const matchesSearch =
      !searchValue ||
      transaction.id.toLowerCase().includes(searchValue) ||
      transaction.user.toLowerCase().includes(searchValue) ||
      transaction.stock.toLowerCase().includes(searchValue) ||
      transaction.symbol.toLowerCase().includes(searchValue);
    const matchesType = typeFilter === 'All' || transaction.type === typeFilter;
    const matchesStatus = statusFilter === 'All' || transaction.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const updateStatus = async (id, newStatus) => {
    if (!window.confirm(`Are you sure you want to mark this transaction as ${newStatus}?`)) {
      return;
    }
    setApiError('');
    try {
      await cmsAdminFetch(`/admin/transactions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setSelectedTransaction(null);
      await loadTransactions();
    } catch (err) {
      setApiError(err.message || 'Unable to update transaction status.');
    }
  };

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
      'Status',
    ];
    const rows = filteredTransactions.map((t) => [
      t.id,
      t.user,
      t.stock,
      t.symbol,
      t.type,
      t.quantity,
      t.price,
      t.quantity * t.price,
      t.date,
      t.status,
    ]);
    const csv = [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'INVESQORA_Transactions.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="manage-transactions">
      <div className="transaction-header">
        <div>
          <span className="cms-eyebrow">Operations / Transactions</span>
          <h2>Manage Transactions</h2>
          <p>Monitor, review, and approve platform transactions stored in MongoDB.</p>
        </div>

        <button
          type="button"
          className="cms-btn"
          onClick={exportTransactions}
          disabled={filteredTransactions.length === 0}
        >
          <Download size={16} /> Export Report
        </button>
      </div>

      {apiError ? (
        <div className="cms-notice error" role="alert">
          {apiError}
        </div>
      ) : null}

      <div className="transaction-stats-grid">
        <div className="transaction-stat-card">
          <div className="transaction-stat-top">
            <span>Total Transactions</span>
            <Activity size={18} />
          </div>
          <h2>{loading ? '—' : totalTransactions}</h2>
          <p>All recorded transactions</p>
        </div>

        <div className="transaction-stat-card">
          <div className="transaction-stat-top">
            <span>Completed</span>
            <CheckCircle size={18} />
          </div>
          <h2>{loading ? '—' : completedTransactions}</h2>
          <p>Successfully processed</p>
        </div>

        <div className="transaction-stat-card">
          <div className="transaction-stat-top">
            <span>Pending</span>
            <Clock size={18} />
          </div>
          <h2>{loading ? '—' : pendingTransactions}</h2>
          <p>Awaiting review</p>
        </div>

        <div className="transaction-stat-card">
          <div className="transaction-stat-top">
            <span>Failed</span>
            <XCircle size={18} />
          </div>
          <h2>{loading ? '—' : failedTransactions}</h2>
          <p>Rejected or failed</p>
        </div>
      </div>

      <div className="transaction-volume-card">
        <div className="volume-icon">
          <IndianRupee size={24} />
        </div>
        <div>
          <span>Completed Transaction Volume</span>
          <h2>₹{totalVolume.toLocaleString('en-IN')}</h2>
          <p>Combined value of completed MongoDB transactions</p>
        </div>
      </div>

      <div className="cms-card">
        <div className="cms-card-head">
          <div>
            <h2>Transaction History</h2>
            <p>Review, filter, and audit investor buy/sell activity.</p>
          </div>
        </div>

        <div className="cms-toolbar">
          <div className="cms-search-box">
            <Search size={16} />
            <input
              type="text"
              className="cms-input"
              placeholder="Search ID, investor, or stock..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="cms-select"
            style={{ maxWidth: 160 }}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All Types</option>
            <option value="Buy">Buy</option>
            <option value="Sell">Sell</option>
          </select>

          <select
            className="cms-select"
            style={{ maxWidth: 170 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>
        </div>

        {loading ? (
          <div className="cms-empty">Syncing transactions with MongoDB...</div>
        ) : filteredTransactions.length === 0 ? (
          <div className="cms-empty">
            <span className="cms-empty-icon"><ReceiptText size={22} /></span>
            <h4>No transactions recorded yet</h4>
            <p>Investor buy and sell transactions will appear here once submitted.</p>
          </div>
        ) : (
          <div className="cms-table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Investor</th>
                  <th>Stock</th>
                  <th>Type</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((t) => (
                  <tr key={t.id}>
                    <td><span className="user-id-chip">{t.id.slice(-8).toUpperCase()}</span></td>
                    <td>{t.user}</td>
                    <td>
                      <strong>{t.symbol}</strong>
                      <div style={{ fontSize: 12, color: '#5a6078' }}>{t.stock}</div>
                    </td>
                    <td>
                      <span className={`cms-badge ${t.type === 'Buy' ? 'active' : 'inactive'}`}>
                        {t.type === 'Buy' ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
                        {t.type}
                      </span>
                    </td>
                    <td>{t.quantity}</td>
                    <td>₹{t.price.toLocaleString('en-IN')}</td>
                    <td><strong>₹{(t.quantity * t.price).toLocaleString('en-IN')}</strong></td>
                    <td>{t.date}</td>
                    <td>
                      <span className={`cms-badge ${t.status.toLowerCase()}`}>{t.status}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="cms-btn cms-btn-secondary cms-btn-sm"
                        title="View details"
                        onClick={() => setSelectedTransaction(t)}
                      >
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="cms-table-footer">
          Showing {filteredTransactions.length} of {totalTransactions} transactions
        </div>
      </div>

      {selectedTransaction ? (
        <div className="cms-modal-overlay" onClick={(e) => e.target === e.currentTarget && setSelectedTransaction(null)}>
          <div className="cms-modal cms-modal-sm">
            <div className="cms-modal-head">
              <h3>Transaction Details</h3>
              <button type="button" className="cms-btn cms-btn-secondary cms-btn-sm" onClick={() => setSelectedTransaction(null)} aria-label="Close modal">
                <X size={16} />
              </button>
            </div>

            <div className="transaction-detail-id">{selectedTransaction.id}</div>

            <div className="transaction-detail-grid">
              <div><span>Investor</span><strong>{selectedTransaction.user}</strong></div>
              <div><span>Stock</span><strong>{selectedTransaction.stock}</strong></div>
              <div><span>Symbol</span><strong>{selectedTransaction.symbol}</strong></div>
              <div><span>Type</span><strong>{selectedTransaction.type}</strong></div>
              <div><span>Quantity</span><strong>{selectedTransaction.quantity}</strong></div>
              <div><span>Price / Share</span><strong>₹{selectedTransaction.price.toLocaleString('en-IN')}</strong></div>
              <div><span>Total Amount</span><strong>₹{(selectedTransaction.quantity * selectedTransaction.price).toLocaleString('en-IN')}</strong></div>
              <div><span>Date</span><strong>{selectedTransaction.date}</strong></div>
            </div>

            <div className="transaction-detail-status">
              <span>Current Status</span>
              <span className={`cms-badge ${selectedTransaction.status.toLowerCase()}`}>
                {selectedTransaction.status}
              </span>
            </div>

            <div className="cms-modal-actions">
              {selectedTransaction.status === 'Pending' ? (
                <>
                  <button
                    type="button"
                    className="cms-btn"
                    onClick={() => updateStatus(selectedTransaction.id, 'Completed')}
                  >
                    <Check size={15} /> Approve
                  </button>
                  <button
                    type="button"
                    className="cms-btn cms-btn-danger"
                    onClick={() => updateStatus(selectedTransaction.id, 'Failed')}
                  >
                    <Ban size={15} /> Reject
                  </button>
                </>
              ) : null}
              <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setSelectedTransaction(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default ManageTransactions;
