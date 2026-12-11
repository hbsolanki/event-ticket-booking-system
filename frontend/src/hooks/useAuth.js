import { useContext } from 'react'
import { AuthContext } from '../context/authContextValue.js'

/** Return the current AuthContext value; throws if used outside AuthProvider. */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
