import { NavLink } from 'react-router-dom';
import { LogOut, Users, FileText, ClipboardList } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const linkBase = 'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors';
const linkActive = 'bg-brand-100 text-brand-700';
const linkInactive = 'text-gray-600 hover:bg-gray-100 hover:text-gray-900';

function navLinkClass({ isActive }) {
  return `${linkBase} ${isActive ? linkActive : linkInactive}`;
}

/**
 * Role-aware navigation bar shown above every protected screen (FE-BR4). "My Requests" is
 * available to any authenticated role; "All Requests" to Manager/Admin; "Manage Users" to Admin only.
 */
export default function NavBar() {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <span className="text-lg font-semibold text-brand-700">Leave Management</span>
          <nav className="flex items-center gap-1">
            <NavLink to="/my-requests" className={navLinkClass}>
              <FileText className="h-4 w-4" aria-hidden="true" />
              My Requests
            </NavLink>
            {(user?.role === 'Manager' || user?.role === 'Admin') && (
              <NavLink to="/all-requests" className={navLinkClass}>
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                All Requests
              </NavLink>
            )}
            {user?.role === 'Admin' && (
              <NavLink to="/admin/users" className={navLinkClass}>
                <Users className="h-4 w-4" aria-hidden="true" />
                Manage Users
              </NavLink>
            )}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-900">{user?.name}</p>
            <p className="text-xs text-gray-500">{user?.role}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
