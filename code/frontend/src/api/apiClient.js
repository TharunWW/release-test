const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

let authToken = null;
let onUnauthorized = null;

/** Called by AuthContext whenever the token changes (login/logout/rehydrate). */
function setAuthToken(token) {
  authToken = token;
}

/** Called by AuthContext to receive a callback invoked on any unexpected 401 (FE-BR7). */
function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

/** Typed client-side error — calling components read `.message` (and optionally `.code`). */
class ApiError extends Error {
  constructor(code, message, status) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

const LOGIN_OR_REGISTER_PATHS = ['/api/auth/login', '/api/auth/register'];

/**
 * ApiClientComponent.request — shared wrapper around fetch. Attaches the base URL and
 * JWT header, parses the { error: { code, message } } envelope on failure (FE-BR7), and
 * triggers the registered unauthorized handler on any 401 that isn't the login/register
 * call itself (an invalid login must not clear/redirect an already-logged-in session).
 */
async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    throw new ApiError('NETWORK_ERROR', 'Could not reach the server. Please check your connection and try again.', 0);
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const code = payload?.error?.code || 'INTERNAL_ERROR';
    const message = payload?.error?.message || 'Something went wrong. Please try again.';

    if (response.status === 401 && !LOGIN_OR_REGISTER_PATHS.includes(path) && onUnauthorized) {
      onUnauthorized();
    }

    throw new ApiError(code, message, response.status);
  }

  return payload;
}

export const apiClient = { request, setAuthToken, setUnauthorizedHandler };
export { ApiError };
