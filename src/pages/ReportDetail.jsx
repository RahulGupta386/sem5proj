import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { addComment, getCommentsForReport, getReportById, getUserById } from '../lib/storage'
import { useAuth } from '../context/AuthContext'

export default function ReportDetail() {
  const { reportId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [content, setContent] = useState('')
  const [version, setVersion] = useState(0)

  const report = useMemo(() => getReportById(reportId), [reportId])
  const comments = useMemo(() => getCommentsForReport(reportId), [reportId, version])
  const author = report ? getUserById(report.authorId) : null

  if (!report) return (
    <div style={styles.wrap}>
      <p>Report not found.</p>
      <button onClick={() => navigate(-1)} style={styles.btnSecondary}>Go back</button>
    </div>
  )

  // Block access to rejected or pending reports for non-admins; allow admins to review
  const isHiddenForViewer = (report.status === 'rejected' || report.status === 'pending') && !user?.isAdmin
  if (isHiddenForViewer) return (
    <div style={styles.wrap}>
      <p>This report is not available.</p>
      <button onClick={() => navigate(-1)} style={styles.btnSecondary}>Go back</button>
    </div>
  )

  function submitComment(e) {
    e.preventDefault()
    if (!user) return
    if (!content.trim()) return
    addComment({ reportId: report.id, content }, user.id)
    setContent('')
    setVersion(v => v + 1)
  }

  return (
    <div style={styles.wrap}>
      <button onClick={() => { if (window.history.length > 1) navigate(-1); else navigate('/home') }} style={{ ...styles.link, background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>&larr; Back</button>
      <h2 style={{ marginTop: 8 }}>{report.title}</h2>
      <div style={{ color: '#6b7280', marginBottom: 8 }}>
        {author ? author.name : 'Unknown'} • {report.city} • {new Date(report.createdAt).toLocaleString()}
      </div>
      {report.location && (
        <div style={{ color: '#4b5563', marginBottom: 12, fontSize: 14 }}>
          <strong>Location:</strong> {report.location}
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <span style={getStatusStyle(report.status)}>{report.status}</span>
      </div>
      <p style={{ color: '#374151' }}>{report.description}</p>
      {report.imageUrl && (
        <img src={report.imageUrl} alt="report" style={{ width: '100%', borderRadius: 8, marginTop: 8, objectFit: 'cover' }} />
      )}

      <section style={{ marginTop: 16 }}>
        <h3>Comments</h3>
        {comments.length === 0 && <p>No comments yet.</p>}
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
          {comments.map(c => {
            const a = getUserById(c.authorId)
            return (
              <li key={c.id} style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 12 }}>
                <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>{a ? a.name : 'Unknown'} • {new Date(c.createdAt).toLocaleString()}</div>
                <div>{c.content}</div>
              </li>
            )
          })}
        </ul>

        {user ? (
          <form onSubmit={submitComment} style={{ marginTop: 12, display: 'grid', gap: 8 }}>
            <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Add a comment" rows={3} style={styles.textarea} />
            <button type="submit" style={styles.btn}>Post Comment</button>
          </form>
        ) : (
          <p style={{ marginTop: 12 }}>Please <Link to="/signin">sign in</Link> to comment.</p>
        )}
      </section>
    </div>
  )
}

const styles = {
  wrap: { maxWidth: 720, margin: '16px auto', padding: '0 16px' },
  link: { textDecoration: 'none', color: '#10b981' },
  btn: { background: '#10b981', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 12px' },
  btnSecondary: { background: '#f3f4f6', color: '#111827', border: '1px solid #e5e7eb', borderRadius: 6, padding: '8px 12px' },
  textarea: { border: '1px solid #d1d5db', borderRadius: 6, padding: '8px 12px', resize: 'vertical' },
}

function getStatusStyle(status) {
  const baseStyle = { fontSize: 12, padding: '6px 12px', borderRadius: 999, fontWeight: 600, textTransform: 'uppercase' }
  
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


