import React, { createContext, useContext, useState } from 'react'
import { clearAuthToken, getAuthToken, setAuthToken } from '../services/api'

export const AuthContext = createContext()
const AUTH_USER_KEY = 'pm_auth_user'

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const token = getAuthToken()
      if (!token) return null
      const raw = localStorage.getItem(AUTH_USER_KEY)
      return raw ? JSON.parse(raw) : null
    } catch (_) {
      return null
    }
  })

  const login = ({ token, user: nextUser }) => {
    setAuthToken(token)
    setUser(nextUser)
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser))
  }

  const logout = () => {
    clearAuthToken()
    localStorage.removeItem(AUTH_USER_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
