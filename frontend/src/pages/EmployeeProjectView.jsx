import React, { useState, useContext } from 'react'
import { useParams, Link } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/Topbar'
import RaciModal from '../components/RaciModal'
import DailyUpdateModal from '../components/DailyUpdateModal'
import IssueModal from '../components/IssueModal'
import { AuthContext } from '../contexts/AuthContext'
import { useWorkspace } from '../contexts/WorkspaceContext'
import { workspaceApi } from '../services/api'

export default function EmployeeProjectView() {
  const { projectId } = useParams()
  const { user } = useContext(AuthContext)
  const { employees, departments, loading, refreshData } = useWorkspace()

  const [openRaci, setOpenRaci] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const [showDaily, setShowDaily] = useState(false)
  const [showIssueModal, setShowIssueModal] = useState(false)
  const [taskToReport, setTaskToReport] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)

  // Find actual project and parent department from context
  const emp = employees?.find(e => e.id === user?.id)
  const allProjects = (departments || []).flatMap(d => d.projects || [])
  const project = allProjects.find(p => String(p.id) === String(projectId))
  const dept = departments?.find(d => (d.projects || []).some(p => String(p.id) === String(projectId)))

  if (loading) return <div className="p-20 text-center font-medium text-slate-400 animate-pulse">Accessing Project Node...</div>

  if (!project || !dept) return <div className="p-12 text-slate-400 text-center font-medium tracking-widest uppercase">Operational Stream Lost: 404</div>

  // CHECK ACCESS: If employee department ID doesn't match the project's parent department ID
  const isAuthorized = String(emp?.departmentId) === String(dept?.id)
  const departmentRoute = dept ? `/employee/departments/${dept.id}` : '/employee'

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
        <div className="card-pro max-w-md text-center border-rose-200 shadow-2xl animate-shake">
          <div className="w-24 h-24 bg-rose-50 rounded-3xl flex items-center justify-center text-[48px] mx-auto mb-10 shadow-lg border border-rose-100">🔒</div>
          <h1 className="text-[26px] font-bold text-slate-900 tracking-tighter mb-4">SECURITY LOCKDOWN</h1>
          <p className="text-slate-500 text-[14px] leading-relaxed mb-10 font-medium px-4">
            Project: <span className="text-slate-900 font-bold">{project.name}</span><br />
            Authorized Sector: <span className="text-slate-900 font-bold">{dept.name}</span><br /><br />
            Your credentials do not permit access to this operation. Attempt recorded.
          </p>
          <Link to="/employee" className="btn-pro btn-pro-primary !bg-[#f97316] hover:!bg-orange-700 w-full py-4 font-bold uppercase tracking-[0.3em] text-[10px] shadow-xl shadow-orange-100/50">
            Evacuate to Sector List
          </Link>
        </div>
      </div>
    )
  }

  // Filter tasks for this employee specifically
  const myTasks = (project.tasks || []).filter(t => t.assignedEmployeeId === emp?.id)

  function openR(t) { setSelectedTask(t); setOpenRaci(true) }

  async function markComplete(id) {
    setIsProcessing(true)
    try {
      await workspaceApi.resolveTask(id)
      await refreshData()
    } finally {
      setIsProcessing(false)
    }
  }

  function openReportIssue(t) {
    setTaskToReport(t)
    setShowIssueModal(true)
  }

  async function handleIssueSubmit(reason) {
    setIsProcessing(true)
    try {
      await workspaceApi.reportTaskIssue(taskToReport.id, reason, user.id)
      await refreshData()
      setShowIssueModal(false)
    } finally {
      setIsProcessing(false)
    }
  }

  function handleDailySubmit(payload) {
    console.log('Daily update:', payload)
    setShowDaily(false)
  }

  const todayTasks = myTasks.filter(t => t.dueDate === new Date().toISOString().slice(0, 10))
  const completedTasks = myTasks.filter(t => t.status === 'Completed').length
  const totalTasks = myTasks.length
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  return (
    <div className="app-container">
      <Sidebar items={items} />
      <div className="main-layout flex-1">
        <Topbar title={project.name} />

        <main className="content-area animate-slide-up">
          <div className="flex items-start justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Link to="/employee" className="text-[12px] font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest">Sectors</Link>
                <span className="text-slate-300 text-[10px]">/</span>
                <Link to={`/employee/departments/${dept?.id}`} className="text-[12px] font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest">{dept?.name}</Link>
                <span className="text-slate-300 text-[10px]">/</span>
                <span className="text-[12px] font-bold text-slate-900 uppercase tracking-widest">{project.name}</span>
              </div>
              <h1 className="text-[28px] font-bold text-slate-900 tracking-tight">{project.name} Roadmap</h1>
              <p className="text-[14px] text-slate-500 mt-1 font-medium italic underline underline-offset-4 decoration-slate-200">"{project.description}"</p>
            </div>
            <button
              onClick={() => setShowDaily(true)}
              className="btn-pro btn-pro-primary !bg-[#f97316] hover:!bg-orange-700 !py-3 !px-8 hover:tracking-widest transition-all uppercase text-[11px] shadow-xl shadow-orange-100/50"
            >
              Post Project Update
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
            <div className="card-pro bg-white border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Personal Allocation</p>
              <h3 className="text-[32px] font-bold text-slate-900">{totalTasks} <span className="text-[14px] text-slate-400 font-medium tracking-normal">Tasks</span></h3>
            </div>
            <div className="card-pro bg-white border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Due within 24h</p>
              <h3 className="text-[32px] font-bold text-rose-600">{todayTasks.length} <span className="text-[14px] text-rose-300 font-medium tracking-normal uppercase">Critical</span></h3>
            </div>
            <div className="card-pro bg-white border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Sector Density</p>
              <div className="flex items-center gap-6">
                <h3 className="text-[32px] font-bold text-slate-900">{progressPercent}%</h3>
                <div className="flex-1 h-2 bg-slate-50 border border-slate-100 rounded-full overflow-hidden shadow-inner">
                  <div className="h-full bg-orange-600 transition-all duration-1000" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="card-pro !p-0 overflow-hidden bg-white shadow-xl border-slate-100">
            <div className="px-8 py-5 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-[13px] font-bold text-slate-900 uppercase tracking-[0.2em]">Personalized Roadmap View</h2>
              <span className="text-[10px] font-bold text-orange-600 bg-white px-3 py-1 border border-orange-100 rounded-full">REAL-TIME SYNC</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[14px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-white">
                    <th className="py-5 px-8 font-bold text-slate-400 uppercase tracking-widest text-[11px]">Task Unit</th>
                    <th className="py-5 px-8 font-bold text-slate-400 uppercase tracking-widest text-[11px] text-center">Status</th>
                    <th className="py-5 px-8 font-bold text-slate-400 uppercase tracking-widest text-[11px]">Maturity</th>
                    <th className="py-5 px-8 text-right font-bold text-slate-400 uppercase tracking-widest text-[11px]">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {myTasks.map(t => (
                    <tr key={t.id} className="group hover:bg-slate-50/40 transition-all duration-300">
                      <td className="py-6 px-8 relative">
                        {t.status === 'Open' && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-12 bg-orange-500 rounded-r-full" />}
                        <div className="flex items-center gap-4">
                          <div className={`w-3 h-3 rounded-full border-2 ${t.status === 'Completed' ? 'bg-emerald-500 border-emerald-500' : t.status === 'Blocked' ? 'bg-rose-500 border-rose-500 animate-pulse' : 'border-slate-200'}`} />
                          <div>
                            <p className="font-bold text-slate-900 group-hover:text-orange-600 transition-colors uppercase tracking-tight">{t.name}</p>
                            {t.issue && (
                              <div className="mt-2 p-3 bg-rose-50/50 border border-rose-100 rounded-lg max-w-sm">
                                <p className="text-[11px] text-rose-600 font-bold italic leading-snug">Impediment: {t.issue}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-6 px-8 text-center uppercase">
                        <span className={`status-pill ${t.status === 'Completed' ? 'pill-done' : t.status === 'Blocked' ? 'pill-high' : 'pill-progress'}`}>
                          {t.status || 'Active'}
                        </span>
                      </td>
                      <td className="py-6 px-8">
                        <span className={`font-bold tabular-nums text-[13px] ${t.dueDate === new Date().toISOString().slice(0, 10) ? 'text-rose-600 underline decoration-rose-200' : 'text-slate-500'}`}>
                          {t.dueDate}
                        </span>
                      </td>
                      <td className="py-6 px-8 text-right">
                        <div className="flex justify-end items-center gap-6">
                          {t.status !== 'Completed' && t.status !== 'Blocked' ? (
                            <>
                              <button
                                onClick={() => openReportIssue(t)}
                                disabled={isProcessing}
                                className="w-11 h-11 rounded-full bg-white border border-rose-100 flex items-center justify-center text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-md group/btn"
                                title="Report Blocker"
                              >
                                <span className="text-[20px] font-bold">✕</span>
                              </button>
                              <button
                                onClick={() => markComplete(t.id)}
                                disabled={isProcessing}
                                className="w-11 h-11 rounded-full bg-white border border-emerald-100 flex items-center justify-center text-emerald-500 hover:bg-emerald-500 hover:text-white transition-all shadow-md group/btn"
                                title="Approve Task"
                              >
                                <span className="text-[22px] font-bold">✓</span>
                              </button>
                            </>
                          ) : t.status === 'Completed' ? (
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100 font-bold text-[10px] uppercase tracking-widest">
                              Validated ✓
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-rose-50 text-rose-600 rounded-lg border border-rose-100 font-bold text-[10px] uppercase tracking-widest">
                              Locked !
                            </div>
                          )}

                          <div className="w-[1px] h-4 bg-slate-100" />

                          <button
                            onClick={() => openR(t)}
                            className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em] hover:text-slate-900 transition-colors"
                          >
                            RACI
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      <RaciModal
        open={openRaci}
        onClose={() => setOpenRaci(false)}
        raci={selectedTask?.raci}
        taskName={selectedTask?.name}
      />

      {showDaily && (
        <DailyUpdateModal
          open={showDaily}
          onClose={() => setShowDaily(false)}
          onSubmit={handleDailySubmit}
        />
      )}

      <IssueModal
        open={showIssueModal}
        onClose={() => setShowIssueModal(false)}
        onSubmit={handleIssueSubmit}
        taskName={taskToReport?.name}
      />
    </div>
  )
}
