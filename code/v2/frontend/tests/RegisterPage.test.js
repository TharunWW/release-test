import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import RegisterPage from '../src/pages/RegisterPage';
import { AuthProvider } from '../src/context/AuthContext';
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

function renderRegisterPage() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <RegisterPage />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('RegisterPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  it('shows the duplicate-email error from the backend (BR-01)', async () => {
    apiClient.post.mockRejectedValueOnce(new Error('Email already registered'));
    renderRegisterPage();

    await userEvent.type(screen.getByLabelText('Email'), 'dup@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: /register/i }));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Email already registered'));
  });

  it('submits credentials to the register endpoint', async () => {
    apiClient.post.mockResolvedValueOnce({
      token: 'abc',
      user: { id: '2', email: 'new@example.com', role: 'user' },
    });
    renderRegisterPage();

    await userEvent.type(screen.getByLabelText('Email'), 'new@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: /register/i }));

    await waitFor(() =>
      expect(apiClient.post).toHaveBeenCalledWith('/api/auth/register', {
        email: 'new@example.com',
        password: 'password123',
      })
    );
  });
});
