import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useWorkspace } from '../contexts/WorkspaceContext'
import ProjectModal from '../components/ProjectModal'
import TaskModal from '../components/TaskModal'
import Topbar from '../components/Topbar'
import Sidebar from '../components/layout/Sidebar'
import { workspaceApi } from '../services/api'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { departments, employees, reports, refreshData, loading } = useWorkspace()
  const [showProjectModal, setShowProjectModal] = useState(false)
  const [showTaskModal, setShowTaskModal] = useState(false)

  const allProjects = (departments || []).flatMap(d => d.projects || [])
  const allTasks = allProjects.flatMap(p =>
    (p.tasks || []).map(t => ({ ...t, projectName: p.name }))
  )

  const totalDepartments = (departments || []).length
  const totalProjects = allProjects.length
  const activeTasksCount = allTasks.filter(t => t.status !== 'Completed').length
  const blockedTasksCount = allTasks.filter(t => t.status === 'Blocked').length

  const sidebarItems = [
    { label: 'Dashboard', href: '/admin' },
    { label: 'Departments', href: '/admin/departments' },
    { label: 'Tasks', href: '/admin/tasks' },
    { label: 'RACI Matrix', href: '/admin/raci' },
    { label: 'Employees', href: '/admin/employees' },
  ]

  const highPriorityTasks = allTasks.filter(t => t.priority === 'High' && t.status !== 'Completed').slice(0, 5)

  const handleCreateProject = async (data) => {
    await workspaceApi.createProject(data)
    refreshData()
  }

  const handleCreateTask = async (data) => {
    await workspaceApi.createTask(data)
    refreshData()
  }

  if (loading) return <div className="p-20 text-center font-medium text-slate-400 animate-pulse">Synchronizing Core...</div>

  return (
    <div className="app-container">
      <Sidebar items={sidebarItems} />
      <div className="main-layout flex-1 overflow-y-auto">
        <Topbar title="General Overview" />

        <main className="content-area animate-slide-up pb-20">
          <div className="flex items-end justify-between mb-12">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Operational Health: Optimal</span>
              </div>
              <h1 className="text-[36px] font-bold text-slate-900 tracking-tighter">Enterprise Overview</h1>
              <p className="text-[14px] text-slate-500 mt-1 font-medium italic leading-relaxed">Cross-departmental synchronization and human capital metrics.</p>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setShowProjectModal(true)} className="btn-pro btn-pro-ghost !px-8 !py-3 !rounded-2xl border-slate-200">New Roadmap</button>
              <button onClick={() => setShowTaskModal(true)} className="btn-pro btn-pro-primary !px-8 !py-3 !rounded-2xl shadow-xl shadow-slate-900/10">Initialize Task</button>
            </div>
          </div>

          {/* KPI Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            <div className="card-pro relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-orange-50/50 rounded-full blur-2xl" />
              <p className="label-small mb-4">Operations Units</p>
              <div className="flex items-baseline gap-2">
                <span className="text-[36px] font-bold text-slate-900 tracking-tight">{totalDepartments}</span>
                <span className="text-[12px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">Active</span>
              </div>
            </div>
            <div className="card-pro relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-slate-50 rounded-full blur-2xl" />
              <p className="label-small mb-4">Live Roadmaps</p>
              <div className="flex items-baseline gap-2">
                <span className="text-[36px] font-bold text-slate-900 tracking-tight">{totalProjects}</span>
                <span className="text-[12px] font-bold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-lg">Synced</span>
              </div>
            </div>
            <div className="card-pro relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-orange-50/50 rounded-full blur-2xl" />
              <p className="label-small mb-4">Open Allocation</p>
              <div className="flex items-baseline gap-2">
                <span className="text-[36px] font-bold text-slate-900 tracking-tight">{activeTasksCount}</span>
                <span className="text-[12px] font-bold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-lg">Pipeline</span>
              </div>
            </div>
            <div className="card-pro relative overflow-hidden border-rose-100 bg-rose-50/10">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-rose-50 rounded-full blur-2xl" />
              <p className="label-small !text-rose-400 mb-4">Critical Impediments</p>
              <div className="flex items-baseline gap-2">
                <span className="text-[36px] font-bold text-rose-600 tracking-tight">{blockedTasksCount}</span>
                <span className="text-[12px] font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg">Action Req.</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-12">
              <section>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <h2 className="text-[13px] font-bold text-slate-900 uppercase tracking-[0.2em]">Operational Blockers</h2>
                  </div>
                  <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-3 py-1 rounded-full tracking-widest border border-rose-100 italic animate-pulse">REPORTS INBOUND</span>
                </div>
                <div className="card-pro !p-0 overflow-hidden border-slate-100 bg-white shadow-xl shadow-slate-100/50">
                  <div className="divide-y divide-slate-50">
                    {reports && reports.length > 0 ? [...reports].reverse().slice(0, 5).map(report => {
                      const emp = employees.find(e => e.id === report.employeeId)
                      return (
                        <div key={report.id} className="px-8 py-6 flex items-start justify-between group hover:bg-rose-50/[0.02] transition-colors">
                          <div className="flex items-start gap-5">
                            <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 font-bold text-[14px] shadow-sm animate-pulse">!</div>
                            <div>
                              <p className="text-[15px] font-bold text-slate-900 tracking-tight">{report.taskName}</p>
                              <p className="text-[13px] text-rose-600 font-bold mt-1.5 leading-relaxed bg-rose-50/50 px-3 py-1 border border-rose-100/30 rounded-lg inline-block">Reason: {report.reason}</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-3 flex items-center gap-2">
                                <span className="text-slate-900">{emp?.name || 'Anonymous'}</span>
                                <span className="text-slate-200">/</span>
                                <span>Reported at {new Date(report.timestamp).toLocaleTimeString()}</span>
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => navigate(`/admin/tasks`)}
                            className="text-[11px] font-bold text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-xl"
                          >
                            Resolve →
                          </button>
                        </div>
                      )
                    }) : (
                      <div className="p-24 text-center">
                        <span className="text-3xl grayscale opacity-30 mb-4 block">🧘</span>
                        <p className="text-slate-400 text-[14px] font-medium italic">Operational status nominal. No active blockers detected.</p>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-[13px] font-bold text-slate-900 uppercase tracking-[0.2em]">High Priority Pipeline</h2>
                  <Link to="/admin/tasks" className="text-[11px] font-bold text-orange-600 hover:text-orange-800 tracking-widest uppercase underline underline-offset-4 decoration-orange-100">Audit Backlog →</Link>
                </div>
                <div className="card-pro !p-0 overflow-hidden bg-white shadow-xl shadow-slate-100/50 border-slate-100">
                  <div className="divide-y divide-slate-50">
                    {highPriorityTasks.length > 0 ? highPriorityTasks.map(t => (
                      <div key={t.id} className="px-8 py-6 flex items-center justify-between group hover:bg-slate-50/50 transition-colors">
                        <div className="flex items-center gap-6">
                          <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.4)]" />
                          <div>
                            <p className="text-[15px] font-bold text-slate-900 tracking-tight group-hover:text-orange-600 transition-colors">{t.name}</p>
                            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.1em] mt-1.5">{t.projectName} <span className="text-slate-200 mx-2">•</span> Due {t.dueDate}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-10">
                          <span className="status-pill pill-progress">Operating</span>
                          <button className="text-slate-200 hover:text-slate-900 font-bold text-[20px] transition-colors">⋯</button>
                        </div>
                      </div>
                    )) : (
                      <div className="p-24 text-center text-slate-400 text-[14px] font-medium italic">Pipeline clear of critical impediments.</div>
                    )}
                  </div>
                </div>
              </section>
            </div>

            <div className="space-y-12">
              <section>
                <h2 className="text-[13px] font-bold text-slate-900 uppercase tracking-[0.2em] mb-6 px-1">Sector Stability</h2>
                <div className="card-pro space-y-10 bg-white border-slate-100 shadow-xl shadow-slate-100/50">
                  {departments.map(dept => {
                    return (
                      <div key={dept.id} className="group cursor-default">
                        <div className="flex justify-between items-end text-[11px] font-bold uppercase tracking-[0.15em] mb-4">
                          <span className="text-slate-400 group-hover:text-slate-900 transition-colors">{dept.name}</span>
                          <span className="text-slate-900 font-display text-[14px]">92%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-50 border border-slate-100 rounded-full overflow-hidden shadow-inner p-[1px]">
                          <div className="h-full bg-slate-900 group-hover:bg-orange-600 rounded-full transition-all duration-1000 ease-out" style={{ width: '92%' }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>

              <section className="p-8 bg-[#09090b] rounded-[32px] shadow-2xl shadow-slate-900/40 relative overflow-hidden group">
                <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-orange-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />
                <p className="text-orange-400 text-[11px] font-bold uppercase tracking-[0.3em] mb-4">Cognitive Insight</p>
                <h3 className="text-white text-[20px] font-bold tracking-tight mb-4 leading-tight">AI Roadmap Optimization Engine</h3>
                <p className="text-slate-400 text-[13px] leading-relaxed mb-10 font-medium italic">Simulate dynamic workload balancing based on real-time blocker frequency and staff velocity metrics.</p>
                <button className="w-full py-4 bg-white/5 hover:bg-white text-slate-400 hover:text-slate-900 border border-white/10 rounded-2xl text-[11px] font-bold uppercase tracking-[0.2em] transition-all active:scale-95">Launch Engine Simulation</button>
              </section>
            </div>
          </div>
        </main>
      </div>

      {showProjectModal && <ProjectModal onClose={() => setShowProjectModal(false)} onAdd={handleCreateProject} />}
      {showTaskModal && <TaskModal onClose={() => setShowTaskModal(false)} onAdd={handleCreateTask} />}
    </div>
  )
}
