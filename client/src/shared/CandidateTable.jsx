import React from 'react'

export default function CandidateTable({
  candidates,
  searchTerm,
  onSearchTermChange,
  departmentFilter,
  onDepartmentFilterChange,
  skillFilter,
  onSkillFilterChange,
  experienceFilter,
  onExperienceFilterChange,
  onEdit,
  onDelete,
  isAuthenticated = false,
  selectedEmployeeId,
  onSelect,
  departmentOptions = [],
  skillOptions = [],
  editingEmployeeId,
  editingScore,
  onEditingScoreChange,
  onStartEdit,
  onSaveEdit,
  onCancelEdit
}){
  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'1.5fr 1fr 1fr 1fr', gap:8, marginBottom:12 }}>
        <input
          className="search-input"
          placeholder="Search by name, skill, email, department"
          value={searchTerm}
          onChange={e => onSearchTermChange?.(e.target.value)}
        />
        <select
          className="search-input"
          value={departmentFilter}
          onChange={e => onDepartmentFilterChange?.(e.target.value)}
        >
          <option value="all">All departments</option>
          {departmentOptions.map(option => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
        <select
          className="search-input"
          value={skillFilter}
          onChange={e => onSkillFilterChange?.(e.target.value)}
        >
          <option value="all">All skills</option>
          {skillOptions.map(skill => (
            <option key={skill} value={skill}>{skill}</option>
          ))}
        </select>
        <select
          className="search-input"
          value={experienceFilter}
          onChange={e => onExperienceFilterChange?.(e.target.value)}
        >
          <option value="all">All experience</option>
          <option value="0-2">0 - 2 years</option>
          <option value="3-5">3 - 5 years</option>
          <option value="6+">6+ years</option>
        </select>
        <select className="search-input" value={selectedEmployeeId || ''} onChange={e => onSelect?.(e.target.value)}>
          <option value="">Select employee</option>
          {candidates.map(employee => (
            <option key={employee._id || employee.email} value={employee._id || employee.email}>
              {employee.name}
            </option>
          ))}
        </select>
      </div>

      {candidates.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '28px 16px', marginBottom: 12 }}>
          <div style={{ fontWeight: 700 }}>No employees match your filters</div>
          <div className="muted" style={{ marginTop: 6 }}>Try a different search term or clear the filters.</div>
        </div>
      )}

      <div style={{ display:'grid', gap:10 }}>
        {candidates.map(c => {
          const isEditing = editingEmployeeId === (c._id || c.email)
          return (
            <div key={c._id || c.email} className="card" style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:12 }}>
              <div style={{ display:'flex', gap:12, alignItems:'center', minWidth: 0 }}>
                <div className="pill">{(c.name||'U').slice(0,1).toUpperCase()}</div>
                <div>
                  <div style={{ fontWeight:700 }}>{c.name}</div>
                  <div className="muted">{c.email}</div>
                  <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{c.department} • {c.performanceScore}% performance • {c.experience} yrs</div>
                </div>
              </div>
              <div style={{ display:'flex', gap:12, alignItems:'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <div className="tags">{(c.skills||[]).slice(0,4).map(s=> <span className="tag" key={s}>{s}</span>)}</div>
                {isEditing ? (
                  <>
                    <input
                      className="search-input"
                      type="number"
                      min="0"
                      max="100"
                      style={{ width: 120 }}
                      value={editingScore}
                      onChange={e => onEditingScoreChange?.(e.target.value)}
                    />
                    <button className="btn-primary" onClick={() => onSaveEdit?.(c)}>Save</button>
                    <button className="btn-ghost" onClick={onCancelEdit}>Cancel</button>
                  </>
                ) : (
                  <>
                    <div className="pill">{c.experience} yrs</div>
                    {isAuthenticated && onEdit && <button className="btn-ghost" onClick={() => onEdit?.(c)}>Edit</button>}
                    {isAuthenticated && onDelete && <button className="btn-ghost" onClick={() => onDelete(c)}>Delete</button>}
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
