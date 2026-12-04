import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../../src/routes/ProtectedRoute.jsx';

const mockUseAuth = vi.fn();
vi.mock('../../src/context/AuthContext.jsx', () => ({
  useAuth: () => mockUseAuth(),
}));

function renderWithRoute() {
  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <Routes>
        <Route path="/login" element={<div>Login Page</div>} />
        <Route path="/my-requests" element={<div>My Requests Page</div>} />
        <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
          <Route path="/protected" element={<div>Protected Content</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe('ProtectedRoute', () => {
  test('redirects to /login when not authenticated (FE-BR4)', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, user: null, isInitializing: false });
    renderWithRoute();
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  test('redirects to the role-appropriate page when the role is not allowed', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, user: { role: 'Employee' }, isInitializing: false });
    renderWithRoute();
    expect(screen.getByText('My Requests Page')).toBeInTheDocument();
  });

  test('renders the protected content when authenticated and the role is allowed', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, user: { role: 'Admin' }, isInitializing: false });
    renderWithRoute();
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });
});
