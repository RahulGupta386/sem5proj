import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import ReportDetail from './pages/ReportDetail'
import NewReport from './pages/NewReport'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import Profile from './pages/Profile'
import ProtectedRoute, { AdminProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import AdminDashboard from './pages/AdminDashboard'
import AdminLogin from './pages/AdminLogin'
import Features from './pages/Features'

function ConditionalNavbar() {
  const location = useLocation()
  const hide = location.pathname === '/signin' || location.pathname === '/signup' || location.pathname === '/' || location.pathname === '/admin/login' || location.pathname === '/features'
  if (hide) return null
  return <Navbar />
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ConditionalNavbar />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/home" element={(<ProtectedRoute><Home /></ProtectedRoute>)} />
          <Route path="/features" element={<Features />} />
          <Route path="/dashboard" element={(<ProtectedRoute><Dashboard /></ProtectedRoute>)} />
          <Route path="/reports/new" element={(<ProtectedRoute><NewReport /></ProtectedRoute>)} />
          <Route path="/reports/:reportId" element={<ReportDetail />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/profile" element={(<ProtectedRoute><Profile /></ProtectedRoute>)} />
          <Route path="/admin" element={(<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>)} />
          <Route path="/admin/login" element={<AdminLogin />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
