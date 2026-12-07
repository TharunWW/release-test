import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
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

function mockAdminApi() {
  apiClient.get.mockImplementation((path) => {
    if (path === '/api/admin/users') {
      return Promise.resolve({ users: [{ id: '1', email: 'a@example.com', role: 'user' }] });
    }
    if (path === '/api/admin/tasks') {
      return Promise.resolve({
        tasks: [{ id: 't1', title: 'Task A', description: '', ownerEmail: 'a@example.com', myRating: null }],
      });
    }
    if (path === '/api/admin/feedback') {
      return Promise.resolve({
        feedback: [
          { id: 'f1', taskId: 't1', taskTitle: 'Task A', userEmail: 'a@example.com', rating: 3, createdAt: '2024-05-01T10:00:00.000Z' },
        ],
      });
    }
    return Promise.resolve({});
  });
}

describe('AdminPanelPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('loads and displays all users (US-07)', async () => {
    mockAdminApi();
    renderAdminPanel();
    await waitFor(() => expect(screen.getByText('a@example.com')).toBeInTheDocument());
  });

  it('shows all tasks on the All Tasks tab (US-08)', async () => {
    mockAdminApi();
    renderAdminPanel();
    await waitFor(() => expect(screen.getByText('a@example.com')).toBeInTheDocument());
    fireEvent.click(screen.getByTestId('admin-tab-tasks'));
    expect(screen.getByText('Task A')).toBeInTheDocument();
  });

  it('shows the read-only feedback list on the Feedback tab (US-13)', async () => {
    mockAdminApi();
    renderAdminPanel();
    await waitFor(() => expect(screen.getByText('a@example.com')).toBeInTheDocument());
    fireEvent.click(screen.getByTestId('admin-tab-feedback'));
    expect(screen.getByText('3/5')).toBeInTheDocument();
    expect(apiClient.get).toHaveBeenCalledWith('/api/admin/feedback');
  });
});
