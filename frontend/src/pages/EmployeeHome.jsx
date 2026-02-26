import React, { useContext, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Topbar from '../components/Topbar'
import Sidebar from '../components/layout/Sidebar'
import IssueModal from '../components/IssueModal'
import { AuthContext } from '../contexts/AuthContext'
import { useWorkspace } from '../contexts/WorkspaceContext'
import { workspaceApi } from '../services/api'

export default function EmployeeHome() {
  const { user } = useContext(AuthContext)
  const { employees, departments, loading, refreshData } = useWorkspace()
  const navigate = useNavigate()

  const [showIssueModal, setShowIssueModal] = useState(false)
  const [taskToReport, setTaskToReport] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const emp = employees.find(e => e.id === user?.id)
  const deptId = emp?.departmentId
  const dept = departments.find(d => String(d.id) === String(deptId))
  const deptProjects = dept?.projects || []
  const departmentRoute = dept ? `/employee/departments/${dept.id}` : '/employee'

  // Today's Date String
  const today = new Date().toISOString().slice(0, 10)

  // Group activities
  const projectTasks = deptProjects.map(p => {
    const tasks = (p.tasks || []).filter(t => t.assignedEmployeeId === emp?.id)
    return {
      projectId: p.id,
      projectName: p.name,
      tasks: tasks
    }
  }).filter(p => p.tasks.length > 0)

  const allEmpTasks = projectTasks.flatMap(p => p.tasks)
  const todayTasks = allEmpTasks.filter(t => t.dueDate === today)

  const items = [
    { label: 'Overview', href: '/employee' },
    { label: 'Projects', href: departmentRoute },
    { label: "Today", href: '/employee/today' },
    { label: 'Board', href: '/employee/home' },
    { label: 'Guide', href: '/employee/raci-guide' },
  ]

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

  if (loading) return <div className="p-20 text-center font-medium text-slate-400 animate-pulse">Initializing Terminal...</div>
  if (!emp || !dept) return <div className="p-12 text-center text-slate-400 font-medium">Authentication Error. Identity stream not found.</div>

  return (
    <div className="app-container">
      <Sidebar items={items} />
      <div className="main-layout flex-1">
        <Topbar title="Personnel Workspace" />

        <main className="content-area animate-slide-up">
          {/* Enhanced Professional Header */}
          <div className="mb-14 relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-slate-100 to-white rounded-[32px] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative bg-white p-10 rounded-[32px] border border-slate-100 shadow-xl shadow-slate-200/20 flex justify-between items-center overflow-hidden">
              <div className="absolute right-0 top-0 w-64 h-64 bg-slate-50 rounded-full -mr-20 -mt-20 blur-3xl opacity-50" />
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.3em]">Authorized Node: {emp.name}</span>
                </div>
                <h1 className="text-[36px] font-bold text-slate-900 tracking-tighter mb-2">Today's Deployment Queue</h1>
                <p className="text-[15px] text-slate-500 font-medium italic">Synchronized with the <span className="text-slate-900 font-bold">{dept.name}</span> operational stream.</p>
              </div>
              <div className="relative z-10 text-right">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-2">Queue Velocity</p>
                <p className="text-[42px] font-bold text-slate-900 tracking-tighter leading-none">{todayTasks.length}</p>
                <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mt-2 bg-emerald-50 px-3 py-1 rounded-full">Active Units</p>
              </div>
            </div>
          </div>

          <div className="space-y-16">
            {projectTasks.length > 0 ? projectTasks.map(proj => (
              <section key={proj.projectId} className="animate-fade-in relative">
                {/* Clean Semi-Sticky Project Header */}
                <div className="flex items-center gap-6 mb-8 sticky top-0 bg-[#fcfcfd]/90 backdrop-blur-md py-4 z-20 border-b border-slate-100/50">
                  <div className="h-6 w-[2px] bg-slate-900 rounded-full" />
                  <h2 className="text-[18px] font-bold text-slate-900 uppercase tracking-[0.1em]">{proj.projectName}</h2>
                  <div className="h-[1px] flex-1 bg-slate-100" />
                  <Link to={`/employee/projects/${proj.projectId}`} className="text-[10px] font-bold text-slate-400 hover:text-slate-900 transition-all uppercase tracking-[0.2em] bg-white px-4 py-1.5 border border-slate-100 rounded-xl hover:shadow-lg hover:shadow-slate-200/50">Full Roadmap →</Link>
                </div>

                {/* Refined Task Card Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {proj.tasks.map(t => (
                    <div
                      key={t.id}
                      className={`relative flex flex-col min-h-[300px] overflow-hidden card-pro border-2 transition-all duration-500 ${t.status === 'Completed' ? 'border-emerald-100 bg-emerald-50/10 grayscale-[0.5]' : t.status === 'Blocked' ? 'border-rose-100 bg-rose-50/10' : 'border-white hover:border-slate-900'}`}
                    >
                      {/* Priority and Deadline */}
                      <div className="flex justify-between items-start mb-8">
                        <span className={`status-pill ${t.priority === 'High' ? 'pill-high' : 'pill-todo'} !text-[9px] px-2.5`}>
                          {t.priority}
                        </span>
                        <div className="text-right">
                          <span className="block text-[9px] font-bold text-slate-300 uppercase tracking-widest mb-1">Target EOD</span>
                          <span className={`text-[12px] font-bold tabular-nums tracking-tighter ${t.dueDate === today ? 'text-orange-600' : 'text-slate-900'}`}>
                            {t.dueDate === today ? 'CRITICAL' : t.dueDate}
                          </span>
                        </div>
                      </div>

                      {/* Task Content */}
                      <div className="flex-1 mb-8">
                        <h3 className="text-[20px] font-bold text-slate-900 leading-[1.2] tracking-tight mb-4 group-hover:text-orange-600 transition-colors">
                          {t.name}
                        </h3>

                        {t.issue && (
                          <div className="p-4 bg-rose-50/50 border border-rose-100 rounded-2xl animate-fade-in">
                            <p className="text-[9px] text-rose-400 font-bold uppercase tracking-[0.2em] mb-2">Impediment Logged:</p>
                            <p className="text-[13px] text-rose-700 font-bold italic leading-relaxed">"{t.issue}"</p>
                          </div>
                        )}
                      </div>

                      {/* Professional Resolution (Green/Red Protocol) */}
                      <div className="pt-8 border-t border-slate-50 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-2.5 h-2.5 rounded-full ${t.status === 'Completed' ? 'bg-emerald-500' : t.status === 'Blocked' ? 'bg-rose-500 animate-pulse' : 'bg-slate-100 shadow-inner'}`} />
                          <span className={`text-[10px] font-bold uppercase tracking-[0.2em] ${t.status === 'Completed' ? 'text-emerald-500' : t.status === 'Blocked' ? 'text-rose-500' : 'text-slate-300'}`}>
                            {t.status}
                          </span>
                        </div>

                        <div className="flex items-center gap-4">
                          {t.status === 'Open' || t.status === 'In Progress' ? (
                            <>
                              <button
                                onClick={() => openReportIssue(t)}
                                disabled={isProcessing}
                                className="w-12 h-12 rounded-2xl bg-white border border-rose-100 flex items-center justify-center text-rose-600 hover:bg-rose-600 hover:text-white hover:shadow-xl hover:shadow-rose-600/20 transition-all duration-300 group/btn active:scale-95"
                                title="Flag Blocker"
                              >
                                <span className="text-[20px] font-bold">✕</span>
                              </button>
                              <button
                                onClick={() => markComplete(t.id)}
                                disabled={isProcessing}
                                className="w-12 h-12 rounded-2xl bg-white border border-emerald-100 flex items-center justify-center text-emerald-600 hover:bg-emerald-600 hover:text-white hover:shadow-xl hover:shadow-emerald-600/20 transition-all duration-300 group/btn active:scale-95"
                                title="Mark Finalized"
                              >
                                <span className="text-[22px] font-bold">✓</span>
                              </button>
                            </>
                          ) : t.status === 'Completed' ? (
                            <div className="px-5 py-2.5 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100 font-bold text-[10px] uppercase tracking-[0.2em] flex items-center gap-2">
                              Validated ✓
                            </div>
                          ) : (
                            <div className="px-5 py-2.5 bg-rose-50 text-rose-600 rounded-xl border border-rose-100 font-bold text-[10px] uppercase tracking-[0.2em] flex items-center gap-2">
                              Locked !
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )) : (
              <div className="card-pro text-center py-40 bg-slate-50 border-dashed border-2 border-slate-200 rounded-[40px] shadow-inner">
                <div className="text-6xl mb-10 grayscale opacity-40">🏢</div>
                <h3 className="text-[26px] font-bold text-slate-900 mb-4 tracking-tighter">Roadmap Sync Pending</h3>
                <p className="text-slate-400 text-[15px] font-medium leading-relaxed max-w-sm mx-auto italic">No active deployment units have been allocated to your profile in this sector. Awaiting administrative synchronization.</p>
                <button onClick={() => navigate('/employee')} className="mt-12 btn-pro btn-pro-primary !py-4 !px-10 !rounded-2xl">Return to Sector Nexus</button>
              </div>
            )}
          </div>
        </main>
      </div>

      <IssueModal
        open={showIssueModal}
        onClose={() => setShowIssueModal(false)}
        onSubmit={handleIssueSubmit}
        taskName={taskToReport?.name}
      />
    </div>
  )
}
