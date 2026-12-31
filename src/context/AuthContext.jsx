import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getWebApiBaseUrl, setAdminApiToken } from '../utils/analytics';

const AUTH_TOKEN_KEY = 'invesqora_web_jwt_token';
const AUTH_USER_KEY = 'invesqora_web_auth_user';

const AuthContext = createContext(null);

function readStoredToken() {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function readStoredUser() {
  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => readStoredToken());
  const [user, setUser] = useState(() => readStoredUser());
  const [loading, setLoading] = useState(() => Boolean(readStoredToken()));

  const persistSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken || '');
    setUser(nextUser || null);
    try {
      if (nextToken && nextUser) {
        window.localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
        window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
      } else {
        window.localStorage.removeItem(AUTH_TOKEN_KEY);
        window.localStorage.removeItem(AUTH_USER_KEY);
      }
    } catch {
      // Ignore storage access errors
    }
    // Keep existing AdminAnalyticsPanel token in sync when signed in as admin
    setAdminApiToken(nextToken && nextUser?.role === 'admin' ? nextToken : '');
  }, []);

  useEffect(() => {
    const initialToken = readStoredToken();
    if (!initialToken) {
      setLoading(false);
      return;
    }

    const base = getWebApiBaseUrl();
    if (!base) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    fetch(`${base}/auth/me`, {
      headers: { Authorization: `Bearer ${initialToken}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Session expired');
        const data = await res.json();
        if (!cancelled && data?.user) {
          persistSession(initialToken, data.user);
        }
      })
      .catch(() => {
        if (!cancelled) {
          persistSession('', null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [persistSession]);

  const login = useCallback(
    async (email, password) => {
      const base = getWebApiBaseUrl();
      if (!base) {
        throw new Error('Backend API URL is not configured.');
      }
      const res = await fetch(`${base}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: String(email || '').trim().toLowerCase(),
          password: String(password || ''),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Invalid email or password.');
      }
      persistSession(data.token, data.user);
      return data.user;
    },
    [persistSession]
  );

  const register = useCallback(async (name, email, password) => {
    const base = getWebApiBaseUrl();
    if (!base) {
      throw new Error('Backend API URL is not configured.');
    }
    const res = await fetch(`${base}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: String(name || '').trim(),
        email: String(email || '').trim().toLowerCase(),
        password: String(password || ''),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || 'Registration failed.');
    }
    return data.user;
  }, []);

  const logout = useCallback(() => {
    persistSession('', null);
  }, [persistSession]);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    isAdmin: Boolean(user && token && user.role === 'admin'),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
