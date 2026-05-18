import React, { createContext, useContext, useEffect, useState } from 'react'
import { clearAuthSession, getAuthSession, setAuthSession } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getAuthSession())

  useEffect(() => {
    if (session) {
      setAuthSession(session)
    } else {
      clearAuthSession()
    }
  }, [session])

  async function signup(payload) {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.error || 'Signup failed')
    }

    setSession(data)
    return data
  }

  async function login(payload) {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.error || 'Login failed')
    }

    setSession(data)
    return data
  }

  function logout() {
    setSession(null)
  }

  const value = {
    session,
    user: session?.user || null,
    token: session?.token || '',
    isAuthenticated: Boolean(session?.token),
    signup,
    login,
    logout
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}