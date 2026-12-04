import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="border-b border-neutral-200 bg-neutral-0">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold text-neutral-900">
          <span aria-hidden="true">✅</span>
          Task Manager
        </Link>

        {user && (
          <nav className="flex items-center gap-4">
            <Link to="/" className="text-sm font-medium text-neutral-600 hover:text-brand-600">
              My Tasks
            </Link>
            {role === 'admin' && (
              <Link to="/admin" className="text-sm font-medium text-neutral-600 hover:text-brand-600">
                Admin Panel
              </Link>
            )}
            <span className="hidden text-sm text-neutral-400 sm:inline">{user.email}</span>
            <button type="button" className="btn-secondary" onClick={handleLogout}>
              Log out
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
