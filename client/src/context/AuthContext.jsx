import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { fetchCurrentUser, loginUser, registerUser } from '../services/auth.js'
import { setAuthToken } from '../services/api.js'
import AuthContext from './authContext.js'

const SESSION_TOKEN_KEY = 'spendwise.authToken'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => sessionStorage.getItem(SESSION_TOKEN_KEY))
  const initialToken = useRef(token)
  const [isLoading, setIsLoading] = useState(Boolean(token))

  const clearSession = useCallback(() => {
    setToken(null)
    setUser(null)
    sessionStorage.removeItem(SESSION_TOKEN_KEY)
    setAuthToken(null)
  }, [])

  useEffect(() => {
    const savedToken = initialToken.current
    if (!savedToken) return undefined

    let canceled = false
    setAuthToken(savedToken)
    fetchCurrentUser(savedToken)
      .then(response => {
        if (!response.success || !response.user) {
          throw new Error('The server returned an invalid user response')
        }
        if (!canceled) setUser(response.user)
      })
      .catch(() => {
        if (!canceled) clearSession()
      })
      .finally(() => {
        if (!canceled) setIsLoading(false)
      })

    return () => {
      canceled = true
    }
  }, [clearSession])

  const refreshCurrentUser = useCallback(async (activeToken = token) => {
    if (!activeToken) {
      clearSession()
      return null
    }

    setIsLoading(true)
    try {
      const response = await fetchCurrentUser(activeToken)
      if (!response.success || !response.user) {
        throw new Error('The server returned an invalid user response')
      }

      setToken(activeToken)
      sessionStorage.setItem(SESSION_TOKEN_KEY, activeToken)
      setAuthToken(activeToken)
      setUser(response.user)
      return response.user
    } catch (error) {
      clearSession()
      throw error
    } finally {
      setIsLoading(false)
    }
  }, [clearSession, token])

  const authenticate = useCallback(async (request) => {
    setIsLoading(true)
    try {
      const response = await request()
      if (!response.success || typeof response.token !== 'string' || !response.token) {
        throw new Error('The server returned an invalid authentication response')
      }

      setToken(response.token)
      sessionStorage.setItem(SESSION_TOKEN_KEY, response.token)
      setAuthToken(response.token)
      const currentUserResponse = await fetchCurrentUser(response.token)
      if (!currentUserResponse.success || !currentUserResponse.user) {
        throw new Error('The server returned an invalid user response')
      }

      setUser(currentUserResponse.user)
      return currentUserResponse.user
    } catch (error) {
      clearSession()
      throw error
    } finally {
      setIsLoading(false)
    }
  }, [clearSession])

  const register = useCallback(
    credentials => authenticate(() => registerUser(credentials)),
    [authenticate],
  )
  const login = useCallback(
    credentials => authenticate(() => loginUser(credentials)),
    [authenticate],
  )

  const value = useMemo(() => ({
    user,
    token,
    isAuthenticated: Boolean(user && token),
    isLoading,
    register,
    login,
    logout: clearSession,
    refreshCurrentUser,
  }), [user, token, isLoading, register, login, clearSession, refreshCurrentUser])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
