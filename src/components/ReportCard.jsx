import { Link } from 'react-router-dom'
import { getUserById } from '../lib/storage'

export default function ReportCard({ report }) {
  const author = getUserById(report.authorId)
  return (
    <article style={styles.card}>
      {report.imageUrl && (
        <div style={styles.imageWrap}>
          <img
            src={report.imageUrl}
            alt={report.title}
            style={styles.image}
            onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop' }}
          />
          <div style={styles.overlay} />
          <div style={styles.topRow}>
            <span style={styles.city}>{report.city}</span>
            <span style={getStatusStyle(report.status)}>{report.status}</span>
          </div>
          <div style={styles.titleBar}>
            <h3 style={styles.titleText}>{report.title}</h3>
          </div>
        </div>
      )}

      <div style={styles.content}>
        <p style={styles.description}>{report.description}</p>
        <div style={styles.footer}>
          <small style={{ color: '#6b7280' }}>By {author ? author.name : 'Unknown'} • {new Date(report.createdAt).toLocaleDateString()}</small>
          <Link to={`/reports/${report.id}`} style={styles.readMore}>View Report</Link>
        </div>
      </div>
    </article>
  )
}

const styles = {
  card: { border: '1px solidrgb(26, 64, 139)', borderRadius: 12, background: '#f3f4f6', overflow: 'hidden', boxShadow: '0 2px 2px rgb(165, 143, 16)' },
  imageWrap: { position: 'relative', height: 160, background: '#f3f4f6' },
  image: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  overlay: { position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.55), rgba(0,0,0,0.0))' },
  topRow: { position: 'absolute', top: 8, left: 8, right: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  city: { fontSize: 12, color: '#065f46', background: '#ecfdf5', padding: '4px 10px', borderRadius: 999, border: '1px solid #a7f3d0' },
  titleBar: { position: 'absolute', bottom: 8, left: 12, right: 12 },
  titleText: { margin: 0, color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.35)' },
  content: { padding: 12, display: 'grid', gap: 8 },
  description: { margin: 0, color: '#374151', maxHeight: 48, overflow: 'hidden' },
  footer: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  readMore: { textDecoration: 'none', color: '#10b981', fontWeight: 600 },
}

function getStatusStyle(status) {
  const baseStyle = { fontSize: 11, padding: '3px 8px', borderRadius: 999, fontWeight: 600, textTransform: 'uppercase' }
  
  switch (status) {
    case 'pending':
      return { ...baseStyle, background: '#fef3c7', color: '#92400e', border: '1px solid #fbbf24' }
    case 'approved':
      return { ...baseStyle, background: '#dbeafe', color: '#1e40af', border: '1px solid #60a5fa' }
    case 'progress':
      return { ...baseStyle, background: '#fef3c7', color: '#92400e', border: '1px solid #fbbf24' }
    case 'resolved':
      return { ...baseStyle, background: '#dcfce7', color: '#166534', border: '1px solid #4ade80' }
    default:
      return { ...baseStyle, background: '#f3f4f6', color: '#374151', border: '1px solid #d1d5db' }
  }
}


