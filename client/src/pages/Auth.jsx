import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'

export default function Auth() {
  const navigate = useNavigate()
  const { login, signup, isAuthenticated, user } = useAuth()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (mode === 'signup') {
        await signup({ name, email, password })
      } else {
        await login({ email, password })
      }
      navigate('/')
    } catch (err) {
      setError(err.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell">
      <motion.div className="auth-card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <div className="auth-badge">Employee AI Suite</div>
        <h1 className="auth-title">{isAuthenticated ? `Welcome back, ${user?.name || 'Recruiter'}` : 'Login to manage employees'}</h1>
        <p className="auth-subtitle">Use one account to add employees, manage the list, and generate AI recommendations.</p>

        <div className="auth-tabs">
          <button type="button" className={mode === 'login' ? 'auth-tab active' : 'auth-tab'} onClick={() => setMode('login')}>Login</button>
          <button type="button" className={mode === 'signup' ? 'auth-tab active' : 'auth-tab'} onClick={() => setMode('signup')}>Signup</button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'signup' && (
            <div>
              <label className="auth-label">Full Name</label>
              <input className="search-input" value={name} onChange={e => setName(e.target.value)} placeholder="Aman Verma" required />
            </div>
          )}

          <div>
            <label className="auth-label">Email</label>
            <input className="search-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="aman@gmail.com" required />
          </div>

          <div>
            <label className="auth-label">Password</label>
            <input className="search-input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>

          {error && <div className="form-error">{error}</div>}

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'signup' ? 'Create account' : 'Login'}
          </button>
        </form>
      </motion.div>
    </div>
  )
}