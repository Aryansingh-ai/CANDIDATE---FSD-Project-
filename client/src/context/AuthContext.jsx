import React, { createContext, useContext, useEffect, useState } from 'react'
import { apiUrl, clearAuthSession, getAuthSession, setAuthSession } from '../lib/api'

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

  async function safeJson(response) {
    const contentType = response.headers.get('content-type') || ''
    if (contentType.includes('application/json')) {
      try {
        return await response.json()
      } catch {
        return {}
      }
    }
    // Non-JSON body (HTML error page, empty response, CORS block)
    const text = await response.text().catch(() => '')
    return { error: text || 'Server error: unexpected response format' }
  }

  async function signup(payload) {
    let response
    try {
      response = await fetch(apiUrl('/api/auth/signup'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } catch (networkErr) {
      throw new Error('Cannot reach server. Check your connection or API URL.')
    }

    const data = await safeJson(response)
    if (!response.ok) {
      throw new Error(data.error || 'Signup failed')
    }

    setSession(data)
    return data
  }

  async function login(payload) {
    let response
    try {
      response = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } catch (networkErr) {
      throw new Error('Cannot reach server. Check your connection or API URL.')
    }

    const data = await safeJson(response)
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