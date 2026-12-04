import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import apiClient from '../api/apiClient';

const USER_STORAGE_KEY = 'taskManager.user';

const AuthContext = createContext(null);

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

/**
 * Holds the current authenticated user (id, email, role) and exposes login/register/
 * logout actions. Token itself lives in apiClient's storage; this context tracks the
 * user object so the rest of the app can read role/email without re-decoding the token.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser);
  const [loading, setLoading] = useState(false);

  const persist = useCallback((token, nextUser) => {
    apiClient.setToken(token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email, password) => {
      setLoading(true);
      try {
        const data = await apiClient.post('/api/auth/login', { email, password });
        persist(data.token, data.user);
        return data.user;
      } finally {
        setLoading(false);
      }
    },
    [persist]
  );

  const register = useCallback(
    async (email, password) => {
      setLoading(true);
      try {
        const data = await apiClient.post('/api/auth/register', { email, password });
        persist(data.token, data.user);
        return data.user;
      } finally {
        setLoading(false);
      }
    },
    [persist]
  );

  const logout = useCallback(() => {
    apiClient.setToken(null);
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      role: user ? user.role : null,
      loading,
      login,
      register,
      logout,
    }),
    [user, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
