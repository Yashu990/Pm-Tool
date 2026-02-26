import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/Topbar'
import { useWorkspace } from '../contexts/WorkspaceContext'
import { workspaceApi } from '../services/api'

function toDateSafe(value) {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

function formatDate(value) {
  if (!value) return '-'
  const d = toDateSafe(value)
  return d ? d.toISOString().slice(0, 10) : '-'
}

function formatDateTime(value) {
  if (!value) return '-'
  const d = toDateSafe(value)
  return d
    ? d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '-'
}

const STATUS_OPTIONS = ['Planned', 'In Progress', 'On Hold', 'Completed']
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High']
const RISK_OPTIONS = ['Low', 'Medium', 'High']

export default function ProjectOverview() {
  const { departments, employees, refreshData, loading } = useWorkspace()
  const [query, setQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [riskFilter, setRiskFilter] = useState('All')
  const [sortBy, setSortBy] = useState('deadline')
  const [busyProjectId, setBusyProjectId] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const sidebarItems = [
    { label: 'Dashboard', href: '/admin' },
    { label: 'Departments', href: '/admin/departments' },
    { label: 'Project Overview', href: '/admin/project-overview' },
    { label: 'Tasks', href: '/admin/tasks' },
    { label: 'RACI Matrix', href: '/admin/raci' },
    { label: 'Employees', href: '/admin/employees' },
  ]

  const projects = useMemo(
    () => (departments || []).flatMap(dept =>
      (dept.projects || []).map(project => {
        const tasks = project.tasks || []
        const completed = tasks.filter(task => task.status === 'Completed').length
        const open = tasks.filter(task => task.status !== 'Completed').length
        const blocked = tasks.filter(task => task.status === 'Blocked').length
        const now = new Date()
        const overdue = tasks.filter(task => {
          if (task.status === 'Completed') return false
          const due = toDateSafe(task.dueDate)
          return due ? due < now : false
        }).length
        const progress = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0
        const owner = employees.find(emp => String(emp.id) === String(project.ownerEmployeeId))
        const riskWeight = project.riskLevel === 'High' ? 3 : project.riskLevel === 'Medium' ? 2 : 1
        const atRisk = blocked + overdue

        return {
          ...project,
          departmentId: dept.id,
          departmentName: dept.name,
          ownerName: owner?.name || 'Unassigned',
          totalTasks: tasks.length,
          openTasks: open,
          blockedTasks: blocked,
          overdueTasks: overdue,
          progress,
          atRisk,
          riskWeight,
          lastUpdated: project.updatedAt || project.createdAt || project.startDate || null
        }
      })
    ),
    [departments, employees]
  )

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase()
    const result = projects.filter(project => {
      const matchesQuery = !q
        || String(project.name || '').toLowerCase().includes(q)
        || String(project.projectCode || '').toLowerCase().includes(q)
        || String(project.description || '').toLowerCase().includes(q)
      const matchesDepartment = departmentFilter === 'All' || project.departmentName === departmentFilter
      const matchesStatus = statusFilter === 'All' || (project.status || 'Planned') === statusFilter
      const matchesPriority = priorityFilter === 'All' || (project.priority || 'Low') === priorityFilter
      const matchesRisk = riskFilter === 'All' || (project.riskLevel || 'Low') === riskFilter
      return matchesQuery && matchesDepartment && matchesStatus && matchesPriority && matchesRisk
    })

    const sorted = [...result]
    sorted.sort((a, b) => {
      if (sortBy === 'deadline') {
        const aDate = toDateSafe(a.deadline)?.getTime() || Number.MAX_SAFE_INTEGER
        const bDate = toDateSafe(b.deadline)?.getTime() || Number.MAX_SAFE_INTEGER
        return aDate - bDate
      }
      if (sortBy === 'progress') return b.progress - a.progress
      if (sortBy === 'risk') return b.atRisk - a.atRisk || b.riskWeight - a.riskWeight
      if (sortBy === 'updated') {
        const aDate = toDateSafe(a.lastUpdated)?.getTime() || 0
        const bDate = toDateSafe(b.lastUpdated)?.getTime() || 0
        return bDate - aDate
      }
      return String(a.name || '').localeCompare(String(b.name || ''))
    })
    return sorted
  }, [projects, query, departmentFilter, statusFilter, priorityFilter, riskFilter, sortBy])

  async function patchProject(projectId, payload, successText) {
    setNotice('')
    setError('')
    setBusyProjectId(projectId)
    try {
      await workspaceApi.updateProject(projectId, payload)
      await refreshData()
      setNotice(successText)
    } catch (err) {
      setError(err?.message || 'Update failed')
    } finally {
      setBusyProjectId(null)
    }
  }

  if (loading) return <div className="p-20 text-center font-medium text-slate-400 animate-pulse">Loading project overview...</div>

  return (
    <div className="app-container">
      <Sidebar items={sidebarItems} />
      <div className="main-layout bg-white">
        <Topbar title="Project Overview" />

        <main className="content-area animate-slide-up">
          <div className="mb-7">
            <h1 className="text-[24px] font-bold text-slate-900 tracking-tight">Admin Project Control</h1>
            <p className="text-[13px] text-slate-500 mt-1">Search, filter, and update owner/status/priority/risk from one place.</p>
          </div>

          <div className="card-pro mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3">
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                className="input-pro !py-3 !text-[13px]"
                placeholder="Search project name/code..."
              />
              <select value={departmentFilter} onChange={e => setDepartmentFilter(e.target.value)} className="input-pro !py-3 !text-[13px]">
                <option value="All">All Departments</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.name}>{dept.name}</option>
                ))}
              </select>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input-pro !py-3 !text-[13px]">
                <option value="All">All Statuses</option>
                {STATUS_OPTIONS.map(status => <option key={status} value={status}>{status}</option>)}
              </select>
              <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className="input-pro !py-3 !text-[13px]">
                <option value="All">All Priorities</option>
                {PRIORITY_OPTIONS.map(priority => <option key={priority} value={priority}>{priority}</option>)}
              </select>
              <select value={riskFilter} onChange={e => setRiskFilter(e.target.value)} className="input-pro !py-3 !text-[13px]">
                <option value="All">All Risk Levels</option>
                {RISK_OPTIONS.map(risk => <option key={risk} value={risk}>{risk}</option>)}
              </select>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="input-pro !py-3 !text-[13px]">
                <option value="deadline">Sort: Deadline</option>
                <option value="risk">Sort: At Risk</option>
                <option value="progress">Sort: Progress</option>
                <option value="updated">Sort: Last Updated</option>
                <option value="name">Sort: Name</option>
              </select>
            </div>
          </div>

          {notice && <div className="mb-4 p-3 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 text-[12px] font-semibold">{notice}</div>}
          {error && <div className="mb-4 p-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-[12px] font-semibold">{error}</div>}

          <div className="card-pro !p-0 overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50">
                    <th className="py-4 px-5 font-bold text-slate-400 uppercase tracking-widest">Project</th>
                    <th className="py-4 px-5 font-bold text-slate-400 uppercase tracking-widest">Owner</th>
                    <th className="py-4 px-5 font-bold text-slate-400 uppercase tracking-widest">Department</th>
                    <th className="py-4 px-5 font-bold text-slate-400 uppercase tracking-widest">Progress</th>
                    <th className="py-4 px-5 font-bold text-slate-400 uppercase tracking-widest">At Risk</th>
                    <th className="py-4 px-5 font-bold text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="py-4 px-5 font-bold text-slate-400 uppercase tracking-widest">Priority</th>
                    <th className="py-4 px-5 font-bold text-slate-400 uppercase tracking-widest">Risk</th>
                    <th className="py-4 px-5 font-bold text-slate-400 uppercase tracking-widest">Start</th>
                    <th className="py-4 px-5 font-bold text-slate-400 uppercase tracking-widest">Deadline</th>
                    <th className="py-4 px-5 font-bold text-slate-400 uppercase tracking-widest">Updated</th>
                    <th className="py-4 px-5 text-right font-bold text-slate-400 uppercase tracking-widest">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProjects.map(project => {
                    const isBusy = busyProjectId === project.id
                    return (
                      <tr key={project.id} className="hover:bg-slate-50/50 transition-colors align-top">
                        <td className="py-4 px-5 min-w-[230px]">
                          <Link to={`/admin/projects/${project.id}`} className="font-bold text-slate-900 text-[13px] hover:text-orange-600 transition-colors">
                            {project.name}
                          </Link>
                          <p className="text-[11px] text-slate-400 mt-0.5 font-medium line-clamp-2">{project.description || 'No description'}</p>
                        </td>

                        <td className="py-4 px-5 min-w-[180px]">
                          <select
                            className="input-pro !py-2 !px-3 !text-[12px]"
                            value={project.ownerEmployeeId || ''}
                            disabled={isBusy}
                            onChange={(e) => patchProject(project.id, { ownerEmployeeId: e.target.value ? Number(e.target.value) : null }, 'Owner updated')}
                          >
                            <option value="">Unassigned</option>
                            {employees
                              .filter(emp => String(emp.departmentId) === String(project.departmentId))
                              .map(emp => (
                                <option key={emp.id} value={emp.id}>{emp.name}</option>
                              ))}
                          </select>
                          <p className="text-[10px] text-slate-400 mt-1">{project.ownerName}</p>
                        </td>

                        <td className="py-4 px-5">
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded-full">
                            {project.departmentName}
                          </span>
                        </td>

                        <td className="py-4 px-5 min-w-[120px]">
                          <div className="text-[12px] font-bold text-slate-800">{project.progress}%</div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                            <div className="h-full bg-emerald-500" style={{ width: `${project.progress}%` }} />
                          </div>
                          <p className="text-[10px] text-slate-400 mt-1">{project.totalTasks} tasks</p>
                        </td>

                        <td className="py-4 px-5 min-w-[120px]">
                          <div className={`text-[12px] font-bold ${project.atRisk > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{project.atRisk}</div>
                          <p className="text-[10px] text-slate-400">Blocked: {project.blockedTasks}</p>
                          <p className="text-[10px] text-slate-400">Overdue: {project.overdueTasks}</p>
                        </td>

                        <td className="py-4 px-5 min-w-[130px]">
                          <select
                            className="input-pro !py-2 !px-3 !text-[12px]"
                            value={project.status || 'Planned'}
                            disabled={isBusy}
                            onChange={(e) => patchProject(project.id, { status: e.target.value }, 'Status updated')}
                          >
                            {STATUS_OPTIONS.map(status => <option key={status} value={status}>{status}</option>)}
                          </select>
                        </td>

                        <td className="py-4 px-5 min-w-[120px]">
                          <select
                            className="input-pro !py-2 !px-3 !text-[12px]"
                            value={project.priority || 'Low'}
                            disabled={isBusy}
                            onChange={(e) => patchProject(project.id, { priority: e.target.value }, 'Priority updated')}
                          >
                            {PRIORITY_OPTIONS.map(priority => <option key={priority} value={priority}>{priority}</option>)}
                          </select>
                        </td>

                        <td className="py-4 px-5 min-w-[110px]">
                          <select
                            className="input-pro !py-2 !px-3 !text-[12px]"
                            value={project.riskLevel || 'Low'}
                            disabled={isBusy}
                            onChange={(e) => patchProject(project.id, { riskLevel: e.target.value }, 'Risk updated')}
                          >
                            {RISK_OPTIONS.map(risk => <option key={risk} value={risk}>{risk}</option>)}
                          </select>
                        </td>

                        <td className="py-4 px-5 text-slate-600 font-medium tabular-nums">{formatDate(project.startDate)}</td>

                        <td className="py-4 px-5 min-w-[140px]">
                          <input
                            type="date"
                            className="input-pro !py-2 !px-3 !text-[12px]"
                            value={formatDate(project.deadline) === '-' ? '' : formatDate(project.deadline)}
                            disabled={isBusy}
                            onChange={(e) => patchProject(project.id, { deadline: e.target.value || null }, 'Deadline updated')}
                          />
                        </td>

                        <td className="py-4 px-5 text-slate-600 font-medium whitespace-nowrap">{formatDateTime(project.lastUpdated)}</td>

                        <td className="py-4 px-5 text-right whitespace-nowrap min-w-[150px]">
                          <div className="flex items-center justify-end gap-2">
                            <Link to={`/admin/projects/${project.id}`} className="text-[11px] font-bold text-orange-600 hover:text-orange-800 uppercase tracking-widest">
                              View
                            </Link>
                            <button
                              type="button"
                              className="text-[11px] font-bold text-slate-500 hover:text-slate-800 uppercase tracking-widest"
                              disabled={isBusy}
                              onClick={() => patchProject(project.id, { status: project.status === 'Completed' ? 'In Progress' : 'Completed' }, project.status === 'Completed' ? 'Reopened' : 'Marked completed')}
                            >
                              {project.status === 'Completed' ? 'Reopen' : 'Close'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {filteredProjects.length === 0 && (
              <div className="py-20 text-center text-slate-400 font-medium italic">
                No projects match current filters.
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
