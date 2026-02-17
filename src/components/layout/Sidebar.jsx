import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useWorkspace } from '../../contexts/WorkspaceContext'

export default function Sidebar({ items = [] }) {
  const location = useLocation()
  const { user } = useAuth()
  const { employees } = useWorkspace()
  const [imgError, setImgError] = useState(false)

  // Find actual identity
  const currentEmployee = employees?.find(e => e.id === user?.id)
  const isEmployee = user?.role === 'Employee'

  const displayName = isEmployee ? (currentEmployee?.name || 'Operator') : 'Admin Authority'
  const displayRole = isEmployee ? (currentEmployee?.role || 'Personnel') : 'System Executive'
  const initials = displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <aside className="sidebar-pro !bg-white">
      <div className="px-6 py-12 flex flex-col items-center border-b border-slate-50 mb-4">
        <div className="w-full max-w-[200px] aspect-[4/1.5] bg-white flex items-center justify-center p-2 transition-transform duration-500 hover:scale-105">
          {!imgError ? (
            <img
              src="/logo.png"
              alt="Brainwave Logo"
              className="w-full h-full object-contain"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex items-center gap-4">
              <svg viewBox="0 0 24 24" fill="none" className="w-12 h-12 text-orange-600" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="12" cy="12" r="1.5" fill="currentColor" />
              </svg>
              <div className="flex flex-col">
                <span className="font-bold tracking-tighter text-[20px] text-slate-900 leading-tight">BRAINWAVE</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.3em]">TECHNOLOGIE</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        <div className="px-8 mb-4">
          <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.4em]">Operations</p>
        </div>
        {items.map(i => {
          const isActive = location.pathname === i.href
          return (
            <Link
              key={i.href}
              to={i.href}
              className={`nav-item-pro !py-3 ${isActive ? 'active' : 'hover:!bg-slate-50'}`}
            >
              <span className={`w-5 h-5 flex items-center justify-center text-[16px] transition-all ${isActive ? 'text-orange-600 scale-110' : 'text-slate-300 group-hover:text-slate-600'}`}>
                {i.label === 'Dashboard' || i.label === 'My Workspace' ? '⊞' :
                  i.label === 'Departments' || i.label === 'Sectors' ? '▤' :
                    i.label === 'Projects' ? '⌬' :
                      i.label === 'Tasks' ? '✔' :
                        i.label === 'Employees' ? '◈' :
                          i.label === 'RACI Matrix' ? '⌘' :
                            i.label === 'RACI Guide' ? '⁈' : '◦'}
              </span>
              <span className="tracking-tight">{i.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-6 mt-auto">
        <div className="p-4 rounded-3xl bg-slate-50/50 border border-slate-100 flex items-center gap-4 group hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500 cursor-pointer">
          <div className={`w-10 h-10 rounded-2xl bg-orange-600 flex items-center justify-center font-bold text-white text-[12px] shadow-lg group-hover:scale-110 transition-transform`}>
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-bold text-slate-900 truncate tracking-tight">{displayName}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{displayRole}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
