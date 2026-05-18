import React, { useEffect, useState } from 'react'
import CandidateForm from './components/CandidateForm'
import JobForm from './components/JobForm'
import CandidateList from './components/CandidateList'
import Navbar from './components/Navbar'
import { motion } from 'framer-motion'
import { apiUrl } from './lib/api'

export default function App() {
  const [candidates, setCandidates] = useState([])

  useEffect(() => {
    fetch(apiUrl('/api/candidates')).then(r => r.json()).then(setCandidates).catch(()=>{})
  }, [])

  return (
    <div className="app">
      <Navbar />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="hero">
          <div>
            <div className="title">Candidate Shortlisting</div>
            <div className="subtitle">Add candidates, run deterministic and AI-assisted shortlists.</div>
          </div>
        </div>

        <div className="grid">
          <div className="left panel">
            <CandidateForm onAdded={(c)=>setCandidates(prev=>[c,...prev])} />
            <JobForm />
          </div>
          <div className="right panel">
            <CandidateList candidates={candidates} />
          </div>
        </div>
      </motion.div>
    </div>
  )
}
