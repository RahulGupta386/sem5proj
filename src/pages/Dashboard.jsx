import { useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getCityStats, getReportsByCity, getReportsByStatus } from '../lib/storage'
import ReportCard from '../components/ReportCard'

export default function Dashboard() {
  const { user } = useAuth()
  const city = user?.city || ''
  const [statusFilter, setStatusFilter] = useState('')
  
  const stats = useMemo(() => getCityStats(), [])
  const allReports = useMemo(() => getReportsByCity(city), [city])
  
  // Group reports by status
  const reportsByStatus = useMemo(() => {
    const grouped = {
      pending: allReports.filter(r => r.status === 'pending'),
      approved: allReports.filter(r => r.status === 'approved'),
      progress: allReports.filter(r => r.status === 'progress'),
      resolved: allReports.filter(r => r.status === 'resolved'),
    }
    return grouped
  }, [allReports])
  
  // Status statistics
  const statusStats = useMemo(() => {
    const total = allReports.length
    return {
      pending: reportsByStatus.pending.length,
      approved: reportsByStatus.approved.length,
      progress: reportsByStatus.progress.length,
      resolved: reportsByStatus.resolved.length,
      total
    }
  }, [reportsByStatus, allReports])
  
  // Filtered reports based on status selection
  const filteredReports = useMemo(() => {
    if (!statusFilter) return allReports.filter(r => r.status !== 'pending' && r.status !== 'rejected')
    return getReportsByStatus(statusFilter).filter(r => (!city || r.city === city))
  }, [statusFilter, allReports, city])

  return (
    <div style={styles.wrap}>
      <h2 style={{ marginTop: 0 }}>Dashboard {city ? `– ${city}` : ''}</h2>
      
      {/* Status Statistics */}
      <section style={styles.statusStats}>
        <h3>Report Status Overview</h3>
        <div style={styles.statusGrid}>
          <div style={styles.statusCard}>
            <div style={styles.statusHeader}>Pending</div>
            <div style={styles.statusCount}>{statusStats.pending}</div>
            <div style={styles.statusPercent}>{statusStats.total > 0 ? Math.round((statusStats.pending / statusStats.total) * 100) : 0}%</div>
          </div>
          <div style={styles.statusCard}>
            <div style={styles.statusHeader}>Approved</div>
            <div style={styles.statusCount}>{statusStats.approved}</div>
            <div style={styles.statusPercent}>{statusStats.total > 0 ? Math.round((statusStats.approved / statusStats.total) * 100) : 0}%</div>
          </div>
          <div style={styles.statusCard}>
            <div style={styles.statusHeader}>In Progress</div>
            <div style={styles.statusCount}>{statusStats.progress}</div>
            <div style={styles.statusPercent}>{statusStats.total > 0 ? Math.round((statusStats.progress / statusStats.total) * 100) : 0}%</div>
          </div>
          <div style={styles.statusCard}>
            <div style={styles.statusHeader}>Resolved</div>
            <div style={styles.statusCount}>{statusStats.resolved}</div>
            <div style={styles.statusPercent}>{statusStats.total > 0 ? Math.round((statusStats.resolved / statusStats.total) * 100) : 0}%</div>
          </div>
        </div>
      </section>

      {/* Status Filter */}
      <section style={styles.filterSection}>
        <h3>Filter Reports by Status</h3>
        <div style={styles.filterButtons}>
          <button 
            onClick={() => setStatusFilter('')} 
            style={{ ...styles.filterBtn, ...(statusFilter === '' ? styles.filterBtnActive : {}) }}
          >
            All ({statusStats.total})
          </button>
          <button 
            onClick={() => setStatusFilter('pending')} 
            style={{ ...styles.filterBtn, ...(statusFilter === 'pending' ? styles.filterBtnActive : {}) }}
          >
            Pending ({statusStats.pending})
          </button>
          <button 
            onClick={() => setStatusFilter('approved')} 
            style={{ ...styles.filterBtn, ...(statusFilter === 'approved' ? styles.filterBtnActive : {}) }}
          >
            Approved ({statusStats.approved})
          </button>
          <button 
            onClick={() => setStatusFilter('progress')} 
            style={{ ...styles.filterBtn, ...(statusFilter === 'progress' ? styles.filterBtnActive : {}) }}
          >
            In Progress ({statusStats.progress})
          </button>
          <button 
            onClick={() => setStatusFilter('resolved')} 
            style={{ ...styles.filterBtn, ...(statusFilter === 'resolved' ? styles.filterBtnActive : {}) }}
          >
            Resolved ({statusStats.resolved})
          </button>
        </div>
      </section>

      {/* Reports Grid */}
      <section>
        <h3>Reports {statusFilter ? `- ${statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}` : ''} in {city || 'All Cities'}</h3>
        <div style={styles.grid}>
          {filteredReports.length === 0 && <p>No reports found for the selected criteria.</p>}
          {filteredReports.map(r => <ReportCard key={r.id} report={r} />)}
        </div>
      </section>
    </div>
  )
}

const styles = {
  wrap: { maxWidth: 920, margin: '16px auto', padding: '0 16px' },
  statusStats: { marginBottom: 24 },
  statusGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginTop: 12 },
  statusCard: { 
    border: '1px solid #e5e7eb', 
    borderRadius: 12, 
    padding: 16, 
    background: '#fff',
    textAlign: 'center',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
  },
  statusHeader: { fontSize: 14, color: '#6b7280', marginBottom: 8, fontWeight: 600 },
  statusCount: { fontSize: 32, fontWeight: 700, color: '#111827', marginBottom: 4 },
  statusPercent: { fontSize: 14, color: '#10b981', fontWeight: 600 },
  filterSection: { marginBottom: 24 },
  filterButtons: { display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 },
  filterBtn: { 
    padding: '8px 16px', 
    border: '1px solidrgb(115, 133, 164)',
    borderRadius: 6, 
    background: '#f9fafb', 
    color: '#111827',
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 600,
    transition: 'all 0.2s ease',
    '&:hover': {
      background: '#e5e7eb',
      color: '#111827'
    }
  },
  filterBtnActive: { 
    background: '#10b981', 
    color: '#fff', 
    borderColor: '#10b981' 
  },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 },
}


