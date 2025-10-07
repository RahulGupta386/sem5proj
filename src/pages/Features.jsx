import { Link, useNavigate } from 'react-router-dom'

export default function Features() {
  const navigate = useNavigate()
  const base = import.meta.env.BASE_URL || '/'
  const logoSrc = base + 'logo.png'
  return (
    <div>
      <header style={styles.topbar}>
        <div style={styles.brandWrap}>
          <img src={logoSrc} alt="CivicSphere Logo" style={styles.brandLogo} />
          <span style={styles.brandText}>CivicSphere</span>
        </div>
        <nav style={styles.navLinks}>
          <button onClick={() => navigate('/')} style={styles.navBtn}>Home</button>
          <button style={{...styles.navBtn, ...styles.navBtnActive}}>Features</button>
          <button onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })} style={styles.navBtn}>About</button>
        </nav>
        <div style={styles.authBtns}>
          <Link to="/signin" style={styles.loginBtn}>Login</Link>
          <Link to="/signup" style={styles.signupBtn}>Sign Up</Link>
        </div>
      </header>

      <div style={styles.page}>
        <header style={styles.header}>
          <h1 style={{ margin: 0 }}>How CivicSphere Works</h1>
          <p style={{ margin: 0, color: '#6b7280' }}>Spot → Capture → Report → Share → Resolve</p>
        </header>

      <section style={styles.section}>
        <p style={styles.intro}>
          CivicSphere helps citizens report environmental issues quickly and transparently. Create a report with a
          photo, city, and location; our admins verify it, and the community stays updated until it is resolved.
        </p>

        <div style={styles.flowWrap}>
          <div style={styles.step}>
            <div style={styles.stepIcon}>👀</div>
            <div style={styles.stepTitle}>Spot</div>
            <div style={styles.stepText}>Notice an environmental issue around you.</div>
          </div>
          <div style={styles.arrow}>→</div>
          <div style={styles.step}>
            <div style={styles.stepIcon}>📸</div>
            <div style={styles.stepTitle}>Capture</div>
            <div style={styles.stepText}>Take a clear photo for evidence.</div>
          </div>
          <div style={styles.arrow}>→</div>
          <div style={styles.step}>
            <div style={styles.stepIcon}>📝</div>
            <div style={styles.stepTitle}>Report</div>
            <div style={styles.stepText}>Submit details with city and location on CivicSphere.</div>
          </div>
          <div style={styles.arrow}>→</div>
          <div style={styles.step}>
            <div style={styles.stepIcon}>📣</div>
            <div style={styles.stepTitle}>Share</div>
            <div style={styles.stepText}>Inform others and discuss in comments.</div>
          </div>
          <div style={styles.arrow}>→</div>
          <div style={styles.step}>
            <div style={styles.stepIcon}>✅</div>
            <div style={styles.stepTitle}>Resolve</div>
            <div style={styles.stepText}>Admins verify and track progress to resolution.</div>
          </div>
        </div>

        <div style={styles.featuresGrid}>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>🔍</div>
            <div>
              <div style={styles.featureTitle}>City-Focused Reporting</div>
              <div style={styles.featureText}>Organized by city so local teams can act fast.</div>
            </div>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>🔒</div>
            <div>
              <div style={styles.featureTitle}>Verification Queue</div>
              <div style={styles.featureText}>All new reports are reviewed for accuracy.</div>
            </div>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>🗂️</div>
            <div>
              <div style={styles.featureTitle}>Status Tracking</div>
              <div style={styles.featureText}>From pending to approved, in‑progress, and resolved.</div>
            </div>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>🤝</div>
            <div>
              <div style={styles.featureTitle}>Community Updates</div>
              <div style={styles.featureText}>Discuss and follow issues through comments.</div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <Link to="/signup" style={styles.cta}>Get Started</Link>
        </div>
      </section>
      </div>
    </div>
  )
}

const styles = {
  topbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 32px', boxShadow: '0 1px 2px rgba(0,0,0,0.06)', background: '#ffffff', position: 'sticky', top: 0, zIndex: 5 },
  brandWrap: { display: 'flex', alignItems: 'center', gap: 8 },
  brandLogo: { width: 40, height: 40, objectFit: 'contain' },
  brandText: { fontSize: 18, fontWeight: 600 },
  navLinks: { display: 'flex', gap: 24, color: '#374151' },
  navBtn: { background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#374151', borderBottom: '2px solid transparent', paddingBottom: 4, fontSize: 16 },
  navBtnActive: { color: '#2563eb', borderBottomColor: '#2563eb' },
  authBtns: { display: 'flex', gap: 12, alignItems: 'center' },
  loginBtn: { background: '#e5e7eb', color: '#111827', padding: '8px 12px', borderRadius: 8, textDecoration: 'none' },
  signupBtn: { background: '#2563eb', color: '#fff', padding: '8px 12px', borderRadius: 8, textDecoration: 'none' },
  page: { maxWidth: 1000, margin: '0 auto', padding: '24px 16px' },
  header: { display: 'grid', gap: 4, marginBottom: 12 },
  section: { border: '1px solid #e5e7eb', borderRadius: 12, padding: 16, background: '#fff' },
  intro: { color: '#4b5563', marginTop: 0, marginBottom: 12 },
  flowWrap: { display: 'flex', gap: 12, alignItems: 'stretch', justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: 16 },
  step: { flex: '1 1 160px', minWidth: 160, background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 12, padding: 12, display: 'grid', justifyItems: 'start', gap: 6 },
  stepIcon: { fontSize: 24 },
  stepTitle: { fontWeight: 700 },
  stepText: { color: '#6b7280', fontSize: 14 },
  arrow: { display: 'grid', placeItems: 'center', fontSize: 20, color: '#9ca3af', padding: '0 4px' },
  featuresGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 },
  featureCard: { display: 'grid', gridTemplateColumns: '36px 1fr', gap: 8, alignItems: 'flex-start', background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: 12, padding: 12 },
  featureIcon: { fontSize: 22 },
  featureTitle: { fontWeight: 700 },
  featureText: { color: '#4b5563', fontSize: 14 },
  cta: { background: '#2563eb', color: '#fff', textDecoration: 'none', padding: '10px 14px', borderRadius: 10 }
}


