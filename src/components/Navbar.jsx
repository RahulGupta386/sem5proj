import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const base = import.meta.env.BASE_URL || '/'
  const logoSrc = base + 'logo.png'

  return (
    <nav style={styles.nav}>
      <div style={styles.left}>
        <Link to={user ? "/home" : "/"} style={styles.brand}>
          <img
            src={logoSrc}
            alt="CivicSphere Logo"
            style={styles.brandLogo}
          />
          <span style={styles.brandText}>CivicSphere</span>
        </Link>
        <NavLink to="/home" style={styles.link}>Home</NavLink>
        <NavLink to="/dashboard" style={styles.link}>Dashboard</NavLink>
        {user?.isAdmin && <NavLink to="/admin" style={styles.link}>Admin</NavLink>}
        {user && <NavLink to="/reports/new" style={styles.link}>New Report</NavLink>}
      </div>
      <div style={styles.right}>
        {!user && (
          <>
            <NavLink to="/admin/login" style={styles.link}>Admin Login</NavLink>
            <NavLink to="/signin" style={styles.link}>Sign in</NavLink>
            <NavLink to="/signup" style={styles.primaryBtn}>Sign up</NavLink>
          </>
        )}
        {user && (
          <>
            <NavLink to="/profile" style={styles.link}>{user.name} ({user.city})</NavLink>
            <button onClick={signOut} style={styles.outlineBtn}>Sign out</button>
          </>
        )}
      </div>
    </nav>
  )
}

const styles = {
  nav: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: '1px solid #e5e7eb',
    position: 'sticky',
    top: 0,
    background: '#fff',
    zIndex: 10,
  },
  left: { display: 'flex', gap: 12, alignItems: 'center' },
  right: { display: 'flex', gap: 12, alignItems: 'center' },
  brand: { 
    display: 'flex', 
    alignItems: 'center', 
    gap: 8, 
    textDecoration: 'none', 
    marginRight: 8 
  },
  brandLogo: { width: 40, height: 40, objectFit: 'contain' },
  brandText: { fontSize: 18, fontWeight: 600, color: '#111827' },
  link: { color: '#374151', textDecoration: 'none' },
  primaryBtn: { color: '#fff', background: '#10b981', border: 'none', padding: '8px 12px', borderRadius: 6, textDecoration: 'none' },
  outlineBtn: { color: '#065f46', background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '8px 12px', borderRadius: 6 },
}


