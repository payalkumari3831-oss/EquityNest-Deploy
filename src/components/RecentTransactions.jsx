import { useState, useEffect } from 'react';
import { trackEvent } from '../utils/analytics';
import './RecentTransactions.css';

const initialTransactions = [
  {
    id: 1,
    name: 'Reliance Industries',
    type: 'Buy',
    date: '22 Nov 2026',
    amount: 5000,
    status: 'Completed',
  },
  {
    id: 2,
    name: 'Tata Consultancy',
    type: 'Sell',
    date: '21 Nov 2026',
    amount: 8500,
    status: 'Completed',
  },
  {
    id: 3,
    name: 'HDFC Bank',
    type: 'Buy',
    date: '20 Nov 2026',
    amount: 3000,
    status: 'Pending',
  },
  {
    id: 4,
    name: 'Infosys',
    type: 'Buy',
    date: '19 Nov 2026',
    amount: 4500,
    status: 'Completed',
  },
];

function RecentTransactions() {

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('equitynest_transactions');
      return saved ? JSON.parse(saved) : initialTransactions;
    } catch {
      return initialTransactions;
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const [newTransaction, setNewTransaction] = useState({
    name: '',
    type: 'Buy',
    date: '',
    amount: '',
  });

  // Save transactions automatically
  useEffect(() => {
    localStorage.setItem(
      'equitynest_transactions',
      JSON.stringify(transactions)
    );
  }, [transactions]);

  // Handle input changes
  const handleChange = (e) => {
    setNewTransaction({
      ...newTransaction,
      [e.target.name]: e.target.value,
    });
  };

  // Add transaction
  const addTransaction = (e) => {
    e.preventDefault();

    if (
      !newTransaction.name.trim() ||
      !newTransaction.date ||
      !newTransaction.amount ||
      Number(newTransaction.amount) <= 0
    ) {
      alert('Please enter valid transaction details.');
      return;
    }

    const formattedDate = new Date(
      newTransaction.date + 'T00:00:00'
    ).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const transaction = {
      id: Date.now(),
      name: newTransaction.name.trim(),
      type: newTransaction.type,
      date: formattedDate,
      amount: Number(newTransaction.amount),
      status: 'Completed',
    };

    setTransactions((prev) => [transaction, ...prev]);
    trackEvent('transaction_added', { page: 'Transactions', label: transaction.type });

    setNewTransaction({
      name: '',
      type: 'Buy',
      date: '',
      amount: '',
    });

    setShowForm(false);
    setShowAll(false);
  };

  // Delete transaction
  const deleteTransaction = (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this transaction?'
    );

    if (confirmDelete) {
      setTransactions((prev) =>
        prev.filter((item) => item.id !== id)
      );
    }
  };

  const displayedTransactions = showAll
    ? transactions
    : transactions.slice(0, 4);

  const totalTransactions = transactions.length;

  return (
    <section className="transactions-card">

      {/* Header */}
      <div className="transactions-header">

        <div>
          <h2>Recent Transactions</h2>
          <p>Keep track of your investment activities</p>
          <span className="transaction-count">
            {totalTransactions} Total Transactions
          </span>
        </div>

        <button
          className="view-all-btn"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : '+ Add Transaction'}
        </button>

      </div>

      {/* Add Transaction Form */}
      {showForm && (

        <form
          className="transaction-form"
          onSubmit={addTransaction}
        >

          <h3>Add New Transaction</h3>

          <input
            type="text"
            name="name"
            placeholder="Company Name"
            value={newTransaction.name}
            onChange={handleChange}
            required
          />

          <select
            name="type"
            value={newTransaction.type}
            onChange={handleChange}
          >
            <option value="Buy">Buy</option>
            <option value="Sell">Sell</option>
          </select>

          <input
            type="date"
            name="date"
            value={newTransaction.date}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="amount"
            placeholder="Amount (₹)"
            min="1"
            value={newTransaction.amount}
            onChange={handleChange}
            required
          />

          <button type="submit" className="view-all-btn">
            Save Transaction
          </button>

        </form>

      )}

      {/* Transaction Table */}
      <div className="table-container">

        <table className="transactions-table">

          <thead>
            <tr>
              <th>Company</th>
              <th>Type</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>

            {displayedTransactions.length > 0 ? (

              displayedTransactions.map((item) => (

                <tr key={item.id}>

                  <td className="company-name">
                    {item.name}
                  </td>

                  <td>
                    <span className={`type-badge ${item.type.toLowerCase()}`}>
                      {item.type}
                    </span>
                  </td>

                  <td>{item.date}</td>

                  <td className="transaction-amount">
                    ₹{item.amount.toLocaleString('en-IN')}
                  </td>

                  <td>
                    <span className={`status-badge ${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="delete-transaction-btn"
                      onClick={() => deleteTransaction(item.id)}
                      title="Delete transaction"
                    >
                      Delete
                    </button>
                  </td>

                </tr>

              ))

            ) : (

              <tr>
                <td colSpan="6" className="empty-transactions">
                  No transactions available. Add your first transaction!
                </td>
              </tr>

            )}

          </tbody>

        </table>

      </div>

      {/* View All */}
      {transactions.length > 4 && (

        <button
          className="view-all-btn show-more-btn"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? 'Show Less' : 'View All Transactions'}
        </button>

      )}

    </section>
  );
}

export default RecentTransactions;