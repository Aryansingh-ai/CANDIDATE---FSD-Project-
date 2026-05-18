import React from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, Sparkles, BarChart3, Settings } from 'lucide-react'

const navItems = [
  { to: '/', label: 'Register', icon: LayoutDashboard },
  { to: '/employees', label: 'Employees', icon: Users },
  { to: '/recommendations', label: 'AI Recommendations', icon: Sparkles },
  { to: '/insights', label: 'Insights', icon: BarChart3 },
]

const bottomItems = [
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">ES</div>
        <div className="sidebar-brand">
          <div className="sidebar-brand-title">Employee Suite</div>
          <div className="sidebar-brand-sub">AI-powered workforce manager</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            <span className="nav-icon">
              <item.icon size={20} strokeWidth={1.5} />
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-footer-label">Saved Shortlists</div>
        <div>
          <div className="shortlist-item">Frontend Role</div>
          <div className="shortlist-item">Backend Role</div>
        </div>

        <div style={{ marginTop: 16 }}>
          <nav className="sidebar-nav" style={{ margin: 0 }}>
            {bottomItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'active' : ''}`
                }
              >
                <span className="nav-icon">
                  <item.icon size={20} strokeWidth={1.5} />
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </aside>
  )
}
