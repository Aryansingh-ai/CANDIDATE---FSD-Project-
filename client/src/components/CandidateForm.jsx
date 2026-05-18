import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { apiRequest, getAuthToken } from '../lib/api'

export default function CandidateForm({ onAdded, employee, onSaved, onCancel }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [department, setDepartment] = useState('')
  const [skills, setSkills] = useState('')
  const [performanceScore, setPerformanceScore] = useState(0)
  const [experience, setExperience] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    // client-side validation
    if (!name.trim()) {
      setError('Employee name is required')
      setLoading(false)
      return
    }
    const emailRe = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
    if (!emailRe.test(email)) {
      setError('Enter a valid email address')
      setLoading(false)
      return
    }
    const ps = Number(performanceScore)
    if (Number.isNaN(ps) || ps < 0 || ps > 100) {
      setError('Performance score must be a number between 0 and 100')
      setLoading(false)
      return
    }
    const exp = Number(experience)
    if (Number.isNaN(exp) || exp < 0) {
      setError('Experience must be a non-negative number')
      setLoading(false)
      return
    }
    try {
      if (employee && employee._id) {
        // require token when editing
        const token = getAuthToken()
        if (!token) {
          setError('Not authenticated — please log in to save changes')
          // redirect to auth page after brief pause
          setTimeout(() => window.location.assign('/auth'), 600)
          return
        }
        // Edit existing employee
        const updated = await apiRequest(`/api/employees/${employee._id}`, {
          method: 'PUT',
          body: {
            name,
            email,
            department,
            skills: skills.split(',').map(s => s.trim()).filter(Boolean),
            performanceScore: Number(performanceScore),
            experience: Number(experience)
          }
        })
        onSaved && onSaved(updated)
      } else {
        // Create new employee
        const data = await apiRequest('/api/employees', {
          method: 'POST',
          body: {
            name,
            email,
            department,
            skills: skills.split(',').map(s => s.trim()).filter(Boolean),
            performanceScore: Number(performanceScore),
            experience: Number(experience)
          }
        })

        setName('')
        setEmail('')
        setDepartment('')
        setSkills('')
        setPerformanceScore(0)
        setExperience(0)
        onAdded && onAdded(data)
      }
    } catch (err) {
      setError(err.message || 'Failed to save employee')
    } finally {
      setLoading(false)
    }
  }

  // initialize form when `employee` prop changes
  React.useEffect(() => {
    if (employee) {
      setName(employee.name || '')
      setEmail(employee.email || '')
      setDepartment(employee.department || '')
      setSkills((employee.skills || []).join(', '))
      setPerformanceScore(employee.performanceScore ?? 0)
      setExperience(employee.experience ?? 0)
    }
  }, [employee])

  return (
    <motion.form onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--nav-text)', display: 'block', marginBottom: 6 }}>Employee Name</label>
        <input className="search-input" placeholder="Aman Verma" value={name} onChange={e => setName(e.target.value)} required />
      </div>
      
      <div>
        <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--nav-text)', display: 'block', marginBottom: 6 }}>Email</label>
        <input className="search-input" type="email" placeholder="aman@gmail.com" value={email} onChange={e => setEmail(e.target.value)} required />
      </div>

      <div>
        <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--nav-text)', display: 'block', marginBottom: 6 }}>Department</label>
        <input className="search-input" placeholder="Development" value={department} onChange={e => setDepartment(e.target.value)} required />
      </div>
      
      <div>
        <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--nav-text)', display: 'block', marginBottom: 6 }}>Skills (comma separated)</label>
        <input className="search-input" placeholder="React, Node.js, MongoDB" value={skills} onChange={e => setSkills(e.target.value)} />
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--nav-text)', display: 'block', marginBottom: 6 }}>Performance Score</label>
          <input className="search-input" type="number" placeholder="85" value={performanceScore} onChange={e => setPerformanceScore(e.target.value)} min="0" max="100" required />
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--nav-text)', display: 'block', marginBottom: 6 }}>Years of Experience</label>
          <input className="search-input" type="number" placeholder="3" value={experience} onChange={e => setExperience(e.target.value)} min="0" required />
        </div>
      </div>
      
      {error && <div className="form-error">{error}</div>}
      
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
          {loading ? 'Saving...' : employee ? 'Save Changes' : 'Add Employee'}
        </button>
        {employee && (
          <button type="button" className="btn-ghost" onClick={() => onCancel && onCancel()} disabled={loading}>
            Cancel
          </button>
        )}
      </div>
    </motion.form>
  )
}
