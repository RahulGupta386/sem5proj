import { useState } from 'react'
import { createReport } from '../lib/storage'
import { MAHARASHTRA_CITIES, isValidMaharashtraCity } from '../lib/cities'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function NewReport() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [city, setCity] = useState(MAHARASHTRA_CITIES.includes(user?.city) ? user.city : '')
  const [imageUrl, setImageUrl] = useState('')
  const [location, setLocation] = useState('')
  const [error, setError] = useState('')

  function handleImageSelect(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    const allowed = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
    const maxBytes = 3 * 1024 * 1024 // 3MB
    if (!allowed.includes(file.type)) {
      setError('Please upload a JPG, JPEG, PNG, or WEBP image')
      e.target.value = ''
      return
    }
    if (file.size > maxBytes) {
      setError('Image is too large. Max size is 3MB')
      e.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = String(reader.result || '')
      setImageUrl(dataUrl)
    }
    reader.onerror = () => {
      setError('Failed to read the selected image')
    }
    reader.readAsDataURL(file)
  }

  function submit(e) {
    e.preventDefault()
    setError('')
    try {
      if (!isValidMaharashtraCity(city)) {
        setError('Please select a valid city from the list')
        return
      }
      const report = createReport({ title, description, city, imageUrl, location, status: 'pending' }, user?.id)
      navigate('/home')
    } catch (err) {
      setError(err.message || 'Failed to create report')
    }
  }

  return (
    <div style={styles.wrap}>
      <h2>Create New Report</h2>
      <form onSubmit={submit} style={styles.form}>
        {error && <div style={styles.error}>{error}</div>}
        <label style={styles.field}>
          <span>Title</span>
          <input value={title} onChange={e => setTitle(e.target.value)} required style={styles.input} />
        </label>
        <label style={styles.field}>
          <span>Description</span>
          <textarea value={description} onChange={e => setDescription(e.target.value)} required rows={4} style={styles.textarea} />
        </label>
        <label style={styles.field}>
          <span>City</span>
          <select value={city} onChange={e => setCity(e.target.value)} required style={styles.input}>
            <option value="" disabled>Select city</option>
            {MAHARASHTRA_CITIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label style={styles.field}>
          <span>Location (e.g., "Main Ave near 5th St")</span>
          <input value={location} onChange={e => setLocation(e.target.value)} placeholder="Intersection or landmark" style={styles.input} />
        </label>
        <label style={styles.field}>
          <span>Upload Image (JPG/PNG/WEBP)</span>
          <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp" onChange={handleImageSelect} style={styles.input} />
          {imageUrl && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <img src={imageUrl} alt="preview" style={{ width: 96, height: 64, objectFit: 'cover', borderRadius: 6, border: '1px solid #e5e7eb' }} />
              <small style={{ color: '#6b7280' }}>Preview</small>
            </div>
          )}
        </label>
        <div>
          <button type="submit" style={styles.btn}>Submit for Verification</button>
        </div>
      </form>
    </div>
  )
}

const styles = {
  wrap: { maxWidth: 720, margin: '16px auto', padding: '0 16px' },
  form: { display: 'grid', gap: 12 },
  field: { display: 'grid', gap: 6 },
  input: { border: '1px solid #d1d5db', borderRadius: 6, padding: '8px 12px' },
  textarea: { border: '1px solid #d1d5db', borderRadius: 6, padding: '8px 12px', resize: 'vertical' },
  btn: { background: '#10b981', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 12px' },
  error: { background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca', padding: 8, borderRadius: 6 },
}


