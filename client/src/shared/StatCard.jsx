import React from 'react'

export default function StatCard({ title, value }){
  return (
    <div className="card" style={{ padding:14 }}>
      <div className="stat-number">{value}</div>
      <div className="stat-label">{title}</div>
    </div>
  )
}
