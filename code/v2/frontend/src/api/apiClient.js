/**
 * Thin HTTP client wrapping the Backend API. Reads the base URL from
 * REACT_APP_API_BASE_URL (CRA injects this at build time). Every call attaches the
 * stored auth token (if present) and normalizes errors to { status, message }, matching
 * the backend's { error: { message } } response shape (api-reference.md).
 */
const BASE_URL = (process.env.REACT_APP_API_BASE_URL || '').replace(/\/$/, '');

const TOKEN_STORAGE_KEY = 'taskManager.token';

function getToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    const err = new Error('Unable to reach the server. Please check your connection and try again.');
    err.status = 0;
    throw err;
  }

  if (response.status === 204) {
    return null;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch (parseErr) {
    payload = null;
  }

  if (!response.ok) {
    const message = (payload && payload.error && payload.error.message) || 'Something went wrong.';
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return payload;
}

const apiClient = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  patch: (path, body) => request('PATCH', path, body),
  del: (path) => request('DELETE', path),
  getToken,
  setToken,
};

export default apiClient;
