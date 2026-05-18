import React, { useEffect, useState } from 'react'
import Sidebar from '../shared/Sidebar'
import Topbar from '../shared/Topbar'
import CandidateTable from '../shared/CandidateTable'
import CandidateForm from '../components/CandidateForm'
import { apiRequest, apiUrl } from '../lib/api'
import { useAuth } from '../context/AuthContext'

export default function Candidates(){
  const [employees, setEmployees] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [skillFilter, setSkillFilter] = useState('all')
  const [experienceFilter, setExperienceFilter] = useState('all')
  const [editingEmployeeId, setEditingEmployeeId] = useState('')
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
  const [editingScore, setEditingScore] = useState('0')
  const { isAuthenticated } = useAuth()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(6)
  const [sortBy, setSortBy] = useState('name')
  const [sortDir, setSortDir] = useState('asc')

  const fetchEmployees = () => {
    fetch(apiUrl('/api/employees'))
      .then(async r => {
        const ct = r.headers.get('content-type') || ''
        if (!ct.includes('application/json')) return []
        const data = await r.json().catch(() => [])
        return Array.isArray(data) ? data : []
      })
      .then(setEmployees)
      .catch(() => {})
  }

  useEffect(() => {
    fetchEmployees()
  }, [])

  const departmentOptions = Array.from(
    new Set(employees.map(employee => employee.department).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b))

  const skillOptions = Array.from(
    new Set(employees.flatMap(employee => employee.skills || []))
  ).sort((a, b) => a.localeCompare(b))

  const filteredEmployees = employees.filter(employee => {
    const search = searchTerm.trim().toLowerCase()
    const name = (employee.name || '').toLowerCase()
    const email = (employee.email || '').toLowerCase()
    const department = (employee.department || '').toLowerCase()
    const skills = (employee.skills || []).map(skill => skill.toLowerCase())

    const matchesSearch =
      search.length === 0 ||
      name.includes(search) ||
      email.includes(search) ||
      department.includes(search) ||
      skills.some(skill => skill.includes(search))

    const matchesSkill =
      skillFilter === 'all' ||
      (employee.skills || []).some(skill => skill === skillFilter)

    const matchesDepartment =
      departmentFilter === 'all' || employee.department === departmentFilter

    const experience = Number(employee.experience || 0)
    const matchesExperience =
      experienceFilter === 'all' ||
      (experienceFilter === '0-2' && experience >= 0 && experience <= 2) ||
      (experienceFilter === '3-5' && experience >= 3 && experience <= 5) ||
      (experienceFilter === '6+' && experience >= 6)

    return matchesSearch && matchesDepartment && matchesSkill && matchesExperience
  })

  // reset to first page when filters/search change
  React.useEffect(() => {
    setPage(1)
  }, [searchTerm, departmentFilter, skillFilter, experienceFilter])

  // apply sorting
  const sortedEmployees = React.useMemo(() => {
    const arr = [...filteredEmployees]
    const dir = sortDir === 'asc' ? 1 : -1
    arr.sort((a, b) => {
      const va = (a[sortBy] ?? '').toString().toLowerCase()
      const vb = (b[sortBy] ?? '').toString().toLowerCase()
      // numeric sort for score and experience
      if (sortBy === 'performanceScore' || sortBy === 'experience') {
        return (Number(a[sortBy] ?? 0) - Number(b[sortBy] ?? 0)) * dir
      }
      if (va < vb) return -1 * dir
      if (va > vb) return 1 * dir
      return 0
    })
    return arr
  }, [filteredEmployees, sortBy, sortDir])

  // pagination
  const total = sortedEmployees.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const paginatedEmployees = sortedEmployees.slice((page - 1) * pageSize, page * pageSize)

  const handleAddEmployee = (newEmployee) => {
    setEmployees([newEmployee, ...employees])
    setShowForm(false)
  }

  function handleStartEdit(employee) {
    setEditingEmployeeId(employee._id || employee.email)
    setEditingScore(String(employee.performanceScore ?? 0))
  }

  function handleOpenEditForm(employee) {
    setEditingEmployee(employee)
  }

  async function handleSaveEdit(employee) {
    try {
      const updated = await apiRequest(`/api/employees/${employee._id}`, {
        method: 'PUT',
        body: { performanceScore: Number(editingScore) }
      })
      setEmployees(current => current.map(item => (item._id === employee._id ? updated : item)))
      setEditingEmployeeId('')
      setEditingScore('0')
    } catch (err) {
      window.alert(err.message)
    }
  }

  function handleCancelEdit() {
    setEditingEmployeeId('')
    setEditingScore('0')
  }

  async function handleDeleteEmployee(employee) {
    if (!isAuthenticated) {
      window.alert('You must be logged in to delete employees. Please login.');
      return window.location.assign('/auth');
    }
    if (!window.confirm(`Delete ${employee.name}?`)) return

    try {
      await apiRequest(`/api/employees/${employee._id}`, { method: 'DELETE' })
      setEmployees(current => current.filter(item => item._id !== employee._id))
    } catch (err) {
      window.alert(err.message)
    }
  }

  function handleSavedEmployee(updated) {
    setEmployees(current => current.map(item => (item._id === updated._id ? updated : item)))
    setEditingEmployee(null)
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main">
        <Topbar />
        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div style={{ fontWeight:700 }}>Employee List Page</div>
            <div style={{ display:'flex', gap:8 }}>
              <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
                {showForm ? 'Cancel' : 'Add Employee'}
              </button>
              <button className="btn-ghost">Import</button>
            </div>
          </div>

          {showForm && (
            <div style={{ marginTop: 20, padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <CandidateForm onAdded={handleAddEmployee} />
            </div>
          )}

          {editingEmployee && (
            <div style={{ marginTop: 20, padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ marginBottom: 8, fontWeight: 700 }}>Edit Employee</div>
              <CandidateForm employee={editingEmployee} onSaved={handleSavedEmployee} onCancel={() => setEditingEmployee(null)} />
            </div>
          )}

          <div style={{ marginTop:12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 10 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <label className="muted" style={{ fontSize: 13 }}>Sort</label>
                <select className="search-input" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                  <option value="name">Name</option>
                  <option value="performanceScore">Performance Score</option>
                  <option value="experience">Experience</option>
                  <option value="department">Department</option>
                </select>
                <button className="btn-ghost" onClick={() => setSortDir(d => d === 'asc' ? 'desc' : 'asc')}>{sortDir === 'asc' ? 'Asc' : 'Desc'}</button>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <label className="muted" style={{ fontSize: 13 }}>Per page</label>
                <select className="search-input" value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}>
                  <option value={6}>6</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
                <div className="muted" style={{ fontSize: 13 }}>{`Showing ${Math.min((page-1)*pageSize+1, total)}-${Math.min(page*pageSize, total)} of ${total}`}</div>
              </div>
            </div>

            <CandidateTable
              candidates={paginatedEmployees}
              searchTerm={searchTerm}
              onSearchTermChange={setSearchTerm}
              departmentFilter={departmentFilter}
              onDepartmentFilterChange={setDepartmentFilter}
              skillFilter={skillFilter}
              onSkillFilterChange={setSkillFilter}
              experienceFilter={experienceFilter}
              onExperienceFilterChange={setExperienceFilter}
              onEdit={handleOpenEditForm}
              isAuthenticated={isAuthenticated}
              onDelete={handleDeleteEmployee}
              selectedEmployeeId={selectedEmployeeId}
              onSelect={setSelectedEmployeeId}
              editingEmployeeId={editingEmployeeId}
              editingScore={editingScore}
              onEditingScoreChange={setEditingScore}
              onStartEdit={handleStartEdit}
              onSaveEdit={handleSaveEdit}
              onCancelEdit={handleCancelEdit}
              skillOptions={skillOptions}
              departmentOptions={departmentOptions}
            />

            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 12 }}>
              <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p-1))}>Prev</button>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button key={i} className={i+1 === page ? 'btn-primary' : 'btn-ghost'} onClick={() => setPage(i+1)}>{i+1}</button>
                ))}
              </div>
              <button className="btn-ghost" disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p+1))}>Next</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
