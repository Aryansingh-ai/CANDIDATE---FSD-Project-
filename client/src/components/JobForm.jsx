import React, { useState } from 'react'
import ResultsView from './ResultsView'
import { motion } from 'framer-motion'
import { apiUrl } from '../lib/api'

export default function JobForm() {
  const [required, setRequired] = useState('')
  const [minExp, setMinExp] = useState(0)
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    const body = { requiredSkills: required.split(',').map(s=>s.trim()).filter(Boolean), minExperience: Number(minExp) }
    const res = await fetch(apiUrl('/api/match'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const data = await res.json()
    setResults({ basic: data, job: body })
    setLoading(false)
  }

  async function ai(e) {
    e && e.preventDefault()
    setLoading(true)
    const body = { requiredSkills: required.split(',').map(s=>s.trim()).filter(Boolean), minExperience: Number(minExp) }
    const res = await fetch(apiUrl('/api/ai/shortlist'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const data = await res.json()
    setResults({ ...data, job: body })
    setLoading(false)
  }

  return (
    <div style={{ marginTop: 12 }}>
      <h3>Job Requirement</h3>
      <form onSubmit={submit}>
        <div>
          <input placeholder="Required skills (comma)" value={required} onChange={e=>setRequired(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
          <input type="number" placeholder="Min experience" value={minExp} onChange={e=>setMinExp(e.target.value)} />
          <motion.button whileTap={{ scale: 0.96 }} type="submit">Match (Basic)</motion.button>
          <motion.button whileTap={{ scale: 0.96 }} onClick={ai} type="button" className="ghost">AI Shortlist</motion.button>
        </div>
      </form>

      {loading && <div style={{ marginTop: 10, color: 'var(--muted)' }}>Running...</div>}

      {results && (
        <div className="results">
          <ResultsView data={results} />
        </div>
      )}
    </div>
  )
}
