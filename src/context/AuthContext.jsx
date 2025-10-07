import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getCurrentUser, signInUser, signOutUser, signUpUser, updateUser } from '../lib/storage'
import { isValidMaharashtraCity } from '../lib/cities'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log('AuthContext: Initializing authentication...')
    // Check for stored user data from localStorage
    const storedUser = localStorage.getItem('user')
    const storedToken = localStorage.getItem('token')
    
    console.log('AuthContext: Stored user:', storedUser)
    console.log('AuthContext: Stored token:', storedToken)
    
    // Helper: normalize aliases to canonical city names
    const normalizeCity = (c) => {
      const map = {
        'Kalyan': 'Kalyan-Dombivli',
        'kalyan': 'Kalyan-Dombivli',
        'Kalyan Dombivli': 'Kalyan-Dombivli',
        'Kalyan dombivli': 'Kalyan-Dombivli',
        'KALYAN': 'Kalyan-Dombivli',
      }
      const trimmed = String(c || '').trim()
      return map[trimmed] || (isValidMaharashtraCity(trimmed) ? trimmed : trimmed)
    }

    if (storedUser && storedToken) {
      try {
        const userData = JSON.parse(storedUser)
        console.log('AuthContext: Setting user from localStorage:', userData)
        // Normalize and persist city if needed
        const normalizedCity = normalizeCity(userData.city)
        if (normalizedCity !== userData.city) {
          const updated = updateUser(userData.id, { city: normalizedCity }) || { ...userData, city: normalizedCity }
          localStorage.setItem('user', JSON.stringify(updated))
          setUser(updated)
        } else {
          setUser(userData)
        }
      } catch (error) {
        console.error('Failed to parse stored user data:', error)
        localStorage.removeItem('user')
        localStorage.removeItem('token')
      }
    } else {
      // Fallback to local storage system for regular users
      console.log('AuthContext: No stored user, checking local storage...')
      const existing = getCurrentUser()
      console.log('AuthContext: Local storage user:', existing)
      if (existing) {
        // Normalize and persist city if needed
        const normalizedCity = normalizeCity(existing.city)
        if (normalizedCity !== existing.city) {
          const updated = updateUser(existing.id, { city: normalizedCity }) || { ...existing, city: normalizedCity }
          setUser(updated)
          // Also store in the new format for consistency
          localStorage.setItem('user', JSON.stringify(updated))
          localStorage.setItem('token', 'local-token') // Dummy token for local users
          console.log('AuthContext: Migrated user to new format with normalized city')
        } else {
          setUser(existing)
          // Also store in the new format for consistency
          localStorage.setItem('user', JSON.stringify(existing))
          localStorage.setItem('token', 'local-token') // Dummy token for local users
          console.log('AuthContext: Migrated user to new format')
        }
      }
    }
    setLoading(false)
    console.log('AuthContext: Authentication initialization complete')
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    signIn: async (email, password) => {
      console.log('AuthContext: Signing in user...')
      const u = signInUser({ email, password })
      // Store user data in localStorage for persistence
      localStorage.setItem('user', JSON.stringify(u))
      localStorage.setItem('token', 'local-token') // Dummy token for local users
      setUser(u)
      console.log('AuthContext: User signed in:', u)
      return u
    },
    signUp: async ({ name, email, password, city }) => {
      console.log('AuthContext: Signing up user...')
      const u = signUpUser({ name, email, password, city })
      // Store user data in localStorage for persistence
      localStorage.setItem('user', JSON.stringify(u))
      localStorage.setItem('token', 'local-token') // Dummy token for local users
      setUser(u)
      console.log('AuthContext: User signed up:', u)
      return u
    },
    login: (userData, token) => {
      console.log('AuthContext: Logging in user:', userData)
      // Store user data in localStorage for persistence
      localStorage.setItem('user', JSON.stringify(userData))
      localStorage.setItem('token', token)
      setUser(userData)
    },
    signOut: async () => {
      console.log('AuthContext: Signing out user...')
      signOutUser()
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      setUser(null)
      console.log('AuthContext: User signed out')
    },
  }), [user, loading])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}


