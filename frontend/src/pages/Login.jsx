import React, { useState, useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../contexts/AuthContext'
import { useWorkspace } from '../contexts/WorkspaceContext'
import { workspaceApi } from '../services/api'

export default function Login() {
  const [role, setRole] = useState('Employee')
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [imgError, setImgError] = useState(false)
  const navigate = useNavigate()
  const { login } = useContext(AuthContext)
  const { employees, loading, refreshData, syncError, usingMockData } = useWorkspace()

  useEffect(() => {
    if (!loading) {
      setSelectedEmployeeId(prev => {
        const hasCurrent = employees.some(emp => String(emp.id) === String(prev))
        return hasCurrent ? prev : (employees[0] ? String(employees[0].id) : '')
      })
    }
  }, [employees, loading])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!password) {
      setError('Password is required.')
      return
    }

    if (role === 'Employee' && !selectedEmployeeId) {
      setError('Select an employee account.')
      return
    }

    try {
      setSubmitting(true)
      const auth = await workspaceApi.login({
        role,
        employeeId: role === 'Employee' ? parseInt(selectedEmployeeId) : null,
        password
      })
      login(auth)
      await refreshData()

      if (auth.user?.role === 'Admin') {
        navigate('/admin')
        return
      }

      if (auth.user?.departmentId) {
        navigate(`/employee/departments/${auth.user.departmentId}`)
      } else {
        navigate('/employee')
      }
    } catch (err) {
      setError(err?.message || 'Login failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[linear-gradient(140deg,#f7f9fc_0%,#edf2f9_48%,#e8eef7_100%)]">
      <div className="w-full max-w-[980px] grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch animate-slide-up">
        <section className="rounded-3xl p-10 bg-[linear-gradient(180deg,#0f2f63_0%,#123e7d_55%,#0a2a58_100%)] text-slate-100 shadow-2xl shadow-slate-900/25 border border-blue-900/30">
          <div className="max-w-[360px]">
            {!imgError ? (
              <div className="inline-flex items-center justify-center rounded-xl px-3 py-2 bg-white/95 border border-blue-100 shadow-md shadow-blue-950/20">
                <img
                  src="/logo.png"
                  alt="Brainwave Logo"
                  className="w-[180px] h-auto object-contain"
                  onError={() => setImgError(true)}
                />
              </div>
            ) : (
              <h1 className="text-[34px] text-white">BRAINWAVE</h1>
            )}

            <p className="text-[10px] uppercase tracking-[0.2em] text-orange-200 mt-8">
              Internal Project Operations
            </p>
            <h2 className="text-[28px] text-white mt-4 leading-tight">
              Central workspace for departmental project execution.
            </h2>
            <p className="text-[14px] text-blue-100 mt-5 leading-relaxed">
              Track tasks, resolve blockers, and align accountability using a shared RACI model across teams.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/25 p-4">
              <p className="text-[10px] uppercase tracking-[0.12em] text-blue-100/90">Task Ops</p>
              <p className="text-[16px] font-semibold mt-2 text-white">Live</p>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/25 p-4">
              <p className="text-[10px] uppercase tracking-[0.12em] text-blue-100/90">RACI</p>
              <p className="text-[16px] font-semibold mt-2 text-white">Integrated</p>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/25 p-4">
              <p className="text-[10px] uppercase tracking-[0.12em] text-blue-100/90">Reports</p>
              <p className="text-[16px] font-semibold mt-2 text-white">Unified</p>
            </div>
          </div>
        </section>

        <section className="card-pro rounded-3xl p-8 md:p-10 bg-white/95">
          <p className="text-[11px] uppercase tracking-[0.2em] text-slate-600">Sign In</p>
          <h1 className="text-[28px] mt-2 text-slate-900">Access Workspace</h1>
          <p className="text-[14px] text-slate-600 mt-3">Choose your role to continue.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setRole('Admin')}
                className={`py-2.5 rounded-lg text-[12px] font-semibold transition ${role === 'Admin' ? 'bg-white text-slate-900 shadow-sm border border-slate-200' : 'text-slate-600 hover:text-slate-800'}`}
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => setRole('Employee')}
                className={`py-2.5 rounded-lg text-[12px] font-semibold transition ${role === 'Employee' ? 'bg-white text-slate-900 shadow-sm border border-slate-200' : 'text-slate-600 hover:text-slate-800'}`}
              >
                Employee
              </button>
            </div>

            {role === 'Employee' && (
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-2">Employee</label>
                <select
                  className="input-pro"
                  value={selectedEmployeeId}
                  onChange={e => setSelectedEmployeeId(e.target.value)}
                  disabled={loading}
                >
                  {loading ? (
                    <option>Loading employees...</option>
                  ) : (
                    employees.map(emp => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} - {emp.role}
                      </option>
                    ))
                  )}
                </select>
                {!loading && usingMockData && (
                  <div className="mt-2">
                    <p className="text-[12px] text-amber-700">
                      Backend API is unreachable. Using local demo employees for now.
                    </p>
                    <button
                      type="button"
                      onClick={refreshData}
                      className="mt-2 text-[11px] font-semibold text-slate-700 hover:text-slate-900 underline"
                    >
                      Retry backend connection
                    </button>
                  </div>
                )}
                {!loading && employees.length === 0 && !usingMockData && (
                  <div className="mt-2">
                    <p className="text-[12px] text-rose-600">
                      No employees loaded from backend{syncError ? `: ${syncError}` : '.'}
                    </p>
                    <button
                      type="button"
                      onClick={refreshData}
                      className="mt-2 text-[11px] font-semibold text-slate-700 hover:text-slate-900 underline"
                    >
                      Retry loading employees
                    </button>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-2">Password</label>
              <input
                className="input-pro"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <p className="text-[12px] text-rose-600">{error}</p>
            )}

            <button className="btn-pro btn-pro-primary w-full !py-3.5" disabled={submitting || (role === 'Employee' && (!selectedEmployeeId || loading))}>
              Continue
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}
