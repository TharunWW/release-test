import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiClient } from '../api/apiClient.js';

const AuthContext = createContext(null);
const TOKEN_STORAGE_KEY = 'lms_token';

/**
 * Holds AuthState (Process 3: route protection / role-based navigation). Rehydrates the
 * session from a persisted token on load via GET /api/auth/me, and registers apiClient's
 * unauthorized handler so any 401 elsewhere in the app logs the user out automatically.
 */
export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    apiClient.setAuthToken(null);
    setTokenState(null);
    setUser(null);
  }, []);

  const login = useCallback(({ user: loggedInUser, token: newToken }) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    apiClient.setAuthToken(newToken);
    setTokenState(newToken);
    setUser(loggedInUser);
  }, []);

  useEffect(() => {
    apiClient.setUnauthorizedHandler(() => logout());
  }, [logout]);

  useEffect(() => {
    let cancelled = false;

    async function rehydrate() {
      if (!token) {
        setIsInitializing(false);
        return;
      }
      apiClient.setAuthToken(token);
      try {
        const me = await apiClient.request('GET', '/api/auth/me');
        if (!cancelled) {
          setUser(me);
        }
      } catch {
        if (!cancelled) {
          logout();
        }
      } finally {
        if (!cancelled) {
          setIsInitializing(false);
        }
      }
    }

    rehydrate();
    return () => {
      cancelled = true;
    };
    // Intentionally runs once on mount only — login()/logout() update state directly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = {
    user,
    isAuthenticated: !!token && !!user,
    isInitializing,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
