import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Spinner from '../components/common/Spinner.jsx';

function roleHomePath(role) {
  if (role === 'Admin') return '/admin/users';
  if (role === 'Manager') return '/all-requests';
  return '/my-requests';
}

/**
 * Route guard (FE-BR4). Used as a layout route wrapping <Outlet/> — checks
 * isAuthenticated, and optionally that the user's role is in allowedRoles.
 */
export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user, isInitializing } = useAuth();

  if (isInitializing) {
    return <Spinner label="Checking your session…" />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={roleHomePath(user.role)} replace />;
  }

  return <Outlet />;
}
