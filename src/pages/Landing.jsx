import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function LandingPage() {
  const [active, setActive] = useState("Home");
  const [logoOk, setLogoOk] = useState(true);
  const [heroOk, setHeroOk] = useState(true);
  const navigate = useNavigate();
  const base = import.meta.env.BASE_URL || '/';
  const logoSrc = base + 'logo.png';
  const heroSrc = base + 'hero.png';

  function handleNavClick(link) {
    setActive(link)
    if (link === 'Features') {
      navigate('/features')
    } else if (link === 'Home') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <div style={styles.page}>
      <header className="landing-fade-in" style={{ ...styles.header, '--delay': '0ms' }}>
        <div style={styles.brandWrap}>
          <img
            src={logoOk ? logoSrc : base + 'logo.png'}
            alt="CivicSphere Logo"
            style={styles.brandLogo}
            onError={() => setLogoOk(false)}
          />
          <span style={styles.brandText}>CivicSphere</span>
        </div>

        <nav style={styles.navLinks}>
          {['Home', 'Features', 'About'].map(link => (
            <button
              key={link}
              onClick={() => handleNavClick(link)}
              style={{
                ...styles.navBtn,
                ...(active === link ? styles.navBtnActive : null),
              }}
            >
              {link}
            </button>
          ))}
        </nav>

        <div style={styles.authBtns}>
          <Link to="/signin" style={styles.loginBtn}>Login</Link>
          <Link to="/signup" style={styles.signupBtn}>Sign Up</Link>
        </div>
      </header>

      <main className="landing-hero landing-fade-in" style={{ ...styles.hero, '--delay': '120ms' }}>
        <div className="landing-fade-in" style={{ ...styles.heroText, '--delay': '220ms' }}>
          <h1 className="landing-fade-in" style={{ ...styles.title, '--delay': '320ms' }}>
            Your Community,
            <br />
            Your Responsibility,
            <br />
            Your <span style={styles.accent}>CivicSphere</span>
          </h1>
          <p className="landing-fade-in" style={{ ...styles.tagline, '--delay': '420ms' }}>Together for Safer, Cleaner, and Stronger Cities.</p>

          <Link to="/signup" className="landing-cta-primary landing-fade-in" style={{ ...styles.ctaPrimary, '--delay': '520ms' }}>
            Let’s Get Started! <span aria-hidden>→</span>
          </Link>
        </div>

        <div style={styles.heroArtWrap}>
          <img
            src={heroOk ? heroSrc : base + 'vite.svg'}
            alt="Hero Illustration"
            style={styles.heroArt}
            onError={() => setHeroOk(false)}
          />
        </div>
      </main>

      {/* Features content has been moved to /features standalone page */}
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Helvetica, Arial, sans-serif' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 32px', boxShadow: '0 1px 2px rgba(0,0,0,0.06)', background: '#ffffff' },
  brandWrap: { display: 'flex', alignItems: 'center', gap: 8 },
  brandLogo: { width: 60, height: 60, objectFit: 'contain' },
  brandText: { fontSize: 20, fontWeight: 600 },
  navLinks: { display: 'flex', gap: 24, color: '#374151' },
  navBtn: { background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#374151', borderBottom: '2px solid transparent', paddingBottom: 4, fontSize: 18 },
  navBtnActive: { color: '#2563eb', borderBottomColor: '#2563eb' },
  authBtns: { display: 'flex', gap: 12, alignItems: 'center' },
  loginBtn: { background: '#e5e7eb', color: '#111827', padding: '8px 12px', borderRadius: 8, textDecoration: 'none' },
  signupBtn: { background: '#2563eb', color: '#fff', padding: '8px 12px', borderRadius: 8, textDecoration: 'none' },

  hero: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, padding: '48px 64px', background: 'linear-gradient(120deg,rgb(186, 216, 255),rgb(246, 184, 184) 50%,rgb(255, 223, 181))',height: '75vh' },
  heroText: { maxWidth: 640, flex: '1 1 auto' },
  title: { fontSize: 56, lineHeight: 1.1, fontWeight: 800, margin: 0, marginBottom: 12 },
  accent: { color: '#10b981' },
  tagline: { color: '#4b5563', fontSize: 18, marginTop: 0, marginBottom: 24 },
  ctaPrimary: { display: 'inline-flex', alignItems: 'center', gap: 8, background: '#2563eb', color: '#fff', padding: '12px 18px', borderRadius: 12, textDecoration: 'none', boxShadow: '0 6px 16px rgba(37,99,235,0.3)' },
  heroArtWrap: { display: 'flex', justifyContent: 'center', alignItems: 'center', flex: '0 0 420px', minWidth: 260 },
  heroArt: { width: '100%', maxWidth: 520, height: 'auto', objectFit: 'contain' },

  // Features section
  features: { padding: '48px 64px', background: '#ffffff' },
  featuresTitle: { fontSize: 32, fontWeight: 800, margin: 0, marginBottom: 8 },
  featuresIntro: { color: '#4b5563', marginTop: 0, marginBottom: 24 },
  flowWrap: { display: 'flex', gap: 12, alignItems: 'stretch', justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: 24 },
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
}
