import React, { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useWorkspace } from '../contexts/WorkspaceContext'
import { AuthContext } from '../contexts/AuthContext'

export default function EmployeeDashboard() {
  const { departments, employees, loading } = useWorkspace()
  const { user } = useContext(AuthContext)
  const [imgError, setImgError] = useState(false)
  const navigate = useNavigate()

  // Find actual identity
  const currentEmployee = employees?.find(e => e.id === user?.id)
  const empDeptId = currentEmployee?.departmentId

  if (loading) return <div className="p-20 text-center font-medium text-slate-400 animate-pulse">Establishing Connection...</div>

  return (
    <div className="min-h-screen bg-[#f9fafb] flex flex-col font-['Inter']">
      <div className="toolbar-pro px-8 h-20 border-b border-slate-100 flex items-center justify-between bg-white shadow-sm glass sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-[150px] aspect-[4/1.5] bg-white flex items-center justify-center p-1 overflow-hidden">
            {!imgError ? (
              <img
                src="/logo.png"
                alt="Brainwave Logo"
                className="w-full h-full object-contain"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="flex items-center gap-3">
                <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-orange-600" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                </svg>
                <span className="text-[14px] font-bold tracking-tighter text-slate-900 leading-none">BRAINWAVE</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-8">
          <Link to="/employee/home" className="text-[11px] font-bold text-orange-600 hover:text-orange-800 transition-colors uppercase tracking-[0.2em] bg-orange-50 px-4 py-2 rounded-xl">My Workspace →</Link>
          <div className="w-[1px] h-4 bg-slate-100" />
          <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
            Node: <span className="text-slate-900">{currentEmployee?.name || 'Operator'}</span>
          </div>
        </div>
      </div>

      <main className="flex-1 flex flex-col items-center justify-center p-6 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
        <div className="w-full max-w-[1000px] animate-slide-up">
          <div className="text-center mb-16">
            <div className="inline-block px-4 py-1.5 rounded-full bg-slate-900 text-white text-[10px] font-bold uppercase tracking-[0.3em] mb-6 shadow-xl shadow-slate-900/10">
              Departmental Nexus
            </div>
            <h1 className="text-[42px] font-bold text-slate-900 mb-3 tracking-tighter">
              Select Your Operational Sector
            </h1>
            <p className="text-slate-500 text-[15px] font-medium max-w-lg mx-auto leading-relaxed">
              Personnel must access roadmaps based on their primary designation. Cross-sector access is restricted to administrative clearance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {departments.map(d => {
              const isMyDept = String(d.id) === String(empDeptId)

              return (
                <div
                  key={d.id}
                  onClick={() => isMyDept && navigate(`/employee/departments/${d.id}`)}
                  className={`relative group p-10 bg-white border-2 rounded-3xl transition-all duration-500 flex flex-col h-full overflow-hidden ${isMyDept ? 'border-slate-900 shadow-2xl cursor-pointer hover:scale-[1.02]' : 'border-slate-100 opacity-60 grayscale cursor-not-allowed'}`}
                >
                  {/* Lock Icon for other sectors */}
                  {!isMyDept && (
                    <div className="absolute top-6 right-6 text-[18px]">🔒</div>
                  )}

                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-[24px] mb-8 transition-all ${isMyDept ? 'bg-slate-900 text-white shadow-xl shadow-slate-900/20' : 'bg-slate-50 text-slate-300'}`}>
                    {d.name.toLowerCase().includes('marketing') ? '🎯' : d.name.toLowerCase().includes('software') ? '💻' : '⚙️'}
                  </div>

                  {isMyDept ? (
                    <span className="text-[10px] font-bold text-orange-600 uppercase tracking-[0.2em] mb-2">Authenticated Access</span>
                  ) : (
                    <span className="text-[10px] font-bold text-rose-500 uppercase tracking-[0.2em] mb-2">Access Restricted</span>
                  )}

                  <h3 className="text-[20px] font-bold text-slate-900 mb-3 tracking-tight">{d.name}</h3>
                  <p className="text-slate-500 text-[13px] leading-relaxed mb-10 flex-1 font-medium italic">
                    {isMyDept ? d.description : d.name + ' sector access requires higher clearance.'}
                  </p>

                  <div className={`text-[12px] font-bold uppercase tracking-[0.2em] flex items-center gap-3 transition-transform ${isMyDept ? 'text-slate-900 group-hover:translate-x-2' : 'text-slate-300'}`}>
                    {isMyDept ? 'Initialize Sector →' : 'Locked'}
                  </div>

                  {/* Aesthetic Background element */}
                  {isMyDept && (
                    <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-orange-50 rounded-full opacity-50 group-hover:scale-125 transition-transform duration-700" />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </main>

      <div className="p-10 text-center text-slate-400 text-[10px] font-bold uppercase tracking-[0.3em] bg-white border-t border-slate-100">
        Brainwave Role-Based Access Control • PROTOCOL-ENABLED • {new Date().getFullYear()}
      </div>
    </div>
  )
}
