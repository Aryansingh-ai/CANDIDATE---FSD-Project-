import React, { useState } from 'react'
import { apiUrl } from '../lib/api'

function ScoreRow({ c, score, skills, onAsk }){
  const pct = Math.round((score || 0) * 100)
  return (
    <div style={{ marginBottom:10 }}>
      <div className="result-row">
        <div style={{ fontWeight:600 }}>{c.name}</div>
        <div style={{ width: 72, textAlign:'right' }}>{pct}%</div>
      </div>
      <div className="bar" style={{ marginTop:6 }}>
        <div className="bar-fill" style={{ width: `${pct}%` }} />
      </div>
      {skills?.length>0 && (
        <div className="tags" style={{ marginTop:8 }}>
          {skills.map(s => <div className="tag" key={s}>{s}</div>)}
        </div>
      )}
      <div style={{ marginTop:8, display:'flex', gap:8 }}>
        <button className="ghost" onClick={()=>onAsk(c)}>Interview Qs</button>
      </div>
    </div>
  )
}

export default function ResultsView({ data }){
  const basic = data.basic || []
  const aiText = data.ai || ''
  const job = data.job || {}
  const [questionsMap, setQuestionsMap] = useState({})
  const [loadingMap, setLoadingMap] = useState({})

  async function askQuestions(candidate){
    const id = candidate._id || candidate.email
    setLoadingMap(m=>({ ...m, [id]: true }))
    try {
      const res = await fetch(apiUrl('/api/ai/questions'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ candidateId: candidate._id, job }) })
      const json = await res.json()
      setQuestionsMap(m=>({ ...m, [id]: json.questions }))
    } catch (err) {
      setQuestionsMap(m=>({ ...m, [id]: 'AI service error' }))
    } finally {
      setLoadingMap(m=>({ ...m, [id]: false }))
    }
  }
  return (
    <div>
      <h4 style={{ margin: '8px 0' }}>Shortlist</h4>
      {basic.slice(0,6).map(c => (
        <div key={c._id || c.email}>
          <ScoreRow c={c} score={c.matchScore} skills={c.matchedSkills} onAsk={askQuestions} />
          <div style={{ marginTop:6 }}>
            {loadingMap[c._id || c.email] && <div style={{ color:'var(--muted)' }}>Generating questions...</div>}
            {questionsMap[c._id || c.email] && (
              <div className="ai-box" style={{ marginTop:8, whiteSpace:'pre-wrap' }}>{questionsMap[c._id || c.email]}</div>
            )}
          </div>
        </div>
      ))}

      <div className="ai-box">
        <strong>AI Recommendation</strong>
        <div style={{ marginTop:8 }}>{typeof aiText === 'string' ? aiText : JSON.stringify(aiText)}</div>
      </div>
    </div>
  )
}
