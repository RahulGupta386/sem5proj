// Determine API base URL at runtime
// Priority: VITE_API_BASE env -> same host backend port guess -> 5001 -> 5000
const envBase = import.meta.env?.VITE_API_BASE

function detectDefaultBase() {
  try {
    const { protocol, hostname } = window.location
    // Prefer 5001 (we often run backend there), fallback to 5000
    return `${protocol}//${hostname}:5001/api`
  } catch {
    return 'http://localhost:5001/api'
  }
}

export const API_BASE = envBase || detectDefaultBase()

export default API_BASE


