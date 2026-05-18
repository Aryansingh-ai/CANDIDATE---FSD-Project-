import React, { useState, useEffect } from 'react'
import Sidebar from '../shared/Sidebar'
import Topbar from '../shared/Topbar'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, Tooltip } from 'recharts'
import { apiUrl } from '../lib/api'

export default function Analytics(){
  const [employees, setEmployees] = useState([])
  const [departmentData, setDepartmentData] = useState([])
  const [scoreData, setScoreData] = useState([])

  const scoreForEmployee = employee => {
    const performance = Number(employee.performanceScore || 0)
    const experienceScore = Math.min((employee.experience || 0) * 5, 40)
    const skillScore = Math.min((employee.skills || []).length * 15, 45)
    return Math.min(Math.round((performance + experienceScore + skillScore) / 3), 100)
  }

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

        const departmentCounts = {}
        data.forEach(c => {
          departmentCounts[c.department] = (departmentCounts[c.department] || 0) + 1
        })
        const departmentsArray = Object.entries(departmentCounts)
          .map(([name, count]) => ({ name, value: count }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 5)
        setDepartmentData(departmentsArray.length > 0 ? departmentsArray : [{name: 'No data', value: 1}])

        const distribution = [
          { name: '0-20', v: 0 },
          { name: '20-40', v: 0 },
          { name: '40-60', v: 0 },
          { name: '60-80', v: 0 },
          { name: '80-100', v: 0 }
        ]
        data.forEach(c => {
          const score = scoreForEmployee(c)
          if (score < 20) distribution[0].v++
          else if (score < 40) distribution[1].v++
          else if (score < 60) distribution[2].v++
          else if (score < 80) distribution[3].v++
          else distribution[4].v++
        })
        setScoreData(distribution)
      })
      .catch(() => {})
  }, [])

  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main">
        <Topbar />
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-8">
            <div className="card">
              <div style={{ fontWeight:700 }}>Performance Score Distribution</div>
              <div style={{ height:220 }}>
                <ResponsiveContainer>
                  <BarChart data={scoreData} margin={{ left: 10, right: 10 }} barCategoryGap="30%">
                    <XAxis dataKey="name" stroke="#94A3B8" tick={{ fill: 'var(--muted)' }} />
                    <Tooltip/>
                    <Bar dataKey="v" fill="#3B82F6" radius={[6,6,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
          <div className="col-span-4">
            <div className="card">
              <div style={{ fontWeight:700 }}>Top Departments ({departmentData.length})</div>
              <div style={{ height:220 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={departmentData} dataKey="value" nameKey="name" outerRadius={70} fill="#3B82F6" label={({name, value}) => `${name} (${value})`}>
                      {departmentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value, name) => [value, name]}/>
                  </PieChart>
                </ResponsiveContainer>
                {/* Legend removed per UX: departments are shown on pie slices only */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
