import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import apiClient from '../src/api/apiClient';

jest.mock('../src/api/apiClient', () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
    get: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    del: jest.fn(),
    getToken: jest.fn(),
    setToken: jest.fn(),
  },
}));

function Probe() {
  const { user, isAuthenticated, role, login } = useAuth();
  return (
    <div>
      <span data-testid="auth-state">{isAuthenticated ? 'authenticated' : 'anonymous'}</span>
      <span data-testid="role">{role || 'none'}</span>
      <button onClick={() => login('user@example.com', 'password123')}>Login</button>
      {user && <span data-testid="email">{user.email}</span>}
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('starts unauthenticated when no user is stored', () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    expect(screen.getByTestId('auth-state')).toHaveTextContent('anonymous');
  });

  it('stores the user and exposes role after a successful login', async () => {
    apiClient.post.mockResolvedValueOnce({
      token: 'abc123',
      user: { id: '1', email: 'user@example.com', role: 'user' },
    });

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );

    await userEvent.click(screen.getByText('Login'));

    await waitFor(() => expect(screen.getByTestId('auth-state')).toHaveTextContent('authenticated'));
    expect(screen.getByTestId('role')).toHaveTextContent('user');
    expect(screen.getByTestId('email')).toHaveTextContent('user@example.com');
  });
});
