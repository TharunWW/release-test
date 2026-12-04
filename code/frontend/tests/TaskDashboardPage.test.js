import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TaskDashboardPage from '../src/pages/TaskDashboardPage';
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

function renderDashboard() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <TaskDashboardPage />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('TaskDashboardPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows the designed empty state when the user has no tasks (US-04)', async () => {
    apiClient.get.mockResolvedValueOnce({ tasks: [] });
    renderDashboard();

    await waitFor(() => expect(screen.getByText('No tasks yet')).toBeInTheDocument());
  });

  it('renders the user\'s own tasks', async () => {
    apiClient.get.mockResolvedValueOnce({
      tasks: [{ id: '1', title: 'Write report', description: 'Due Friday' }],
    });
    renderDashboard();

    await waitFor(() => expect(screen.getByText('Write report')).toBeInTheDocument());
  });
});
