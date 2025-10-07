// Simple in-memory storage for demo initialization
const USERS_KEY = 'envreport_users'
const REPORTS_KEY = 'envreport_reports'
const COMMENTS_KEY = 'envreport_comments'

// In-memory storage for Node.js
const memoryStorage = new Map()

function read(key, fallback) {
  return memoryStorage.get(key) || fallback
}

function write(key, value) {
  memoryStorage.set(key, value)
}

function nowIso() {
  return new Date().toISOString()
}

function generateId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2)}_${Date.now()}`
}

function ensureInit() {
  if (!memoryStorage.has(USERS_KEY)) write(USERS_KEY, [])
  if (!memoryStorage.has(REPORTS_KEY)) write(REPORTS_KEY, [])
  if (!memoryStorage.has(COMMENTS_KEY)) write(COMMENTS_KEY, [])
}

// Create demo users
function ensureDemoUsers() {
  ensureInit()
  const users = read(USERS_KEY, [])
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
  if (changed) write(USERS_KEY, users)
  return users.filter(u => demoSpecs.some(s => s.email.toLowerCase() === u.email.toLowerCase()))
}

// Create demo admin user
function ensureDemoAdmin() {
  ensureInit()
  const users = read(USERS_KEY, [])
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
    write(USERS_KEY, users)
  } else if (!admin.isAdmin) {
    // Update existing user to be admin
    admin.isAdmin = true
    write(USERS_KEY, users)
  }
  
  return admin
}

console.log('Initializing demo data...');

// Create demo users
const demoUsers = ensureDemoUsers();
console.log(`Created ${demoUsers.length} demo users`);

// Create demo admin
const adminUser = ensureDemoAdmin();
console.log(`Admin user: ${adminUser.email} (${adminUser.isAdmin ? 'Admin' : 'Regular User'})`);

console.log('\nDemo data initialized successfully!');
console.log('\nAdmin credentials:');
console.log('Email: admin@example.com');
console.log('Password: admin123');
console.log('\nRegular user credentials:');
console.log('Email: user1@example.com');
console.log('Password: demo');
console.log('\nYou can now start the server with: npm run dev:server');
