import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useWorkspace } from '../../contexts/WorkspaceContext'

export default function Sidebar({ items = [] }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { employees } = useWorkspace()
  const [imgError, setImgError] = useState(false)

  // Find actual identity
  const currentEmployee = employees?.find(e => e.id === user?.id)
  const isEmployee = user?.role === 'Employee'

  const displayName = isEmployee ? (currentEmployee?.name || 'Operator') : 'Admin Authority'
  const displayRole = isEmployee ? (currentEmployee?.role || 'Personnel') : 'System Executive'
  const initials = displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  const handleLogout = () => {
    logout()
    navigate('/login')
  }
  const navBadge = (label) => {
    if (label.includes('Overview')) return 'OV'
    if (label.includes('Dashboard')) return 'DB'
    if (label.includes('Department')) return 'DP'
    if (label.includes('Project') || label.includes('Sector')) return 'PR'
    if (label.includes('Task')) return 'TK'
    if (label.includes('RACI')) return 'RC'
    if (label.includes('Guide')) return 'GD'
    if (label.includes('Employee') || label.includes('Workspace')) return 'EM'
    return 'NM'
  }

  return (
    <aside className="sidebar-pro">
      <div className="px-5 pt-5 pb-4 border-b border-stone-200/80 mb-3">
        <div className="brand-logo-shell">
          {!imgError ? (
            <img
              src="/logo.png"
              alt="Brainwave Logo"
              className="w-full h-full object-contain"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex items-center gap-3 px-2">
              <svg viewBox="0 0 24 24" fill="none" className="w-9 h-9 text-orange-400" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="12" cy="12" r="1.5" fill="currentColor" />
              </svg>
              <div className="flex flex-col">
                <span className="font-bold tracking-tight text-[16px] text-slate-900 leading-tight">BRAINWAVE</span>
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.2em]">PM PLATFORM</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {items.map(i => {
          const currentRoute = `${location.pathname}${location.hash || ''}`
          const isActive = currentRoute === i.href || location.pathname === i.href
          return (
            <Link
              key={i.href}
              to={i.href}
              className={`nav-item-pro group ${isActive ? 'active' : ''}`}
            >
              <span className={`w-7 h-7 rounded-lg border text-[10px] font-bold flex items-center justify-center transition-all ${isActive ? 'bg-orange-100 border-orange-300 text-orange-700' : 'bg-stone-100 border-stone-200 text-stone-600 group-hover:text-stone-900 group-hover:border-orange-200 group-hover:bg-orange-50'}`}>
                {navBadge(i.label)}
              </span>
              <span className="tracking-tight">{i.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-6 mt-auto">
        <div className="p-4 rounded-2xl bg-white border border-stone-200 flex items-center gap-4 transition-all duration-300 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center font-bold text-white text-[12px] shadow-sm">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-stone-900 truncate tracking-tight">{displayName}</p>
            <p className="text-[10px] text-stone-500 font-bold uppercase tracking-widest">{displayRole}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="btn-pro btn-pro-ghost w-full mt-3"
        >
          Logout
        </button>
      </div>
    </aside>
  )
}
