import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/** Redirects non-admin users away from /admin (BR-10, role is lowercase 'admin'). */
export default function RoleGuard({ role, children }) {
  const { role: currentRole } = useAuth();
  if (currentRole !== role) {
    return <Navigate to="/" replace />;
  }
  return children;
}
