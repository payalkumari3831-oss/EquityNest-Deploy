import { useCallback, useEffect, useState } from 'react';
import { PackagePlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { cmsAdminFetch } from './admin/cmsApi';

const EMPTY_FORM = {
  name: '',
  symbol: '',
  price: '',
  change: '0%',
  exchange: 'NSE',
  sector: 'Equity',
};

function ManageStocks() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);

  const loadStocks = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const data = await cmsAdminFetch('/stocks');
      setStocks(
        (Array.isArray(data) ? data : data.stocks || []).map((s) => ({
          id: s._id || s.id,
          name: s.name,
          symbol: s.symbol,
          price: Number(s.price) || 0,
          change: s.change || '0%',
          exchange: s.exchange || 'NSE',
          sector: s.sector || 'Equity',
        }))
      );
    } catch (err) {
      setApiError(err.message || 'Unable to load stocks from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStocks();
  }, [loadStocks]);

  useEffect(() => {
    if (!showForm) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setShowForm(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showForm]);

  const filteredStocks = stocks.filter((stock) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      stock.name.toLowerCase().includes(q) ||
      stock.symbol.toLowerCase().includes(q) ||
      stock.sector.toLowerCase().includes(q)
    );
  });

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setFormError('');
    setShowForm(true);
  };

  const handleEdit = (stock) => {
    setForm({
      name: stock.name,
      symbol: stock.symbol,
      price: String(stock.price),
      change: stock.change,
      exchange: stock.exchange || 'NSE',
      sector: stock.sector || 'Equity',
    });
    setEditId(stock.id);
    setFormError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numericPrice = Number(form.price);
    if (!form.name.trim() || !form.symbol.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFormError('Please enter a valid company name, stock symbol, and positive price.');
      return;
    }

    setFormError('');
    setApiError('');
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        symbol: form.symbol.trim().toUpperCase(),
        price: numericPrice,
        change: form.change.trim() || '0%',
        exchange: (form.exchange || 'NSE').trim().toUpperCase(),
        sector: (form.sector || 'Equity').trim(),
      };
      if (editId) {
        await cmsAdminFetch(`/stocks/${editId}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await cmsAdminFetch('/stocks', { method: 'POST', body: JSON.stringify(payload) });
      }
      setForm(EMPTY_FORM);
      setEditId(null);
      setShowForm(false);
      await loadStocks();
    } catch (err) {
      setFormError(err.message || 'Unable to save stock.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, symbol) => {
    if (!window.confirm(`Are you sure you want to delete ${symbol || 'this stock'} from MongoDB?`)) {
      return;
    }
    setApiError('');
    try {
      await cmsAdminFetch(`/stocks/${id}`, { method: 'DELETE' });
      await loadStocks();
    } catch (err) {
      setApiError(err.message || 'Unable to delete stock.');
    }
  };

  return (
    <div className="cms-card">
      <div className="cms-card-head">
        <div>
          <span className="cms-eyebrow">Operations / Stocks</span>
          <h2>Manage Stocks ({filteredStocks.length})</h2>
          <p>Add, update, search, and maintain available stock listings stored in MongoDB.</p>
        </div>

        <button type="button" className="cms-btn" onClick={openAdd}>
          <Plus size={16} /> Add Stock
        </button>
      </div>

      {apiError ? (
        <div className="cms-notice error" role="alert">
          {apiError}
        </div>
      ) : null}

      <div className="cms-toolbar">
        <div className="cms-search-box">
          <Search size={16} />
          <input
            type="text"
            className="cms-input"
            placeholder="Search by company, symbol, or sector..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="cms-empty">Loading stocks from MongoDB...</div>
      ) : filteredStocks.length === 0 ? (
        <div className="cms-empty">
          <span className="cms-empty-icon"><PackagePlus size={22} /></span>
          <h4>No stocks listed yet</h4>
          <p>Add your first stock symbol to populate the platform catalog in MongoDB.</p>
          <button type="button" className="cms-btn" onClick={openAdd}>
            <Plus size={15} /> Add Stock
          </button>
        </div>
      ) : (
        <div className="cms-table-wrap">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Symbol</th>
                <th>Exchange / Sector</th>
                <th>Price (₹)</th>
                <th>Change</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStocks.map((stock) => {
                const isNeg = String(stock.change).trim().startsWith('-');
                return (
                  <tr key={stock.id}>
                    <td><strong>{stock.name}</strong></td>
                    <td><span className="user-id-chip">{stock.symbol}</span></td>
                    <td>
                      <span className="cms-badge investor">{stock.exchange}</span>{' '}
                      <span style={{ color: '#5a6078', fontSize: 12.5 }}>{stock.sector}</span>
                    </td>
                    <td><strong>₹{stock.price.toLocaleString('en-IN')}</strong></td>
                    <td>
                      <span className={`cms-badge ${isNeg ? 'inactive' : 'active'}`}>
                        {stock.change}
                      </span>
                    </td>
                    <td>
                      <div className="cms-row-actions">
                        <button type="button" className="cms-btn cms-btn-secondary cms-btn-sm" title="Edit stock" onClick={() => handleEdit(stock)}>
                          <Pencil size={14} /> Edit
                        </button>
                        <button type="button" className="cms-btn cms-btn-danger cms-btn-sm" title="Delete stock" onClick={() => handleDelete(stock.id, stock.symbol)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="cms-table-footer">
        Showing {filteredStocks.length} of {stocks.length} stocks
      </div>

      {showForm ? (
        <div className="cms-modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowForm(false)}>
          <form className="cms-modal cms-modal-sm" onSubmit={handleSubmit}>
            <div className="cms-modal-head">
              <h3>{editId ? 'Edit Stock' : 'Add New Stock'}</h3>
              <button type="button" className="cms-btn cms-btn-secondary cms-btn-sm" onClick={() => setShowForm(false)} aria-label="Close modal">
                <X size={16} />
              </button>
            </div>

            {formError ? (
              <div className="cms-notice error" role="alert">{formError}</div>
            ) : null}

            <div className="cms-field">
              <label>Company Name</label>
              <input
                type="text"
                className="cms-input"
                placeholder="Enter company name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="cms-grid-2">
              <div className="cms-field">
                <label>Stock Symbol</label>
                <input
                  type="text"
                  className="cms-input"
                  placeholder="Example: TCS"
                  value={form.symbol}
                  onChange={(e) => setForm({ ...form, symbol: e.target.value.toUpperCase() })}
                  required
                />
              </div>
              <div className="cms-field">
                <label>Exchange</label>
                <select
                  className="cms-select"
                  value={form.exchange}
                  onChange={(e) => setForm({ ...form, exchange: e.target.value })}
                >
                  <option value="NSE">NSE</option>
                  <option value="BSE">BSE</option>
                </select>
              </div>
            </div>

            <div className="cms-grid-2">
              <div className="cms-field">
                <label>Stock Price (₹)</label>
                <input
                  type="number"
                  className="cms-input"
                  min="0.01"
                  step="0.01"
                  placeholder="Enter stock price"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>
              <div className="cms-field">
                <label>Price Change</label>
                <input
                  type="text"
                  className="cms-input"
                  placeholder="Example: +2.5%"
                  value={form.change}
                  onChange={(e) => setForm({ ...form, change: e.target.value })}
                />
              </div>
            </div>

            <div className="cms-field">
              <label>Sector</label>
              <input
                type="text"
                className="cms-input"
                placeholder="Example: IT Services"
                value={form.sector}
                onChange={(e) => setForm({ ...form, sector: e.target.value })}
              />
            </div>

            <div className="cms-modal-actions">
              <button type="button" className="cms-btn cms-btn-secondary" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="cms-btn" disabled={saving}>
                {saving ? 'Saving...' : editId ? 'Update Stock' : 'Add Stock'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}

export default ManageStocks;
