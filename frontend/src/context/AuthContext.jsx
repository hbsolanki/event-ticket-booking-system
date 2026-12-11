import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { fetchMeRequest, loginRequest, registerRequest } from '../api/authApi.js'
import { clearTokens, getAccessToken, saveTokens } from '../api/tokenStorage.js'
import { USER_ROLE_ADMIN } from '../constants.js'

const AuthContext = createContext(null)

/** Provide authentication state and actions to child components. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(getAccessToken()))

  useEffect(() => {
    const token = getAccessToken()
    if (!token) {
      return
    }
    let active = true
    fetchMeRequest()
      .then((me) => {
        if (active) {
          setUser(me)
        }
      })
      .catch(() => {
        clearTokens()
        if (active) {
          setUser(null)
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const tokens = await loginRequest(email, password)
    saveTokens(tokens)
    const me = await fetchMeRequest()
    setUser(me)
    return me
  }, [])

  const register = useCallback(
    async (email, password, name) => {
      await registerRequest(email, password, name)
      return login(email, password)
    },
    [login],
  )

  const logout = useCallback(() => {
    clearTokens()
    setUser(null)
  }, [])

  const value = {
    user,
    loading,
    isAdmin: user?.role === USER_ROLE_ADMIN,
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Return the current AuthContext value; throws if used outside AuthProvider. */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
