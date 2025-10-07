import { useEffect, useMemo, useState } from 'react'
import { MAHARASHTRA_CITIES, isValidMaharashtraCity } from '../lib/cities'
import { getReportsPublic, getReportsByCityPublic, updateReport, deleteReport } from '../lib/storage'
import ReportCard from '../components/ReportCard'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { user } = useAuth()
  const [cityFilter, setCityFilter] = useState(user?.city || '')
  const [seeded, setSeeded] = useState(0)
  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    if (!user) return
    // No demo purge to avoid accidentally removing user-created reports with similar titles

    // Normalize user city to allowed list (e.g., 'Kalyan' -> 'Kalyan-Dombivli')
    const cityAliases = {
      'Kalyan': 'Kalyan-Dombivli',
      'Kalyan Dombivli': 'Kalyan-Dombivli',
    }
    const normalizeCity = (c) => {
      const trimmed = String(c || '').trim()
      const alias = cityAliases[trimmed]
      return alias || (isValidMaharashtraCity(trimmed) ? trimmed : '')
    }
    const userCity = normalizeCity(user.city)

    const demos = [
      {
        title: 'River Plastic Cleanup Needed',
        description: 'Large amounts of plastic waste observed along the riverbank after recent rains. Requesting a community cleanup event and more bins.',
        city: userCity || '',
        location: 'Ulhas river',
        status: 'pending',
        imageUrl:"https://images.catchnews.com/upload/2017/07/18/LEAD_greenotech-2_72379_730x419-m.jpg",
      },
      {
        title: 'Park Trees Damaged by Storm',
        description: 'Several trees have broken branches blocking the walking paths. City services should be notified for safe removal.',
        city: userCity || '',
        location: 'Central Park east trail',
        status: 'approved',
        imageUrl: 'https://embarkservices.com/wp-content/uploads/2023/09/1200x0-4.jpg',
      },
      {
        title: 'Potholes on Main Road',
        description: 'Multiple large potholes creating hazardous driving conditions. Requesting urgent road maintenance and signage.',
        city: userCity || '',
        location: 'Agra Road',
        status: 'progress',
        imageUrl: 'https://images.unsplash.com/photo-1602491673981-3f9d3a551f6a?q=80&w=1200&auto=format&fit=crop',
      },
      {
        title: 'Illegal Dumping by Construction Site',
        description: 'Piles of rubble and plastic dumped beside the fence. Requesting inspection and cleanup to prevent runoff.',
        city: userCity || '',
        location: 'Ganesh Ghat Road',
        status: 'resolved',
        imageUrl: 'https://images.unsplash.com/photo-1503595859-2f7b17be2183?q=80&w=1200&auto=format&fit=crop',
      },
      {
        title: 'Haze Reducing Air Quality Downtown',
        description: 'Thick haze visible across the skyline this evening. Possible nearby burn or high pollution levels.',
        city: userCity || '',
        location: 'Downtown riverwalk',
        status: 'pending',
        imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRXHs5iZdJTRAouqpfbbtvqfHkFSG15hM0UDQ&s',
      },
      {
        title: 'Broken Streetlights Along Main Avenue',
        description: 'Multiple lamps are out making the sidewalk unsafe at night. Please schedule repairs.',
        city: userCity || '',
        location: 'Main Station bus stop',
        status: 'approved',
        imageUrl: 'https://media.istockphoto.com/id/598171880/photo/broken-lamp.jpg?s=612x612&w=0&k=20&c=4LjHvpVxg0VUttmbWQtYBF5cS7R_9GVyTuKcXcEJCjw=',
      },
      // New multi-city demos
      {
        title: 'Beach Litter Cleanup Needed',
        description: 'Significant plastic litter along the shoreline affecting visitors and wildlife.',
        city: 'Mumbai',
        location: 'Juhu Beach entrance 2',
        status: 'pending',
        imageUrl: 'https://images.unsplash.com/photo-1543424912-0eec2a4ff211?q=80&w=1200&auto=format&fit=crop',
      },
      {
        title: 'Broken Footpath Tiles',
        description: 'Damaged sidewalk tiles posing a tripping hazard for pedestrians.',
        city: 'Pune',
        location: 'FC Road junction',
        status: 'approved',
        imageUrl: 'https://images.unsplash.com/photo-1526481280698-76601a6f3b9b?q=80&w=1200&auto=format&fit=crop',
      },
    ]

    // No demo seeding anymore
    const existing = getReportsPublic()
    // Upgrade any existing demo reports that still point to local hero images or blocked thumbnail hosts
    const titleToPreferredImage = {
      'River Plastic Cleanup Needed': 'https://images.catchnews.com/upload/2017/07/18/LEAD_greenotech-2_72379_730x419-m.jpg',
      'Park Trees Damaged by Storm': 'https://embarkservices.com/wp-content/uploads/2023/09/1200x0-4.jpg',
      'Potholes on Main Road': 'https://www.nbmcw.com/images/31-Roads/43960-Repairing-Potholes-1.webp',
      'Illegal Dumping by Construction Site': 'https://images.mid-day.com/images/images/2024/aug/Illegal-debris-dumping_d.jpg',
      'Haze Reducing Air Quality Downtown': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRXHs5iZdJTRAouqpfbbtvqfHkFSG15hM0UDQ&s',
      'Broken Streetlights Along Main Avenue': 'https://media.istockphoto.com/id/598171880/photo/broken-lamp.jpg?s=612x612&w=0&k=20&c=4LjHvpVxg0VUttmbWQtYBF5cS7R_9GVyTuKcXcEJCjw=',
      'Beach Litter Cleanup Needed': 'https://images.unsplash.com/photo-1543424912-0eec2a4ff211?q=80&w=1200&auto=format&fit=crop',
      'Noise Pollution Near IT Park': 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?q=80&w=1200&auto=format&fit=crop',
      'Overflowing Garbage Bins': 'https://images.unsplash.com/photo-1565381653865-5fc3e988b92a?q=80&w=1200&auto=format&fit=crop',
      'Waterlogging After Rain': 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?q=80&w=1200&auto=format&fit=crop',
      'Broken Footpath Tiles': 'https://images.unsplash.com/photo-1526481280698-76601a6f3b9b?q=80&w=1200&auto=format&fit=crop',
      'Illegal Parking Blocking Lane': 'https://images.unsplash.com/photo-1519608425089-7f3bfa0f2d52?q=80&w=1200&auto=format&fit=crop',
    }
    // Preferred locations for demo titles – keep storage in sync with code
    const titleToPreferredLocation = {
      'River Plastic Cleanup Needed': 'Ulhas river',
      'Park Trees Damaged by Storm': 'Central Park east trail',
      'Potholes on Main Road': 'Agra Road',
      'Illegal Dumping by Construction Site': 'Ganesh Ghat Road',
      'Haze Reducing Air Quality Downtown': 'Downtown riverwalk',
      'Broken Streetlights Along Main Avenue': 'Main Station bus stop',
      'Beach Litter Cleanup Needed': 'Juhu Beach entrance 2',
      'Noise Pollution Near IT Park': 'Outer Ring Rd, ITPL',
      'Overflowing Garbage Bins': 'Connaught Place Block A',
      'Waterlogging After Rain': 'Salt Lake Sector 1',
      'Broken Footpath Tiles': 'FC Road junction',
      'Illegal Parking Blocking Lane': 'T. Nagar market road',
    }
    let changed = false
    existing.forEach((r, idx) => {
      const preferred = titleToPreferredImage[r.title]
      const isPlaceholder = r.imageUrl?.includes('/hero') || r.imageUrl === ''
      const isBlockedThumb = r.imageUrl?.includes('encrypted-tbn0.gstatic.com')
      const isOutdated = preferred && r.imageUrl !== preferred
      if (preferred && (isPlaceholder || isBlockedThumb || isOutdated)) {
        updateReport(r.id, { imageUrl: preferred })
        changed = true
      }
      // Remove legacy 'Oil Sheen Near Dock Area' demo if present
      if (r.title === 'Oil Sheen Near Dock Area') {
        deleteReport(r.id)
        changed = true
      }
      // No author reassignment
      // Sync location to preferred mapping (update if missing or changed)
      if (r.title in titleToPreferredLocation) {
        const loc = titleToPreferredLocation[r.title]
        if (!r.location || r.location !== loc) {
          updateReport(r.id, { location: loc })
          changed = true
        }
      }
      // Note: Status sync removed to preserve admin changes
      // Admin-approved statuses should not be overridden by demo data
    })

    // No demo creation

    if (changed) setSeeded(v => v + 1)
  }, [user])

  // Refresh when reports change elsewhere (e.g., admin updates status)
  useEffect(() => {
    const bump = () => setRefreshTick(v => v + 1)
    const onStorage = (e) => {
      if (e.key === 'envreport_reports' || e.key === 'envreport_reports_updated_at') bump()
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('reports-updated', bump)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('reports-updated', bump)
    }
  }, [])

  const reports = useMemo(() => {
    const base = cityFilter ? getReportsByCityPublic(cityFilter) : getReportsPublic()
    // Show verified and in-progress reports
    return base.filter(r => (r.status === 'approved' || r.status === 'resolved' || r.status === 'progress'))
  }, [cityFilter, seeded, refreshTick])

  return (
    <div style={styles.wrap}>
      <div style={styles.header}> 
        <h2 style={{ margin: 0 }}>Latest Reports</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <select
            value={cityFilter}
            onChange={e => setCityFilter(e.target.value)}
            style={styles.input}
          >
            <option value="">All cities</option>
            {MAHARASHTRA_CITIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button onClick={() => setCityFilter(user?.city || '')} style={styles.btn}>My City</button>
          <button onClick={() => setCityFilter('')} style={styles.btnSecondary}>Clear</button>
        </div>
      </div>

      <div style={styles.grid}>
        {reports.length === 0 && <p>No reports yet.</p>}
        {reports.map(r => (
          <ReportCard key={r.id} report={r} />
        ))}
      </div>
    </div>
  )
}

const styles = {
  wrap: { maxWidth: 920, margin: '16px auto', padding: '0 16px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 },
  input: { border: '1px solid #d1d5db', borderRadius: 6, padding: '8px 12px' },
  btn: { background: '#10b981', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 12px' },
  btnSecondary: { background: '#f3f4f6', color: '#111827', border: '1px solid #e5e7eb', borderRadius: 6, padding: '8px 12px' },
}


