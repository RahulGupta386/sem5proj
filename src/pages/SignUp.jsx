import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { MAHARASHTRA_CITIES, isValidMaharashtraCity } from '../lib/cities'
import { Link, useNavigate } from 'react-router-dom'

export default function SignUp() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [city, setCity] = useState('')
  const [error, setError] = useState('')
  const base = import.meta.env.BASE_URL || '/'
  const hero = base + 'hero2.png'
  const [heroOk, setHeroOk] = useState(true)

  async function submit(e) {
    e.preventDefault()
    setError('')
    try {
      if (!isValidMaharashtraCity(city)) {
        setError('Please select a valid city from the list')
        return
      }
      await signUp({ name, email, password, city })
      navigate('/home')
    } catch (err) {
      setError(err.message || 'Failed to sign up')
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.leftCol}>
        <img
          src= "hero3.png"
          alt="Sign up illustration"
          style={styles.heroImg}
          onError={() => setHeroOk(false)}
        />
      </div>

      <div style={styles.rightCol}>
        <h1 style={styles.heading}>Join us today!</h1>
        <p style={styles.subheading}>Sign up now to become a member.</p>

        <form onSubmit={submit} style={styles.card}>
          {error && <div style={styles.error}>{error}</div>}

          <div style={styles.inputRow}>
            <span style={styles.icon} aria-hidden>👤</span>
            <input placeholder="Your Full Name" value={name} onChange={e => setName(e.target.value)} required style={styles.inputField} />
          </div>

          <div style={styles.inputRow}>
            <span style={styles.icon} aria-hidden>✉️</span>
            <input placeholder="Your Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required style={styles.inputField} />
          </div>

          <div style={styles.inputRow}>
            <span style={styles.icon} aria-hidden>🔒</span>
            <input placeholder="Your Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required style={styles.inputField} />
          </div>

          <div style={styles.inputRow}>
            <span style={styles.icon} aria-hidden>📍</span>
            <select value={city} onChange={e => setCity(e.target.value)} required style={styles.inputField}>
              <option value="" disabled>Select your city</option>
              {MAHARASHTRA_CITIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <button type="submit" style={styles.primaryBtn}>Sign up</button>

          <div style={styles.dividerText}>or sign up using</div>
          <div style={styles.socialRow}>
            <button type="button" style={{...styles.socialBtn, background: '#fff', border: '1px solid #e5e7eb', color: '#111827'}}>G</button>
            <button type="button" style={{...styles.socialBtn, background: '#1d4ed8', color: '#fff'}}>f</button>
          </div>

          <div style={styles.footerNote}>
            <span>Already have an account? </span>
            <Link to="/signin">Log in</Link>
          </div>
        </form>
      </div>
    </div>
  )
}

const styles = {
  page: { height: '100vh', minHeight: '100vh', width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'center', padding: '24px 32px', overflow: 'hidden', background: 'linear-gradient(to right, #70e1f5, #ffd194)' },
  leftCol: { display: 'grid', justifyItems: 'center', alignContent: 'center', position: 'relative' },
  backBtn: { position: 'absolute', left: 0, top: 0, background: 'transparent', border: '1px solid #e5e7eb', borderRadius: 999, width: 36, height: 36 },
  heroImg: { width: '80%', maxWidth: 520, height: 'auto', objectFit: 'contain', maxHeight: '70vh' },

  rightCol: { display: 'grid', justifyItems: 'start', alignContent: 'center', gap: 8 },
  heading: { margin: 0, fontSize: 32, fontWeight: 800 },
  subheading: { margin: 0, color: '#6b7280' },

  card: { width: '100%', maxWidth: 520, display: 'grid', gap: 12, padding: 16, background: '#e5e7eb', borderRadius: 12 },
  inputRow: { display: 'grid', gridTemplateColumns: '28px 1fr', alignItems: 'center', gap: 8, background: '#fff', borderRadius: 12, padding: '10px 12px', border: '1px solid #e5e7eb', color: 'black' },
  icon: { display: 'inline-grid', placeItems: 'center', color: '#6b7280' },
  inputField: { border: 'none', outline: 'none', padding: '8px 4px', fontSize: 14, background: 'transparent', color: 'black' },
  primaryBtn: { background: '#2563eb', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 14px', fontWeight: 600 },
  dividerText: { textAlign: 'center', color: '#6b7280', fontSize: 12 },
  socialRow: { display: 'flex', gap: 12, justifyContent: 'center' },
  socialBtn: { width: 36, height: 36, borderRadius: 999, border: 'none' },
  footerNote: { textAlign: 'center', color: '#6b7280', fontSize: 12 },
}


