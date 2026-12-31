import { Navigate, Outlet } from 'react-router'
import { LoadingScreen } from '../../shared/components/LoadingScreen'
import { useAuth } from './useAuth'

// Route guard: everything nested under it requires an authenticated session.
export function RequireAuth() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) return <LoadingScreen />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <Outlet />
}
