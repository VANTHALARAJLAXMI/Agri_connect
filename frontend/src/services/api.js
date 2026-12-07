const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:5000';

export async function requestJson(path, options = {}) {
  const headers = { ...options.headers };
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (options.body !== undefined && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers,
      body: options.body === undefined
        ? undefined
        : isFormData
          ? options.body
          : JSON.stringify(options.body)
    });
  } catch {
    const frontendOrigin =
      typeof window === 'undefined' ? 'the frontend origin' : window.location.origin;
    throw new Error(
      `Cannot reach the AgriConnect backend at ${API_BASE_URL}. Check that it is running and that CLIENT_URL allows ${frontendOrigin}.`
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Backend request failed (${response.status}).`);
    if (Number.isFinite(data.retryAfterSeconds)) {
      error.retryAfterSeconds = data.retryAfterSeconds;
    }
    throw error;
  }

  return data;
}

export const getJson = (path) => requestJson(path);

export function getAssetUrl(resourcePath) {
  if (!resourcePath) return '';
  if (/^https?:\/\//i.test(resourcePath)) return resourcePath;
  return `${API_BASE_URL}${resourcePath.startsWith('/') ? resourcePath : `/${resourcePath}`}`;
}

export function saveSession(user, rememberMe = false) {
  const storage = rememberMe ? localStorage : sessionStorage;
  const otherStorage = rememberMe ? sessionStorage : localStorage;
  otherStorage.removeItem('agriAccessToken');
  otherStorage.removeItem('agriCurrentUser');
  storage.removeItem('agriAccessToken');
  storage.setItem('agriCurrentUser', JSON.stringify(user));
}

export function clearSession() {
  ['agriAccessToken', 'agriCurrentUser'].forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
}

export async function logoutSession() {
  try {
    await requestJson('/api/auth/logout', { method: 'POST' });
  } finally {
    clearSession();
  }
}

export function getSessionUser() {
  try {
    const legacyToken =
      localStorage.getItem('agriAccessToken') ||
      sessionStorage.getItem('agriAccessToken');
    if (legacyToken) {
      clearSession();
      return null;
    }
    return JSON.parse(
      localStorage.getItem('agriCurrentUser') ||
      sessionStorage.getItem('agriCurrentUser') ||
      'null'
    );
  } catch (error) {
    clearSession();
    return null;
  }
}
