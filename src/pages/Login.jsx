import React, { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../contexts/AuthContext'
import { useWorkspace } from '../contexts/WorkspaceContext'

export default function Login() {
  const [role, setRole] = useState('Employee')
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('1')
  const [imgError, setImgError] = useState(false)
  const navigate = useNavigate()
  const { setUser } = useContext(AuthContext)
  const { employees, loading } = useWorkspace()

  function handleSubmit(e) {
    e.preventDefault()
    if (role === 'Admin') {
      setUser({ role: 'Admin', id: null })
      navigate('/admin')
    } else {
      setUser({ role: 'Employee', id: parseInt(selectedEmployeeId) })
      navigate('/employee')
    }
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none select-none">
        <div className="absolute inset-0 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:24px_24px]"></div>
      </div>

      <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-orange-50 rounded-full blur-[120px] opacity-60"></div>
      <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-slate-50 rounded-full blur-[120px] opacity-60"></div>

      <div className="w-full max-w-[420px] relative z-10 animate-slide-up">
        <div className="flex flex-col items-center justify-center gap-6 mb-10">
          <div className="w-[200px] aspect-[4/1.5] flex items-center justify-center overflow-hidden transition-all duration-700 hover:scale-110">
            {!imgError ? (
              <img
                src="/logo.png"
                alt="Brainwave Logo"
                className="w-full h-full object-contain filter drop-shadow-sm"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="flex flex-col items-center gap-4">
                <svg viewBox="0 0 24 24" fill="none" className="w-16 h-16 text-orange-600" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                </svg>
                <h1 className="text-[44px] font-bold tracking-tighter text-slate-900 leading-none">BRAINWAVE</h1>
              </div>
            )}
          </div>
          {!imgError && (
            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.4em]">QUANTUM OPS • SECURE ACCESS</p>
          )}
        </div>

        <div className="bg-white/80 backdrop-blur-xl border border-slate-100 rounded-[32px] p-10 shadow-2xl shadow-slate-200/50">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="flex p-1.5 bg-slate-50 border border-slate-100 rounded-2xl">
              <button
                type="button"
                onClick={() => setRole('Admin')}
                className={`flex-1 py-3 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all duration-300 ${role === 'Admin' ? 'bg-white text-slate-900 shadow-lg shadow-slate-900/5 border border-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Executive
              </button>
              <button
                type="button"
                onClick={() => setRole('Employee')}
                className={`flex-1 py-3 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all duration-300 ${role === 'Employee' ? 'bg-white text-slate-900 shadow-lg shadow-slate-900/5 border border-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Personnel
              </button>
            </div>

            <div className="space-y-6">
              {role === 'Employee' && (
                <div className="animate-fade-in">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5 ml-1">Identity Sync</label>
                  <select
                    className="input-pro appearance-none cursor-pointer"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.2rem' }}
                    value={selectedEmployeeId}
                    onChange={e => setSelectedEmployeeId(e.target.value)}
                    disabled={loading}
                  >
                    {loading ? (
                      <option>Scanning Protocols...</option>
                    ) : (
                      employees.map(emp => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} — {emp.role}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5 ml-1">Secure Passkey</label>
                <input
                  className="input-pro"
                  type="password"
                  defaultValue="••••••••••••"
                  placeholder="Enter Access Key"
                />
              </div>
            </div>

            <button className="w-full btn-pro btn-pro-primary !py-4 text-[13px] rounded-2xl !bg-[#f97316] hover:!bg-orange-700 active:!bg-orange-800 transition-all duration-300 shadow-xl shadow-orange-200/40">
              Initialize Authority
            </button>

            <div className="text-center pt-2">
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest hover:text-orange-600 cursor-pointer transition-colors duration-300">Request Cryptographic Recovery</span>
            </div>
          </form>
        </div>

        <div className="mt-16 text-center space-y-2">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.4em]">Integrated Operational Platform</p>
          <p className="text-slate-300 text-[9px] font-medium tracking-widest">ENCRYPTED NODE-44 • LATENCY: 12MS</p>
        </div>
      </div>
    </div>
  )
}
