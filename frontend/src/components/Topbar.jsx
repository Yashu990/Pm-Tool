import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useWorkspace } from '../contexts/WorkspaceContext'

export default function Topbar({ title, actions = null }) {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { employees } = useWorkspace()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const currentEmployee = employees?.find(e => e.id === user?.id)
  const isEmployee = user?.role === 'Employee'

  const displayName = isEmployee ? (currentEmployee?.name || 'Operator') : 'Administrator'
  const displayRole = isEmployee ? (currentEmployee?.role || 'Employee') : 'Admin'
  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  })

  return (
    <header className="toolbar-pro flex-wrap gap-y-2">
      <div className="min-w-0 flex-1">
        <p className="text-[26px] font-bold text-slate-900 tracking-tight leading-[1.1] truncate">{title}</p>
      </div>

      {actions ? (
        <div className="flex items-center gap-2 flex-wrap justify-end">{actions}</div>
      ) : (
        <div className="flex items-center gap-2 flex-wrap justify-end">
          <div className="hidden xl:flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-[0.12em]">{todayLabel}</span>
          </div>
          <div className="hidden md:block text-right px-3 py-2 rounded-xl border border-slate-200 bg-white">
            <p className="text-[12px] font-semibold text-slate-800 leading-tight">{displayName}</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-[0.12em]">{displayRole}</p>
          </div>
          <button
            onClick={handleLogout}
            className="btn-pro btn-pro-ghost !py-2.5"
          >
            Logout
          </button>
        </div>
      )}
    </header>
  )
}
