import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import ProtectedLayout from './components/layout/ProtectedLayout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx';
import MyRequestsPage from './pages/MyRequestsPage.jsx';
import AllRequestsPage from './pages/AllRequestsPage.jsx';

/** Sends an authenticated user from "/" to their role's landing screen. */
function RoleHomeRedirect() {
  const { user } = useAuth();
  if (user.role === 'Admin') return <Navigate to="/admin/users" replace />;
  if (user.role === 'Manager') return <Navigate to="/all-requests" replace />;
  return <Navigate to="/my-requests" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<RoleHomeRedirect />} />
          <Route path="/my-requests" element={<MyRequestsPage />} />

          <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
            <Route path="/admin/users" element={<AdminUsersPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['Manager', 'Admin']} />}>
            <Route path="/all-requests" element={<AllRequestsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
