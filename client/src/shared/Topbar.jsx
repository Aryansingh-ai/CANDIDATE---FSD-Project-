import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, LogOut, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Topbar(){
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()

  const displayName = user?.name || 'Recruiter'
  const displayRole = user?.role || 'Employee Manager'

  return (
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18 }}>
      <div style={{ display:'flex', gap:12, alignItems:'center' }}>
        <div className="search-input" style={{ display:'flex', alignItems:'center', gap:8 }}>
          <input className="search-input" placeholder="Search employees, departments, skills..." />
        </div>
      </div>

      <div style={{ display:'flex', gap:12, alignItems:'center' }}>
        <button className="btn-ghost"><Bell size={16} /></button>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <div className="pill">{displayName.slice(0, 2).toUpperCase()}</div>
          <div style={{ textAlign:'right' }}>
            <div style={{ fontWeight:700 }}>{displayName}</div>
            <div className="muted" style={{ fontSize:12 }}>{displayRole}</div>
          </div>
          {isAuthenticated ? (
            <button className="btn-ghost" onClick={logout} title="Sign out"><LogOut size={16} /></button>
          ) : (
            <button className="btn-primary" onClick={() => navigate('/auth')}>Login</button>
          )}
        </div>
      </div>
    </div>
  )
}
