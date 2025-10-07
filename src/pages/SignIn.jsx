import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { Link, useLocation, useNavigate } from 'react-router-dom'

export default function SignIn() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const base = import.meta.env.BASE_URL || '/'
  const hero = base + 'hero2.png'
  const [heroOk, setHeroOk] = useState(true)

  async function submit(e) {
    e.preventDefault()
    setError('')
    try {
      await signIn(email, password)
      const to = location.state?.from?.pathname || '/home'
      navigate(to, { replace: true })
    } catch (err) {
      setError(err.message || 'Failed to sign in')
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.leftCol}>
        <img
          src={heroOk ? hero : base + 'vite.svg'}
          alt="Login illustration"
          style={styles.heroImg}
          onError={() => setHeroOk(false)}
        />
      </div>

      <div style={styles.rightCol}>
        <h1 style={styles.heading}>Welcome back!</h1>
        <p style={styles.subheading}>Please login to continue</p>

        <form onSubmit={submit} style={styles.card}>
          {error && <div style={styles.error}>{error}</div>}

          <div style={styles.inputRow}>
            <span style={styles.icon} aria-hidden>📧</span>
            <input placeholder="Your Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required style={styles.inputField} />
          </div>

          <div style={styles.inputRow}>
            <span style={styles.icon} aria-hidden>🔒</span>
            <input placeholder="Your Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required style={styles.inputField} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#6b7280' }}>
              <input type="checkbox" /> Remember me
            </label>
            <button type="button" style={{ background: 'none', border: 'none', color: '#6b7280', fontSize: 12 }}>Forgot password?</button>
          </div>

          <button type="submit" style={styles.primaryBtn}>Log in</button>

          <div style={styles.dividerText}>or login using</div>
          <div style={styles.socialRow}>
            <button type="button" style={{...styles.socialBtn, background: '#fff', border: '1px solid #e5e7eb', color: '#111827'}}>G</button>
            <button type="button" style={{...styles.socialBtn, background: '#1d4ed8', color: '#fff'}}>f</button>
          </div>

          <p style={{ margin: 0, textAlign: 'center', color: '#6b7280', fontSize: 12 }}>
            New here? <Link to="/signup">Create an account</Link>
          </p>

          {/* Removed destructive reset button to prevent accidental data loss */}
        </form>
      </div>
    </div>
  )
}

const styles = {
  page: { height: '100vh', width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'center', padding: '24px 32px', overflow: 'hidden', background: 'linear-gradient(120deg,rgb(186, 216, 255),rgb(246, 184, 184) 50%,rgb(255, 223, 181))' },
  leftCol: { display: 'grid', justifyItems: 'center', alignContent: 'center' },
  heroImg: { width: '80%', maxWidth: 520, height: 'auto', objectFit: 'contain', maxHeight: '70vh' },

  rightCol: { display: 'grid', justifyItems: 'start', alignContent: 'center', gap: 8 },
  heading: { margin: 0, fontSize: 32, fontWeight: 800 },
  subheading: { margin: 0, color: '#6b7280' },

  card: { width: '100%', maxWidth: 520, display: 'grid', gap: 12, padding: 16, background: '#e5e7eb', borderRadius: 12 },
  inputRow: { display: 'grid', gridTemplateColumns: '28px 1fr', alignItems: 'center', gap: 8, background: '#fff', borderRadius: 12, padding: '10px 12px', border: '1px solid #e5e7eb' },
  icon: { display: 'inline-grid', placeItems: 'center', color: '#6b7280' },
  inputField: { border: 'none', outline: 'none', padding: '8px 4px', fontSize: 14, background: 'transparent' ,color: '#111827'},
  primaryBtn: { background: '#2563eb', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 14px', fontWeight: 600 },
  dividerText: { textAlign: 'center', color: '#6b7280', fontSize: 12 },
  socialRow: { display: 'flex', gap: 12, justifyContent: 'center' },
  socialBtn: { width: 36, height: 36, borderRadius: 999, border: 'none' },
  error: { background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca', padding: 8, borderRadius: 6 },
}


