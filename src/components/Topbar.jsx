import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useWorkspace } from '../contexts/WorkspaceContext'

export default function Topbar({ title }) {
  const navigate = useNavigate()
  const { user, setUser } = useAuth()
  const { employees } = useWorkspace()

  const handleLogout = () => {
    setUser(null)
    navigate('/login')
  }

  const currentEmployee = employees?.find(e => e.id === user?.id)
  const isEmployee = user?.role === 'Employee'

  const displayName = isEmployee ? (currentEmployee?.name || 'Operator') : 'Administrator'

  return (
    <header className="toolbar-pro glass">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <span className="text-slate-300 font-bold text-[18px]">/</span>
          <h1 className="text-[15px] font-bold text-slate-900 tracking-tight">{title}</h1>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 border border-slate-100 rounded-full">
          <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(249,115,22,0.4)]" />
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Live Sync</span>
        </div>
      </div>

      <div className="flex items-center gap-8">
        <div className="relative group hidden md:block">
          <input
            className="w-96 bg-white/50 border border-slate-100 rounded-2xl px-5 py-2.5 text-[13px] placeholder:text-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 transition-all outline-none font-medium shadow-sm"
            placeholder="Search roadmaps, personnel, or identifiers..."
          />
          <div className="absolute right-4 top-3 px-2 bg-slate-50 border border-slate-100 rounded-lg text-[9px] font-bold text-slate-400 pointer-events-none shadow-sm">
            ⌘ + K
          </div>
        </div>

        <div className="h-4 w-[1px] bg-slate-100" />

        <div className="flex items-center gap-8">
          <button
            onClick={handleLogout}
            className="text-[11px] text-slate-400 hover:text-slate-900 font-bold uppercase tracking-[0.2em] transition-all"
          >
            Terminal Logout
          </button>
        </div>
      </div>
    </header>
  )
}
