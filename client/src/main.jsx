import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { AuthProvider } from './context/AuthContext'
import Dashboard from './pages/Dashboard'
import Candidates from './pages/Candidates'
import Matching from './pages/Matching'
import Analytics from './pages/Analytics'
import Auth from './pages/Auth'

function Root(){
	return (
		<AuthProvider>
			<BrowserRouter>
				<Routes>
					<Route path="/" element={<Dashboard/>} />
					<Route path="/employees" element={<Candidates/>} />
					<Route path="/recommendations" element={<Matching/>} />
					<Route path="/insights" element={<Analytics/>} />
					<Route path="/auth" element={<Auth/>} />
					<Route path="/candidates" element={<Candidates/>} />
					<Route path="/matching" element={<Matching/>} />
					<Route path="/analytics" element={<Analytics/>} />
				</Routes>
			</BrowserRouter>
		</AuthProvider>
	)
}

createRoot(document.getElementById('root')).render(<Root />)
