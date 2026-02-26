import React, { useContext } from 'react'
import { useParams, Link } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/Topbar'
import { AuthContext } from '../contexts/AuthContext'
import { useWorkspace } from '../contexts/WorkspaceContext'

export default function EmployeeDepartment() {
  const { deptId } = useParams()
  const { user } = useContext(AuthContext)
  const { employees, departments, loading } = useWorkspace()

  const emp = employees?.find(e => e.id === user?.id)
  const dept = departments?.find(d => String(d.id) === String(deptId))
  const employeeDepartment = departments?.find(d => String(d.id) === String(emp?.departmentId))
  const employeeDepartmentName = employeeDepartment?.name || 'Unassigned'

  if (loading) return <div className="p-20 text-center font-medium text-slate-400 animate-pulse">Scanning Roadmap...</div>

  if (!dept) return <div className="p-12 text-center text-slate-400 font-medium tracking-widest">ERROR: LOCALIZATION FAILURE (404)</div>

  // CHECK ACCESS: If employee department ID doesn't match the URL deptId
  const isAuthorized = String(emp?.departmentId) === String(deptId)
  const departmentRoute = emp?.departmentId ? `/employee/departments/${emp.departmentId}` : '/employee'

  const items = [
    { label: 'Overview', href: '/employee' },
    { label: 'Projects', href: departmentRoute },
    { label: "Today", href: '/employee/today' },
    { label: 'Board', href: '/employee/home' },
    { label: 'Guide', href: '/employee/raci-guide' },
  ]

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-['Inter']">
        <div className="card-pro max-w-md text-center border-rose-100 shadow-2xl animate-slide-up">
          <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center text-[40px] mx-auto mb-8 shadow-inner shadow-rose-200">🔒</div>
          <h1 className="text-[24px] font-bold text-slate-900 tracking-tighter mb-4">RESTRICTED ACCESS</h1>
          <p className="text-slate-500 text-[14px] leading-relaxed mb-10 font-medium">
            Your personnel profile is currently synchronized with the <span className="font-bold text-slate-900">{employeeDepartmentName}</span> sector. Access to the <span className="font-bold text-slate-900">{dept.name}</span> roadmap is prohibited.
          </p>
          <Link to="/employee" className="btn-pro btn-pro-primary !bg-slate-900 shadow-xl shadow-slate-900/10 py-3.5 w-full font-bold uppercase tracking-[0.2em] text-[11px]">
            Return to Authorized Nexus
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="app-container">
      <Sidebar items={items} />
      <div className="main-layout flex-1">
        <Topbar title={`${dept.name} Roadmap`} />

        <main className="content-area animate-slide-up">
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <Link to="/employee" className="text-[12px] font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest">Sectors</Link>
              <span className="text-slate-300 text-[10px]">/</span>
              <span className="text-[12px] font-bold text-slate-900 uppercase tracking-widest">{dept.name}</span>
            </div>
            <h1 className="text-[24px] font-bold text-slate-900 tracking-tight">Active Sector Strategy</h1>
            <p className="text-[13px] text-slate-500 mt-1 font-medium">Monitoring the operational stream of the authorized {dept.name} sector.</p>
          </div>

          {(dept.projects || []).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {(dept.projects || []).map(project => {
                const empTasks = project.tasks?.filter(t => t.assignedEmployeeId === emp?.id) || []
                const completed = empTasks.filter(t => t.status === 'Completed').length
                const percent = empTasks.length > 0 ? Math.round((completed / empTasks.length) * 100) : 0

                return (
                  <div key={project.id} className="card-pro group flex flex-col h-full hover:border-slate-800 transition-all bg-white border-slate-100 shadow-sm hover:shadow-2xl">
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-6">
                        <span className={`status-pill ${project.status === 'Completed' ? 'pill-done' : 'pill-progress'}`}>
                          {project.status || 'Planned'}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Project Progress</span>
                          <span className="text-[12px] font-bold text-slate-900 tabular-nums">{percent}%</span>
                        </div>
                      </div>
                      <h3 className="text-[16px] font-bold text-slate-900 mb-2 truncate group-hover:text-orange-600 transition-colors uppercase tracking-tight">{project.name}</h3>
                      <p className="text-[12px] text-slate-500 leading-relaxed line-clamp-3 mb-8 font-medium italic">"{project.description}"</p>
                    </div>

                    <div className="pt-6 border-t border-slate-50">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Unit Allocation</span>
                        <span className="text-[11px] font-bold text-slate-900 bg-slate-50 px-2.5 py-1 rounded border border-slate-100">{empTasks.length} Assigned</span>
                      </div>

                      {empTasks.length > 0 ? (
                        <div className="mt-4">
                          <div className="w-full h-1.5 bg-slate-50 border border-slate-100 rounded-full overflow-hidden mb-2">
                            <div
                              className="h-full bg-slate-900 group-hover:bg-indigo-600 transition-all duration-700"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 p-3 bg-slate-50 rounded border border-dashed border-slate-200">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest text-center">No assignments in this scope</p>
                        </div>
                      )}

                      <Link
                        to={`/employee/projects/${project.id}`}
                        className="w-full mt-8 btn-pro btn-pro-primary !bg-slate-900 shadow-none py-3 !text-[11px] font-bold uppercase tracking-[0.2em] transition-all hover:tracking-[0.3em]"
                      >
                        Inspect Roadmap →
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="py-24 text-center border-2 border-dashed border-slate-200 rounded-3xl bg-white shadow-inner">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-[28px] mx-auto mb-6 shadow-sm grayscale opacity-30">○</div>
              <h3 className="text-[18px] font-bold text-slate-900 mb-2 tracking-tight">Stationary Phase Detected</h3>
              <p className="text-slate-400 text-[14px] font-medium italic max-w-sm mx-auto leading-relaxed">No active projects have been initialized in the authorized {dept.name} sector yet.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
