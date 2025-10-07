import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <div style={styles.wrap}>
      <h2>My Profile</h2>
      <div style={styles.card}>
        <div><b>Name:</b> {user.name}</div>
        <div><b>Email:</b> {user.email}</div>
        <div><b>City:</b> {user.city}</div>
        <div><b>Joined:</b> {new Date(user.createdAt).toLocaleString()}</div>
      </div>
    </div>
  )
}

const styles = {
  wrap: { maxWidth: 720, margin: '16px auto', padding: '0 16px' },
  card: { border: '1px solid #e5e7eb', borderRadius: 8, padding: 12 },
}


