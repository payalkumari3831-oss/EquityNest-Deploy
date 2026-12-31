import { useCallback, useEffect, useState } from 'react';
import { Search, Plus, Pencil, Trash2, X } from 'lucide-react';
import { cmsAdminFetch } from './admin/cmsApi';

function ManageStocks() {

  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const loadStocks = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const data = await cmsAdminFetch('/stocks');
      setStocks((Array.isArray(data) ? data : data.stocks || []).map((s) => ({
        id: s._id || s.id,
        name: s.name,
        symbol: s.symbol,
        price: s.price,
        change: s.change || '0%'
      })));
    } catch (err) {
      setApiError(err.message || 'Unable to load stocks from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStocks();
  }, [loadStocks]);

  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: '',
    symbol: '',
    price: '',
    change: '0%'
  });

  const [editId, setEditId] = useState(null);

  const filteredStocks = stocks.filter(stock =>
    stock.name.toLowerCase().includes(search.toLowerCase()) ||
    stock.symbol.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.symbol || !form.price || Number(form.price) <= 0) {
      alert('Please enter valid stock details.');
      return;
    }

    setApiError('');
    try {
      const payload = {
        name: form.name.trim(),
        symbol: form.symbol.trim().toUpperCase(),
        price: Number(form.price),
        change: form.change || '0%'
      };
      if (editId) {
        await cmsAdminFetch(`/stocks/${editId}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await cmsAdminFetch('/stocks', { method: 'POST', body: JSON.stringify(payload) });
      }
      setForm({ name: '', symbol: '', price: '', change: '0%' });
      setEditId(null);
      setShowForm(false);
      await loadStocks();
    } catch (err) {
      setApiError(err.message || 'Unable to save stock.');
    }
  };

  const handleEdit = (stock) => {
    setForm({
      name: stock.name,
      symbol: stock.symbol,
      price: stock.price,
      change: stock.change
    });

    setEditId(stock.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this stock from MongoDB?')) return;
    setApiError('');
    try {
      await cmsAdminFetch(`/stocks/${id}`, { method: 'DELETE' });
      await loadStocks();
    } catch (err) {
      setApiError(err.message || 'Unable to delete stock.');
    }
  };

  return (
    <div className="admin-dashboard">

      <div className="admin-header">
        <div>
          <h1>Manage Stocks</h1>
          <p>Add, update, search and manage available stocks.</p>
        </div>

        <button
          className="add-stock-btn"
          onClick={() => {
            setForm({ name: '', symbol: '', price: '', change: '0%' });
            setEditId(null);
            setShowForm(true);
          }}
        >
          <Plus size={18} /> Add Stock
        </button>
      </div>

      <div className="admin-section-card">
        {apiError ? (
          <div className="cms-notice error" role="alert" style={{ marginBottom: 14 }}>
            {apiError}
          </div>
        ) : null}
        {loading ? (
          <div className="cms-empty">Loading stocks from MongoDB...</div>
        ) : null}

        <div className="stock-search">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search stocks by name or symbol..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <h2>Stock List ({filteredStocks.length})</h2>

        <div className="stock-table-wrapper">
          <table className="stock-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Symbol</th>
                <th>Stock Price</th>
                <th>Change</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredStocks.map(stock => (
                <tr key={stock.id}>
                  <td>{stock.name}</td>
                  <td>{stock.symbol}</td>
                  <td>₹{Number(stock.price).toLocaleString('en-IN')}</td>
                  <td>{stock.change}</td>
                  <td>
                    <button onClick={() => handleEdit(stock)} className="stock-edit-btn">
                      <Pencil size={16} />
                    </button>

                    <button onClick={() => handleDelete(stock.id)} className="stock-delete-btn">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredStocks.length === 0 && (
                <tr>
                  <td colSpan="5">No stocks found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {showForm && (
        <div className="stock-modal-overlay">
          <div className="stock-modal">

            <div className="stock-modal-heading">
              <h2>{editId ? 'Edit Stock' : 'Add New Stock'}</h2>

              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>Company Name</label>
              <input
                type="text"
                placeholder="Enter company name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />

              <label>Stock Symbol</label>
              <input
                type="text"
                placeholder="Example: TCS"
                value={form.symbol}
                onChange={(e) => setForm({ ...form, symbol: e.target.value.toUpperCase() })}
                required
              />

              <label>Stock Price (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter stock price"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />

              <label>Price Change</label>
              <input
                type="text"
                placeholder="Example: +2.5%"
                value={form.change}
                onChange={(e) => setForm({ ...form, change: e.target.value })}
              />

              <button type="submit" className="save-stock-btn">
                {editId ? 'Update Stock' : 'Add Stock'}
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default ManageStocks;