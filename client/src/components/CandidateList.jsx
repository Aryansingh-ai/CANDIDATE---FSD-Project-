import React from 'react'

function CandidateCard({ c }){
  return (
    <div className="card">
      <div className="candidate-meta">
        <div className="avatar">{(c.name||'U').slice(0,2).toUpperCase()}</div>
        <div>
          <div style={{ fontWeight:700 }}>{c.name}</div>
          <div style={{ color:'var(--muted)', fontSize:12 }}>{c.email}</div>
        </div>
      </div>
      <div style={{ textAlign:'right' }}>
        <div style={{ fontSize:13, fontWeight:700 }}>{c.experience} yrs</div>
        <div className="tags" style={{ justifyContent:'flex-end' }}>
          {(c.skills||[]).slice(0,4).map(s=> <div className="tag" key={s}>{s}</div>)}
        </div>
      </div>
    </div>
  )
}

export default function CandidateList({ candidates }) {
  return (
    <div>
      <h3 style={{ marginTop: 0 }}>All Candidates</h3>
      <div className="candidate-list">
        {candidates.length === 0 && <div style={{ color:'var(--muted)' }}>No candidates yet.</div>}
        {candidates.map(c => (
          <CandidateCard key={c._id || c.email} c={c} />
        ))}
      </div>
    </div>
  )
}
