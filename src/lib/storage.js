// Simple localStorage-backed data layer for a crowdsourced environmental reporting app
// Entities: User, Report, Comment
import { isValidMaharashtraCity } from './cities.js'

const USERS_KEY = 'envreport_users'
const REPORTS_KEY = 'envreport_reports'
const COMMENTS_KEY = 'envreport_comments'
const SESSION_USER_ID_KEY = 'envreport_session_user_id'

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function nowIso() {
  return new Date().toISOString()
}

function generateId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2)}_${Date.now()}`
}

function ensureInit() {
  if (!localStorage.getItem(USERS_KEY)) write(USERS_KEY, [])
  if (!localStorage.getItem(REPORTS_KEY)) write(REPORTS_KEY, [])
  if (!localStorage.getItem(COMMENTS_KEY)) write(COMMENTS_KEY, [])
}

// Users
export function getUsers() {
  ensureInit()
  return read(USERS_KEY, [])
}

export function getUserById(userId) {
  return getUsers().find(u => u.id === userId) || null
}

function saveUsers(users) {
  write(USERS_KEY, users)
}

export function signUpUser({ name, email, password, city }) {
  ensureInit()
  const users = getUsers()
  const existing = users.find(u => u.email.toLowerCase() === String(email).toLowerCase())
  if (existing) {
    throw new Error('Email already registered')
  }
  const user = {
    id: generateId('usr'),
    name: String(name || '').trim(),
    email: String(email || '').trim().toLowerCase(),
    password: String(password || ''), // For demo only. Do NOT store plaintext in real apps.
    city: String(city || '').trim(),
    isAdmin: false, // Default to regular user
    createdAt: nowIso(),
  }
  users.push(user)
  saveUsers(users)
  setCurrentUser(user)
  return user
}

export function signInUser({ email, password }) {
  ensureInit()
  const users = getUsers()
  const user = users.find(u => u.email === String(email).toLowerCase() && u.password === String(password))
  if (!user) {
    throw new Error('Invalid email or password')
  }
  setCurrentUser(user)
  return user
}

export function getCurrentUser() {
  ensureInit()
  const userId = read(SESSION_USER_ID_KEY, null)
  console.log('Storage: getCurrentUser - userId from session:', userId)
  if (!userId) {
    console.log('Storage: getCurrentUser - no userId found, returning null')
    return null
  }
  const user = getUserById(userId)
  console.log('Storage: getCurrentUser - found user:', user)
  return user
}

export function setCurrentUser(user) {
  console.log('Storage: setCurrentUser called with:', user)
  if (!user) {
    // Only clear user session data, NOT the reports/users/comments data
    localStorage.removeItem(SESSION_USER_ID_KEY)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    console.log('Storage: Cleared user session data (reports data preserved)')
    return
  }
  write(SESSION_USER_ID_KEY, user.id)
  // Also store the full user object for consistency with AuthContext
  localStorage.setItem('user', JSON.stringify(user))
  localStorage.setItem('token', 'local-token') // Dummy token for local users
  console.log('Storage: Stored user data:', { id: user.id, user: user, token: 'local-token' })
}

export function signOutUser() {
  console.log('Storage: signOutUser called')
  // Only clear user session data, NOT the reports/users/comments data
  localStorage.removeItem(SESSION_USER_ID_KEY)
  localStorage.removeItem('user')
  localStorage.removeItem('token')
  console.log('Storage: Cleared user session data (reports data preserved)')
}

// Reports
export function getReports() {
  ensureInit()
  const reports = read(REPORTS_KEY, [])
  console.log('Storage: getReports called, returning', reports.length, 'reports')
  // Return all reports (unfiltered). Public views should use getReportsPublic.
  return reports
}

function saveReports(reports) {
  console.log('Storage: saveReports called with', reports.length, 'reports')
  write(REPORTS_KEY, reports)
  console.log('Storage: Reports saved to localStorage with key:', REPORTS_KEY)
  try {
    // Emit an in-tab event so UIs can refresh immediately
    if (typeof window !== 'undefined' && window.dispatchEvent) {
      window.dispatchEvent(new CustomEvent('reports-updated'))
    }
    // Also bump a nonce to hint other tabs via storage events
    localStorage.setItem('envreport_reports_updated_at', String(Date.now()))
  } catch (e) {
    // no-op
  }
}

export function createReport({ title, description, city, imageUrl, location, status }, authorId) {
  if (!authorId) throw new Error('Must be signed in to create a report')
  if (!isValidMaharashtraCity(city)) {
    throw new Error('City is not in the allowed list')
  }
  const report = {
    id: generateId('rpt'),
    title: String(title || '').trim(),
    description: String(description || '').trim(),
    city: String(city || '').trim(),
    imageUrl: String(imageUrl || '').trim(),
    location: String(location || '').trim(),
    status: String(status || 'pending').trim(),
    authorId,
    createdAt: nowIso(),
  }
  const reports = getReports()
  reports.push(report)
  saveReports(reports)
  return report
}

export function getReportById(reportId) {
  return getReports().find(r => r.id === reportId) || null
}

export function getReportsByCity(city) {
  if (!city) return getReports()
  const target = String(city).toLowerCase()
  return getReports().filter(r => String(r.city || '').toLowerCase() === target)
}

// Public-facing helpers (respect allowed cities list)
export function getReportsPublic() {
  return getReports().filter(r => isValidMaharashtraCity(r.city))
}

export function getReportsByCityPublic(city) {
  if (!city) return getReportsPublic()
  const target = String(city).toLowerCase()
  return getReportsPublic().filter(r => String(r.city || '').toLowerCase() === target)
}

// Update
export function updateReport(reportId, updates) {
  console.log('Storage: updateReport called with:', { reportId, updates })
  const reports = getReports()
  const index = reports.findIndex(r => r.id === reportId)
  if (index === -1) {
    console.log('Storage: updateReport - report not found:', reportId)
    return null
  }
  const updated = { ...reports[index], ...updates }
  reports[index] = updated
  saveReports(reports)
  console.log('Storage: updateReport - report updated successfully:', updated)
  return updated
}

// Update user
export function updateUser(userId, updates) {
  const users = getUsers()
  const index = users.findIndex(u => u.id === userId)
  if (index === -1) return null
  const updated = { ...users[index], ...updates }
  users[index] = updated
  saveUsers(users)
  return updated
}

// Delete report (and cascade delete its comments)
export function deleteReport(reportId) {
  const reports = getReports().filter(r => r.id !== reportId)
  saveReports(reports)
  const comments = getComments().filter(c => c.reportId !== reportId)
  saveComments(comments)
}

// Permanently remove demo reports that were previously seeded
export function purgeDemoReports() {
  const demoTitles = new Set([
    'River Plastic Cleanup Needed',
    'Park Trees Damaged by Storm',
    'Potholes on Main Road',
    'Illegal Dumping by Construction Site',
    'Haze Reducing Air Quality Downtown',
    'Broken Streetlights Along Main Avenue',
    'Beach Litter Cleanup Needed',
    'Noise Pollution Near IT Park',
    'Overflowing Garbage Bins',
    'Waterlogging After Rain',
    'Broken Footpath Tiles',
    'Illegal Parking Blocking Lane',
    'Oil Sheen Near Dock Area',
  ])
  const before = getReports()
  const filtered = before.filter(r => !demoTitles.has(r.title))
  if (filtered.length !== before.length) {
    saveReports(filtered)
  }
}

// Demo Users
// Create a small set of demo users if they don't exist, without altering the current session
export function ensureDemoUsers() {
  ensureInit()
  const users = getUsers()
  const demoSpecs = [
    { name: 'user1', email: 'user1@example.com', city: 'Kalyan' },
    { name: 'user2', email: 'user2@example.com', city: 'Kalyan' },
    { name: 'user3', email: 'user3@example.com', city: 'Kalyan' },
    { name: 'user4', email: 'user4@example.com', city: 'Kalyan' },
  ]
  let changed = false
  for (const spec of demoSpecs) {
    const exists = users.find(u => u.email.toLowerCase() === spec.email.toLowerCase())
    if (!exists) {
      users.push({
        id: generateId('usr'),
        name: spec.name,
        email: spec.email,
        password: 'demo',
        city: spec.city,
        isAdmin: false,
        createdAt: nowIso(),
      })
      changed = true
    }
  }
  if (changed) saveUsers(users)
  // Return the demo user objects (existing or newly created)
  return users.filter(u => demoSpecs.some(s => s.email.toLowerCase() === u.email.toLowerCase()))
}

// Create demo admin user
export function ensureDemoAdmin() {
  ensureInit()
  const users = getUsers()
  const adminSpec = { name: 'Admin', email: 'admin@example.com', city: 'Kalyan' }
  
  let admin = users.find(u => u.email.toLowerCase() === adminSpec.email.toLowerCase())
  if (!admin) {
    admin = {
      id: generateId('usr'),
      name: adminSpec.name,
      email: adminSpec.email,
      password: 'admin123',
      city: adminSpec.city,
      isAdmin: true,
      createdAt: nowIso(),
    }
    users.push(admin)
    saveUsers(users)
  } else if (!admin.isAdmin) {
    // Update existing user to be admin
    admin.isAdmin = true
    saveUsers(users)
  }
  
  return admin
}

// Comments
export function getComments() {
  ensureInit()
  return read(COMMENTS_KEY, [])
}

function saveComments(comments) {
  write(COMMENTS_KEY, comments)
}

export function addComment({ reportId, content }, authorId) {
  if (!authorId) throw new Error('Must be signed in to comment')
  const comment = {
    id: generateId('cmt'),
    reportId,
    authorId,
    content: String(content || '').trim(),
    createdAt: nowIso(),
  }
  const comments = getComments()
  comments.push(comment)
  saveComments(comments)
  return comment
}

export function getCommentsForReport(reportId) {
  return getComments().filter(c => c.reportId === reportId)
}

// Stats
export function getCityStats() {
  const reports = getReports()
  const counts = {}
  for (const r of reports) {
    const key = (r.city || 'Unknown').trim() || 'Unknown'
    counts[key] = (counts[key] || 0) + 1
  }
  return counts
}

// Get reports by status
export function getReportsByStatus(status) {
  if (!status) return getReports()
  return getReports().filter(r => r.status === status)
}

// Update report status
export function updateReportStatus(reportId, newStatus) {
  return updateReport(reportId, { status: newStatus })
}


