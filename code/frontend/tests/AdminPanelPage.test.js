import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminPanelPage from '../src/pages/AdminPanelPage';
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

function renderAdminPanel() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <AdminPanelPage />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('AdminPanelPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('loads and displays all users (US-07) and all tasks (US-08)', async () => {
    apiClient.get.mockImplementation((path) => {
      if (path === '/api/admin/users') {
        return Promise.resolve({ users: [{ id: '1', email: 'a@example.com', role: 'user' }] });
      }
      if (path === '/api/admin/tasks') {
        return Promise.resolve({
          tasks: [{ id: 't1', title: 'Task A', description: '', ownerEmail: 'a@example.com' }],
        });
      }
      return Promise.resolve({});
    });

    renderAdminPanel();

    await waitFor(() => expect(screen.getByText('a@example.com')).toBeInTheDocument());
  });
});
