import React, { useState, useEffect } from 'react'
import Sidebar from '../shared/Sidebar'
import Topbar from '../shared/Topbar'
import StatCard from '../shared/StatCard'
import { ResponsiveContainer, AreaChart, Area, Tooltip } from 'recharts'
import { motion } from 'framer-motion'
import CandidateForm from '../components/CandidateForm'
import { apiUrl } from '../lib/api'

export default function Dashboard(){
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(apiUrl('/api/employees'))
      .then(async r => {
        const ct = r.headers.get('content-type') || ''
        if (!ct.includes('application/json')) return []
        const data = await r.json().catch(() => [])
        return Array.isArray(data) ? data : []
      })
      .then(data => {
        setEmployees(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // Calculate stats from real data
  const totalEmployees = employees.length
  const avgExp = totalEmployees > 0 ? Math.round(employees.reduce((sum, item) => sum + (item.experience || 0), 0) / totalEmployees) : 0
  const avgPerformance = totalEmployees > 0 ? Math.round(employees.reduce((sum, item) => sum + (item.performanceScore || 0), 0) / totalEmployees) : 0
  const topDepartment = totalEmployees > 0
    ? Object.entries(employees.reduce((acc, item) => {
        acc[item.department] = (acc[item.department] || 0) + 1
        return acc
      }, {})).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'
    : 'N/A'

  const candidateScores = employees.map(employee => {
    const skillScore = Math.min((employee.skills || []).length * 20, 60)
    const experienceScore = Math.min((employee.experience || 0) * 5, 40)
    const performanceScore = Math.min(Number(employee.performanceScore || 0), 100)
    return Math.round((skillScore + experienceScore + performanceScore) / 3)
  })
  const avgMatch = candidateScores.length > 0
    ? Math.round(candidateScores.reduce((sum, score) => sum + score, 0) / candidateScores.length)
    : 0
  
  // Mock activity data for now
  const data = [
    { x: 'Mon', a: 5 },{ x: 'Tue', a: 8 },{ x: 'Wed', a: 12 },{ x: 'Thu', a: 18 },{ x: 'Fri', a: 25 },{ x: 'Sat', a: 20 },{ x: 'Sun', a: 22 }
  ]

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main">
        <Topbar />

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-8">
            <div className="grid grid-cols-4 gap-4 mb-6">
              <StatCard title="Total Employees" value={String(totalEmployees)} />
              <StatCard title="Avg Experience" value={`${avgExp} yrs`} />
              <StatCard title="Avg Performance" value={`${avgPerformance}%`} />
              <StatCard title="Top Department" value={topDepartment} />
            </div>

            <motion.div className="card" initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
                <div style={{ fontWeight:700 }}>Employee Registration Form</div>
                <div className="muted">Add an employee record</div>
              </div>
              <CandidateForm onAdded={(employee) => setEmployees(prev => [employee, ...prev])} />
            </motion.div>

            <div className="card mt-6">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
                <div style={{ fontWeight:700 }}>Recent Employees</div>
                <div className="muted">Showing {Math.min(6, employees.length)}</div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {employees.slice(0, 6).map(employee => (
                  <div key={employee._id || employee.email} className="card" style={{ padding:12 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <div>
                        <div style={{ fontWeight:700 }}>{employee.name}</div>
                        <div className="muted">{employee.department} • {employee.performanceScore}% • {employee.experience} yrs</div>
                      </div>
                      <div className="pill" style={{fontSize: '11px'}}>Active</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-span-4">
            <div className="card mb-4">
              <div style={{ fontWeight:700, marginBottom:8 }}>Top Employees</div>
              <div className="muted">Recently added</div>
              <div style={{ marginTop:12 }}>
                {employees.slice(0, 3).map(employee => (
                  <div key={employee._id || employee.email} className="card" style={{ display:'flex', justifyContent:'space-between', marginTop:8 }}>
                    <div>
                      <div style={{ fontWeight:700 }}>{employee.name}</div>
                      <div className="muted">{employee.department}</div>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div className="stat-number">{employee.performanceScore}</div>
                      <div className="muted">Performance</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div style={{ fontWeight:700 }}>Database</div>
              <div className="muted" style={{ marginTop:8 }}>Total: {totalEmployees} employees</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
