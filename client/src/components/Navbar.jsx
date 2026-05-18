import React from 'react'

export default function Navbar(){
  return (
    <div className="nav">
      <div className="logo">
        <div className="logo-mark">CS</div>
        <div>
          <div style={{ fontWeight:700 }}>Candidate Shortlist</div>
          <div style={{ fontSize:12, color:'var(--muted)' }}>AI-assisted matching</div>
        </div>
      </div>
      <div style={{ color:'var(--muted)', fontSize:13 }}>Recruiter Dashboard</div>
    </div>
  )
}
