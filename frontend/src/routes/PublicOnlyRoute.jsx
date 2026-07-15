import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/lib/authStore';
import { tokenStore } from '@/api/client';

/**
 * Keeps signed-in users out of auth pages (login/register).
 */
export default function PublicOnlyRoute({ children }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated) || !!tokenStore.get();
  if (isAuthenticated) return <Navigate to="/app" replace />;
  return children;
}
