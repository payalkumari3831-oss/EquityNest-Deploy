import { useCallback, useEffect, useState } from 'react';
import { getWebApiBaseUrl } from '../utils/analytics';

export function useCmsResource(path, { optional = false } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(path));
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    if (!path) {
      setLoading(false);
      return;
    }
    const base = getWebApiBaseUrl();
    if (!base) {
      setLoading(false);
      if (!optional) setError('API base URL is not configured.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${base}${path}`);
      if (res.status === 404 && optional) {
        setData(null);
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message || `Request failed (HTTP ${res.status})`);
      }
      setData(json);
    } catch (err) {
      setError(optional ? '' : err.message || 'Unable to load content right now.');
    } finally {
      setLoading(false);
    }
  }, [optional, path]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, reload: fetchData };
}
