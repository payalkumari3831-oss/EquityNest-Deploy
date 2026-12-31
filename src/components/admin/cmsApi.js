import { getAdminApiToken, getWebApiBaseUrl } from '../../utils/analytics';

export function getAuthHeaders(tokenOverride, isJson = true) {
  const token = tokenOverride || getAdminApiToken();
  const headers = {};
  if (isJson) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function cmsAdminFetch(path, options = {}, tokenOverride) {
  const base = getWebApiBaseUrl();
  if (!base) {
    throw new Error('Backend API URL is not configured.');
  }
  const isForm = options.body instanceof FormData;
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      ...getAuthHeaders(tokenOverride, !isForm),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (HTTP ${res.status})`);
    err.status = res.status;
    err.code = data.code;
    throw err;
  }
  return data;
}
