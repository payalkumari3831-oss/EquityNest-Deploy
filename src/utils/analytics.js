/**
 * Privacy-safe INVESQORA Web Analytics & Error Monitoring Utility
 * - Lazily initializes Google Analytics 4 (gtag.js) ONLY when a valid VITE_GA_MEASUREMENT_ID (G-*) is set.
 * - Sends non-PII events to the INVESQORA Express endpoint (POST /api/analytics/event).
 * - Never sends passwords, emails, JWTs, prompt bodies, or financial amounts.
 * - Separates demo/preview traffic using isDemo flag.
 */

const GA_MEASUREMENT_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
const IS_VALID_GA_ID = /^G-[A-Z0-9]{6,}$/i.test(GA_MEASUREMENT_ID);
const IS_PREVIEW_BUILD = String(import.meta.env.VITE_PREVIEW_MODE || '').toLowerCase() === 'true';

const SESSION_KEY = 'equitynest_analytics_session_id';
const ADMIN_TOKEN_KEY = 'equitynest_admin_api_token';
const API_OVERRIDE_KEY = 'equitynest_web_api_url';

let gaInitialized = false;
let errorListenersInstalled = false;

export function getWebApiBaseUrl() {
  const isLocalHost =
    typeof window !== 'undefined' &&
    /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);

  try {
    const override = window.localStorage.getItem(API_OVERRIDE_KEY)?.trim();
    if (override) {
      const isLocalOverride = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(override);
      // Allow localhost/127.0.0.1 overrides only while running locally; ignore stale dev overrides in production
      if (!isLocalOverride || isLocalHost) {
        return override.replace(/\/+$/, '');
      }
    }
  } catch {
    // Ignore storage access errors
  }
  const envUrl = (import.meta.env.VITE_API_URL || '').trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }
  if (isLocalHost) {
    return 'http://localhost:5000/api';
  }
  return '';
}

export function setWebApiBaseUrlOverride(url) {
  try {
    const clean = String(url || '').trim().replace(/\/+$/, '');
    if (clean) {
      window.localStorage.setItem(API_OVERRIDE_KEY, clean);
    } else {
      window.localStorage.removeItem(API_OVERRIDE_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function getAdminApiToken() {
  try {
    return window.sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAdminApiToken(token) {
  try {
    if (token) {
      window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function isGa4Configured() {
  return IS_VALID_GA_ID;
}

export function getAnalyticsSessionId() {
  try {
    let existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    existing =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `en-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY, existing);
    return existing;
  } catch {
    return '';
  }
}

function sanitizeText(value, maxLen = 200) {
  return String(value || '')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[REDACTED_EMAIL]')
    .trim()
    .slice(0, maxLen);
}

export function initGA4() {
  if (gaInitialized || !IS_VALID_GA_ID || typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false, // SPA page views are fired explicitly via trackPageView()
    anonymize_ip: true,
    debug_mode: IS_PREVIEW_BUILD,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);

  gaInitialized = true;
  return true;
}

function sendToBackend(payload) {
  const baseUrl = getWebApiBaseUrl();
  if (!baseUrl) return;

  const url = `${baseUrl}/analytics/event`;
  const body = JSON.stringify(payload);

  try {
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {
      // Never disturb UI if analytics endpoint is offline
    });
  } catch {
    // Ignore unexpected runtime network errors
  }
}

export function trackEvent(eventType, options = {}) {
  if (typeof window === 'undefined') return;

  const isDemo = Boolean(options.isDemo ?? IS_PREVIEW_BUILD);
  const page = sanitizeText(options.page || '', 80);
  const label = sanitizeText(options.label || '', 120);
  const errorMessage =
    eventType === 'client_error' ? sanitizeText(options.errorMessage || '', 220) : '';

  if (IS_VALID_GA_ID && typeof window.gtag === 'function' && !isDemo) {
    if (eventType === 'client_error') {
      window.gtag('event', 'exception', {
        description: errorMessage || 'Client runtime error',
        fatal: Boolean(options.fatal),
      });
    } else {
      window.gtag('event', eventType, {
        page_title: page || 'INVESQORA',
        event_label: label || undefined,
      });
    }
  }

  sendToBackend({
    eventType,
    page,
    label,
    errorMessage,
    sessionId: getAnalyticsSessionId(),
    source: 'web',
    isDemo,
  });
}

export function trackPageView(pageName) {
  const safePage = sanitizeText(pageName || 'Home', 80);
  if (IS_VALID_GA_ID && typeof window.gtag === 'function' && !IS_PREVIEW_BUILD) {
    const slug = safePage.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    window.gtag('event', 'page_view', {
      page_title: `INVESQORA — ${safePage}`,
      page_path: `/${slug || 'home'}`,
    });
  }
  sendToBackend({
    eventType: 'page_view',
    page: safePage,
    label: '',
    sessionId: getAnalyticsSessionId(),
    source: 'web',
    isDemo: IS_PREVIEW_BUILD,
  });
}

export function initErrorMonitoring() {
  if (errorListenersInstalled || typeof window === 'undefined') return;
  errorListenersInstalled = true;

  window.addEventListener('error', (event) => {
    const msg = event?.error?.message || event?.message || 'Uncaught window error';
    trackEvent('client_error', {
      page: window.location.pathname || 'web',
      errorMessage: msg,
      fatal: false,
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event?.reason;
    const msg =
      reason instanceof Error
        ? reason.message
        : typeof reason === 'string'
        ? reason
        : 'Unhandled promise rejection';
    trackEvent('client_error', {
      page: window.location.pathname || 'web',
      errorMessage: msg,
      fatal: false,
    });
  });
}
