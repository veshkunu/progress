import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/lib/authStore';
import { tokenStore } from '@/api/client';

/**
 * Gate for authenticated routes. Redirects to /login, remembering where
 * the user was headed so we can bounce back after sign-in.
 */
export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated) || !!tokenStore.get();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}
