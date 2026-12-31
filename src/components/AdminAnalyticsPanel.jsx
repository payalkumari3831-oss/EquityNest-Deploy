import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Download,
  LogOut,
  MessageSquare,
  RefreshCw,
  Server,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  getAdminApiToken,
  getWebApiBaseUrl,
  isGa4Configured,
  setAdminApiToken,
  setWebApiBaseUrlOverride,
} from '../utils/analytics';

function formatUptime(seconds = 0) {
  const s = Math.max(0, Math.floor(seconds));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s % 60}s`;
}

function AdminAnalyticsPanel() {
  const [token, setToken] = useState(() => getAdminApiToken());
  const [apiUrl, setApiUrl] = useState(() => getWebApiBaseUrl());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [days, setDays] = useState(14);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [summary, setSummary] = useState(null);
  const [acquisition, setAcquisition] = useState(null);
  const [monitoring, setMonitoring] = useState(null);
  const [feedbackData, setFeedbackData] = useState(null);
  const requestIdRef = useRef(0);
  const abortRef = useRef(null);

  const loadReports = useCallback(async (activeToken, activeDays) => {
    const base = getWebApiBaseUrl();
    if (!activeToken || !base) return;

    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;
    const reqId = ++requestIdRef.current;

    setLoading(true);
    setErrorMsg('');

    const headers = { Authorization: `Bearer ${activeToken}` };
    const fetchOpts = { headers, signal: controller.signal };
    try {
      const [sumRes, acqRes, monRes, fbRes] = await Promise.all([
        fetch(`${base}/analytics/admin/summary?days=${activeDays}`, fetchOpts),
        fetch(`${base}/analytics/admin/acquisition?days=${activeDays}`, fetchOpts),
        fetch(`${base}/analytics/admin/monitoring`, fetchOpts),
        fetch(`${base}/feedback/admin`, fetchOpts),
      ]);

      if (reqId !== requestIdRef.current) return;

      if ([sumRes, acqRes, monRes, fbRes].some((r) => r.status === 401 || r.status === 403)) {
        setAdminApiToken('');
        setToken('');
        setAuthError('Admin session expired or lacks administrator privileges. Please sign in again.');
        return;
      }

      if (!sumRes.ok || !acqRes.ok || !monRes.ok || !fbRes.ok) {
        throw new Error('One or more analytics endpoints returned an error.');
      }

      const [sumJson, acqJson, monJson, fbJson] = await Promise.all([
        sumRes.json(),
        acqRes.json(),
        monRes.json(),
        fbRes.json(),
      ]);

      if (reqId !== requestIdRef.current) return;

      setSummary(sumJson);
      setAcquisition(acqJson);
      setMonitoring(monJson);
      setFeedbackData(fbJson);
    } catch (err) {
      if (err?.name === 'AbortError' || reqId !== requestIdRef.current) return;
      setErrorMsg(err.message || 'Unable to load live analytics from backend.');
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadReports(token, days);
    }
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [token, days, loadReports]);

  const handleAdminSignIn = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const cleanUrl = apiUrl.trim().replace(/\/+$/, '');
    const envUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

    try {
      if (!cleanUrl) {
        throw new Error('Backend API URL is required.');
      }
      const res = await fetch(`${cleanUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Login failed (HTTP ${res.status})`);
      }
      if (data.user?.role !== 'admin') {
        throw new Error('This account does not have administrator privileges.');
      }
      if (envUrl && cleanUrl === envUrl) {
        setWebApiBaseUrlOverride('');
      } else {
        setWebApiBaseUrlOverride(cleanUrl);
      }
      setAdminApiToken(data.token);
      setToken(data.token);
      setPassword('');
    } catch (err) {
      setAuthError(err.message || 'Unable to connect to backend API.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDisconnect = () => {
    setAdminApiToken('');
    setToken('');
    setSummary(null);
    setAcquisition(null);
    setMonitoring(null);
    setFeedbackData(null);
  };

  const handleUpdateFeedbackStatus = async (id, nextStatus) => {
    const base = getWebApiBaseUrl();
    if (!token || !base) return;
    try {
      const res = await fetch(`${base}/feedback/admin/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) return;
      setFeedbackData((prev) =>
        prev
          ? {
              ...prev,
              feedback: prev.feedback.map((item) =>
                item.id === id ? { ...item, status: nextStatus } : item
              ),
            }
          : prev
      );
    } catch {
      // Leave current UI status unchanged on network failure
    }
  };

  const handleExportAcquisitionCsv = () => {
    if (!acquisition?.daily?.length) return;
    const rows = [
      ['Date (UTC)', 'New Registrations'],
      ...acquisition.daily.map((d) => [d.date, String(d.registrations)]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `invesqora_daily_acquisition_${acquisition.days}d.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!token) {
    return (
      <div className="admin-section-card analytics-live-card">
        <div className="analytics-header-row">
          <div>
            <h2>Live Analytics, Monitoring &amp; Feedback</h2>
            <p>
              Sign in with an Admin account via your Express API to view real MongoDB traffic,
              conversion funnels, daily acquisition reports, server uptime, and feedback.
            </p>
          </div>
          <span className={`analytics-status-pill ${isGa4Configured() ? 'ok' : 'warn'}`}>
            GA4: {isGa4Configured() ? 'Configured' : 'Needs VITE_GA_MEASUREMENT_ID'}
          </span>
        </div>

        <form className="analytics-login-grid" onSubmit={handleAdminSignIn}>
          <input
            type="url"
            placeholder="Backend API URL (e.g., http://localhost:5000/api)"
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="analytics-btn-primary" disabled={authLoading}>
            <ShieldCheck size={16} />
            {authLoading ? 'Connecting...' : 'Connect Live Reports'}
          </button>
        </form>
        {authError && <p className="analytics-error-text">{authError}</p>}
      </div>
    );
  }

  const dailyList = acquisition?.daily || [];
  const maxDaily = Math.max(1, ...dailyList.map((d) => d.registrations));
  const funnel = summary?.conversionFunnel;

  const funnelSteps = funnel
    ? [
        { label: 'Unique Sessions', value: funnel.uniqueSessions },
        { label: 'Landing CTA Clicks', value: funnel.landingCtaClicks },
        { label: 'Sign-Up Events', value: funnel.signUpEvents },
        { label: 'Registered Users (DB Total)', value: funnel.registeredUsers },
        { label: 'Users w/ Watchlist', value: funnel.usersWithWatchlist },
        { label: 'Active Portfolio Users', value: funnel.activePortfolioUsers },
        { label: 'Users w/ Learning Progress', value: funnel.usersWithLearning },
      ]
    : [];
  const maxFunnel = Math.max(1, ...funnelSteps.map((s) => s.value));

  return (
    <div className="analytics-live-wrapper">
      {/* Controls Bar */}
      <div className="admin-section-card analytics-live-card">
        <div className="analytics-header-row">
          <div>
            <h2>Live Analytics &amp; Monitoring Reports</h2>
            <p>
              Real MongoDB production records only (demo/Preview Mode events excluded:{' '}
              {summary?.demoEventsExcluded ?? 0}).
            </p>
          </div>

          <div className="analytics-controls">
            <span className={`analytics-status-pill ${isGa4Configured() ? 'ok' : 'warn'}`}>
              GA4: {isGa4Configured() ? 'Active' : 'Missing Measurement ID'}
            </span>
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="analytics-select"
              aria-label="Report window"
            >
              <option value={7}>Last 7 Days</option>
              <option value={14}>Last 14 Days</option>
              <option value={30}>Last 30 Days</option>
              <option value={90}>Last 90 Days</option>
            </select>
            <button
              type="button"
              className="analytics-btn-secondary"
              onClick={() => loadReports(token, days)}
              disabled={loading}
            >
              <RefreshCw size={15} />
              {loading ? 'Loading...' : 'Refresh'}
            </button>
            <button type="button" className="analytics-btn-secondary" onClick={handleDisconnect}>
              <LogOut size={15} />
              Disconnect
            </button>
          </div>
        </div>

        {errorMsg && <p className="analytics-error-text">{errorMsg}</p>}

        {/* Live KPI Strip */}
        <div className="admin-stats-grid" style={{ marginBottom: 0, marginTop: '18px' }}>
          <div className="admin-stat-card">
            <div className="admin-stat-top">
              <div className="admin-stat-icon"><BarChart3 size={20} /></div>
              <span className="admin-stat-change">{days}D</span>
            </div>
            <h3>{summary?.traffic?.pageViews ?? 0}</h3>
            <p>Page Views ({summary?.traffic?.uniqueSessions ?? 0} sessions)</p>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-top">
              <div className="admin-stat-icon"><Users size={20} /></div>
              <span className="admin-stat-change">DB Live</span>
            </div>
            <h3>{acquisition?.newRegistrationsInWindow ?? 0}</h3>
            <p>New Users ({acquisition?.totalUsers ?? 0} total)</p>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-top">
              <div className="admin-stat-icon"><Activity size={20} /></div>
              <span className="admin-stat-change">Funnel</span>
            </div>
            <h3>{funnel?.sessionToSignUpPercent ?? 0}%</h3>
            <p>Session → Sign-Up Rate</p>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-top">
              <div className="admin-stat-icon"><Server size={20} /></div>
              <span className="admin-stat-change">
                {monitoring?.database === 'connected' ? 'UP' : 'DOWN'}
              </span>
            </div>
            <h3>{formatUptime(monitoring?.uptimeSeconds)}</h3>
            <p>Server Uptime ({monitoring?.requests?.errorRatePercent ?? 0}% 5xx)</p>
          </div>
        </div>
      </div>

      {/* Daily User Acquisition Report */}
      <div className="admin-section-card">
        <div className="analytics-header-row">
          <div>
            <h2>Daily User Acquisition Report (UTC)</h2>
            <p>Computed directly from actual MongoDB User.createdAt timestamps — zero fabricated data.</p>
          </div>
          <button
            type="button"
            className="analytics-btn-secondary"
            onClick={handleExportAcquisitionCsv}
            disabled={!dailyList.length}
          >
            <Download size={15} />
            Export CSV
          </button>
        </div>

        <div className="analytics-bar-scroll">
          <div className="user-growth-chart analytics-daily-chart">
            {dailyList.map((item) => (
              <div className="growth-bar-item" key={item.date} title={`${item.date}: ${item.registrations} user(s)`}>
                <span className="growth-value">{item.registrations}</span>
                <div className="growth-bar-container analytics-daily-track">
                  <div
                    className="growth-bar"
                    style={{
                      height: `${item.registrations > 0 ? Math.max(8, (item.registrations / maxDaily) * 100) : 0}%`,
                    }}
                  />
                </div>
                <span className="growth-month">{item.date.slice(5)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Conversion Funnel & Top Pages */}
      <div className="analytics-two-col">
        <div className="admin-section-card" style={{ marginBottom: 0 }}>
          <h2>Conversion Funnel</h2>
          <p className="analytics-sub">Real visitor events &amp; active MongoDB user adoption.</p>
          <div className="analytics-funnel-list">
            {funnelSteps.map((step) => (
              <div className="analytics-funnel-row" key={step.label}>
                <div className="analytics-funnel-label">
                  <span>{step.label}</span>
                  <strong>{step.value}</strong>
                </div>
                <div className="analytics-funnel-track">
                  <div
                    className="analytics-funnel-fill"
                    style={{ width: `${step.value > 0 ? Math.max(4, (step.value / maxFunnel) * 100) : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-section-card" style={{ marginBottom: 0 }}>
          <h2>Top Traffic Pages ({days}D)</h2>
          <p className="analytics-sub">Most visited screens from non-demo page_view events.</p>
          {summary?.traffic?.topPages?.length ? (
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Page</th>
                  <th>Views</th>
                </tr>
              </thead>
              <tbody>
                {summary.traffic.topPages.map((p) => (
                  <tr key={p.page}>
                    <td>{p.page}</td>
                    <td><strong>{p.views}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="analytics-empty">No production page views recorded in this window yet.</p>
          )}
        </div>
      </div>

      {/* Error & Uptime Monitoring */}
      <div className="admin-section-card" style={{ marginTop: '25px' }}>
        <div className="analytics-header-row">
          <div>
            <h2>Error &amp; Uptime Monitoring</h2>
            <p>
              Process requests: {monitoring?.requests?.total ?? 0} · Avg latency:{' '}
              {monitoring?.requests?.avgResponseMs ?? 0} ms · RSS memory:{' '}
              {monitoring?.memoryMB?.rss ?? 0} MB · Client JS errors ({days}D):{' '}
              {summary?.clientErrors?.count ?? 0}
            </p>
          </div>
          <span className="analytics-status-pill ok">
            <AlertTriangle size={13} /> 4xx: {monitoring?.requests?.status4xx ?? 0} · 5xx:{' '}
            {monitoring?.requests?.status5xx ?? 0}
          </span>
        </div>

        {summary?.clientErrors?.recent?.length || monitoring?.recentErrors?.length ? (
          <table className="analytics-table" style={{ marginTop: '14px' }}>
            <thead>
              <tr>
                <th>Source</th>
                <th>Location</th>
                <th>Message</th>
                <th>Time (UTC)</th>
              </tr>
            </thead>
            <tbody>
              {(monitoring?.recentErrors || []).slice(0, 5).map((err, i) => (
                <tr key={`srv-${i}`}>
                  <td>Server ({err.status})</td>
                  <td>{err.method} {err.path}</td>
                  <td>{err.message}</td>
                  <td>{String(err.timestamp).slice(0, 19).replace('T', ' ')}</td>
                </tr>
              ))}
              {(summary?.clientErrors?.recent || []).slice(0, 5).map((err) => (
                <tr key={`cli-${err.id}`}>
                  <td>Client ({err.source})</td>
                  <td>{err.page}</td>
                  <td>{err.message}</td>
                  <td>{String(err.createdAt).slice(0, 19).replace('T', ' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="analytics-empty" style={{ marginTop: '12px' }}>
            No server or client runtime errors recorded.
          </p>
        )}
      </div>

      {/* Customer Feedback Inbox */}
      <div className="admin-section-card">
        <div className="analytics-header-row">
          <div>
            <h2><MessageSquare size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />Customer Feedback Inbox</h2>
            <p>
              Total: {feedbackData?.total ?? 0} · Average Rating: {feedbackData?.avgRating ?? 0} / 5
              · New: {summary?.feedback?.newCount ?? 0}
            </p>
          </div>
        </div>

        {feedbackData?.feedback?.length ? (
          <div style={{ overflowX: 'auto' }}>
            <table className="analytics-table" style={{ marginTop: '14px' }}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Rating</th>
                  <th>Feedback</th>
                  <th>From</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {feedbackData.feedback.map((item) => (
                  <tr key={item.id}>
                    <td>{String(item.createdAt).slice(0, 10)}</td>
                    <td>{item.category}</td>
                    <td><strong>{item.rating}/5</strong></td>
                    <td>{item.message}</td>
                    <td>{item.contactEmail || item.userName}</td>
                    <td>
                      <select
                        value={item.status}
                        onChange={(e) => handleUpdateFeedbackStatus(item.id, e.target.value)}
                        className="analytics-select"
                      >
                        <option value="New">New</option>
                        <option value="Reviewed">Reviewed</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="analytics-empty" style={{ marginTop: '12px' }}>
            No customer feedback submitted yet. Users can submit feedback from Help &amp; Support.
          </p>
        )}
      </div>
    </div>
  );
}

export default AdminAnalyticsPanel;
