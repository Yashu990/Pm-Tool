import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/Topbar'
import RaciModal from '../components/RaciModal'
import TaskModal from '../components/TaskModal'
import { useWorkspace } from '../contexts/WorkspaceContext'
import { workspaceApi } from '../services/api'

export default function ProjectView() {
  const { projectId } = useParams()
  const { departments, employees, loading, refreshData } = useWorkspace()

  const [openRaci, setOpenRaci] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const [showTaskModal, setShowTaskModal] = useState(false)

  const allProjects = (departments || []).flatMap(d => d.projects || [])
  const project = allProjects.find(p => String(p.id) === String(projectId))
  const dept = departments?.find(d => (d.projects || []).some(p => String(p.id) === String(projectId)))

  const sidebarItems = [
    { label: 'Dashboard', href: '/admin' },
    { label: 'Departments', href: '/admin/departments' },
    { label: 'Project Overview', href: '/admin/project-overview' },
    { label: 'Tasks', href: '/admin/tasks' },
    { label: 'RACI Matrix', href: '/admin/raci' },
    { label: 'Employees', href: '/admin/employees' },
  ]

  const handleCreateTask = async (data) => {
    await workspaceApi.createTask({ ...data, projectId })
    refreshData()
  }

  if (loading) return <div className="p-20 text-center font-medium text-slate-400 animate-pulse">Syncing Project Scope...</div>
  if (!project) return <div className="p-12 text-slate-400 text-center font-medium">Project trace lost: 404. {projectId} not active.</div>

  function openR(t) {
    setSelectedTask(t)
    setOpenRaci(true)
  }

  return (
    <div className="app-container">
      <Sidebar items={sidebarItems} />
      <div className="main-layout bg-white">
        <Topbar title={project.name} />

        <main className="content-area animate-slide-up">
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <Link to="/admin/departments" className="text-[12px] font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest">Sectors</Link>
              <span className="text-slate-300 text-[10px]">/</span>
              <Link to={`/admin/departments/${dept?.id}`} className="text-[12px] font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest">{dept?.name}</Link>
              <span className="text-slate-300 text-[10px]">/</span>
              <span className="text-[12px] font-bold text-slate-900 uppercase tracking-widest">{project.name}</span>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-[28px] font-bold text-slate-900 tracking-tight">{project.name}</h1>
                <p className="text-[13px] text-slate-500 mt-1 font-medium">{project.description}</p>
              </div>
              <button
                onClick={() => setShowTaskModal(true)}
                className="btn-pro btn-pro-primary !bg-[#f97316] hover:!bg-orange-700 shadow-xl shadow-orange-100/50 border-none py-2.5 px-6"
              >
                Assemble Task
              </button>
            </div>
          </div>

          <div className="card-pro !p-0 overflow-hidden bg-white">
            <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Global Project Backlog</span>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{project.tasks?.length || 0} Task Units</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-white">
                    <th className="py-4 px-6 font-bold text-slate-400 uppercase tracking-widest">Technician / Task</th>
                    <th className="py-4 px-6 font-bold text-slate-400 uppercase tracking-widest">Priority</th>
                    <th className="py-4 px-6 font-bold text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="py-4 px-6 font-bold text-slate-400 uppercase tracking-widest">Deadline</th>
                    <th className="py-4 px-6 text-right font-bold text-slate-400 uppercase tracking-widest">Governance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(project.tasks || []).map(t => {
                    const emp = employees.find(e => e.id === t.assignedEmployeeId)
                    return (
                      <tr key={t.id} className="group hover:bg-slate-50/50 transition-all duration-200">
                        <td className="py-5 px-6">
                          <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 shadow-sm">
                              {emp?.name.charAt(0) || '?'}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 text-[14px]">{t.name}</p>
                              <p className="text-[11px] text-slate-400 mt-1 font-medium">{emp?.name || 'Unassigned'} — {emp?.role || 'Personnel'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-5 px-6">
                          <span className={`status-pill ${t.priority === 'High' ? 'priority-high' : t.priority === 'Medium' ? 'priority-mid' : 'priority-low'}`}>
                            {t.priority}
                          </span>
                        </td>
                        <td className="py-5 px-6">
                          <span className={`status-pill ${t.status === 'Completed' ? 'pill-done' : t.status === 'In Progress' ? 'pill-progress' : 'pill-todo'}`}>
                            {t.status}
                          </span>
                        </td>
                        <td className="py-5 px-6 text-slate-600 font-bold tabular-nums">{t.dueDate}</td>
                        <td className="py-5 px-6 text-right">
                          <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all">
                            <button
                              onClick={() => openR(t)}
                              className="text-[11px] font-bold text-orange-600 uppercase tracking-widest hover:text-orange-800"
                            >
                              Details
                            </button>
                            <span className="text-slate-200">|</span>
                            <button className="text-[11px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest">Edit</button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {(!project.tasks || project.tasks.length === 0) && (
                <div className="py-24 text-center border-t border-slate-50 bg-slate-50/20">
                  <div className="text-slate-300 mb-2">▤</div>
                  <p className="text-slate-400 text-[13px] font-medium italic">Void phase detected. No tasks assigned to this project stream.</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <RaciModal open={openRaci} onClose={() => setOpenRaci(false)} raci={selectedTask?.raci} taskName={selectedTask?.name} />
      {showTaskModal && <TaskModal onClose={() => setShowTaskModal(false)} onAdd={handleCreateTask} />}
    </div>
  )
}
