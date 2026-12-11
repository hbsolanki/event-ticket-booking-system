import { Navigate } from 'react-router-dom'
import { ROUTES } from '../constants.js'
import { useAuth } from '../context/AuthContext.jsx'

function AuthLoadingFallback() {
  return (
    <div role="status" className="min-h-screen flex items-center justify-center text-slate-600">
      Loading...
    </div>
  )
}

/** Guard routes that require an authenticated user. */
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <AuthLoadingFallback />
  }
  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }
  return children
}

/** Guard routes that require an authenticated admin user. */
export function AdminRoute({ children }) {
  const { user, loading, isAdmin } = useAuth()

  if (loading) {
    return <AuthLoadingFallback />
  }
  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }
  if (!isAdmin) {
    return <Navigate to={ROUTES.HOME} replace />
  }
  return children
}
