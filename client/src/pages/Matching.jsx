import React, { useEffect, useState } from 'react'
import Sidebar from '../shared/Sidebar'
import Topbar from '../shared/Topbar'
import { apiRequest, apiUrl } from '../lib/api'

export default function Matching(){
  const [employees, setEmployees] = useState([])
  const [mode, setMode] = useState('ranking')
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(apiUrl('/api/employees'))
      .then(r => r.json())
      .then(data => {
        setEmployees(data || [])
        setSelectedEmployeeId(data?.[0]?._id || '')
      })
      .catch(() => {})
  }, [])

  async function runRecommendation() {
    setLoading(true)
    setError('')
    try {
      const payload = { mode }
      if (mode !== 'ranking' && selectedEmployeeId) {
        payload.employeeId = selectedEmployeeId
      }

      const data = await apiRequest('/api/ai/recommend', {
        method: 'POST',
        body: payload
      })

      setResult(data)
    } catch (err) {
      setError(err.message || 'Failed to generate recommendation')
    } finally {
      setLoading(false)
    }
  }

  // render recommendation text as readable list
  function renderRecommendation(text) {
    if (!text) return null
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean)

    const renderBold = (s) => {
      const parts = String(s).split(/(\*\*[^*]+\*\*)/g).filter(Boolean)
      return parts.map((p, i) => {
        const m = p.match(/^\*\*(.+)\*\*$/)
        if (m) return <strong key={i}>{m[1]}</strong>
        return <span key={i}>{p}</span>
      })
    }

    // Parse numeric list style: lines like '1) Name' followed by '- Why: ...' sublines
    const items = []
    let current = null
    for (const line of lines) {
      const numMatch = line.match(/^\d+\)\s*(.+)$/)
      if (numMatch) {
        if (current) items.push(current)
        current = { title: numMatch[1], subs: [] }
        continue
      }
      if (!current) {
        // not part of numeric list - continue
        continue
      }
      // subpoints starting with '-' or '•'
      const subMatch = line.replace(/^[-•]\s*/, '')
      current.subs.push(subMatch)
    }
    if (current) items.push(current)

    if (items.length > 0) {
      return (
        <ul style={{ paddingLeft: 18, margin: 0 }}>
          {items.map((it, i) => (
            <li key={i} style={{ marginBottom: 10 }}>
              <div style={{ fontWeight: 700 }}>{renderBold(it.title)}</div>
              {it.subs.length > 0 && (
                <ul style={{ marginTop: 6, paddingLeft: 16 }}>
                  {it.subs.map((s, j) => (
                    <li key={j} className="muted" style={{ fontSize: 13 }}>{renderBold(s)}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )
    }

    // fallback: render paragraphs but convert **bold** to <strong>
    return (
      <div>
        {lines.map((ln, i) => (
          <p key={i} style={{ margin: '6px 0' }}>{renderBold(ln)}</p>
        ))}
      </div>
    )
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main">
        <Topbar />
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-5">
            <div className="card">
              <div style={{ fontWeight:700 }}>AI Recommendation Display Page</div>
              <div style={{ marginTop:10 }}>
                <select className="search-input" value={mode} onChange={e => setMode(e.target.value)}>
                  <option value="ranking">Employee Ranking</option>
                  <option value="promotion">Promotion Recommendation</option>
                  <option value="training">Training Suggestions</option>
                  <option value="feedback">AI Feedback</option>
                </select>
                <select className="search-input mt-2" value={selectedEmployeeId} onChange={e => setSelectedEmployeeId(e.target.value)}>
                  <option value="">Select employee (optional)</option>
                  {employees.map(employee => (
                    <option key={employee._id || employee.email} value={employee._id}>{employee.name} - {employee.department}</option>
                  ))}
                </select>
                <div style={{ display:'flex', gap:8, marginTop:10 }}>
                  <button className="btn-primary" onClick={runRecommendation} disabled={loading} type="button">
                    {loading ? 'Generating...' : 'Generate Recommendation'}
                  </button>
                </div>
                {error && <div className="form-error" style={{ marginTop: 10 }}>{error}</div>}
              </div>
            </div>
          </div>

          <div className="col-span-7">
            <div className="card">
              <div style={{ fontWeight:700 }}>Live Recommendation Preview</div>
              <div style={{ marginTop:10 }}>
                {result ? (
                  <div>
                    <div className="ai-box">
                      {renderRecommendation(result.recommendation)}
                    </div>
                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontWeight: 700, marginBottom: 8 }}>Employees reviewed</div>
                      <div className="grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                        {result.employees?.slice(0, 6).map(employee => (
                          <div key={employee._id || employee.email} className="card" style={{ padding: 12 }}>
                            <div style={{ fontWeight: 700 }}>{employee.name}</div>
                            <div className="muted" style={{ fontSize: 12 }}>{employee.department}</div>
                            <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>{(employee.skills || []).join(', ') || 'No skills'}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="muted">Generate an AI recommendation to see ranking, promotion, training, or feedback output.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
