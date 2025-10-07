import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>
  if (!user) return <Navigate to="/signin" replace state={{ from: location }} />
  return children
}

export function AdminProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location }} />
  if (!user.isAdmin) return <Navigate to="/signin" replace state={{ from: location }} />
  return children
}


