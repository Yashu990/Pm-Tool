import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWorkspace } from '../contexts/WorkspaceContext'
import ProjectModal from '../components/ProjectModal'
import TaskModal from '../components/TaskModal'
import Topbar from '../components/Topbar'
import Sidebar from '../components/layout/Sidebar'
import { workspaceApi } from '../services/api'

function toDateSafe(value) {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { departments, employees, reports, refreshData, loading } = useWorkspace()
  const [showProjectModal, setShowProjectModal] = useState(false)
  const [showTaskModal, setShowTaskModal] = useState(false)

  const sidebarItems = [
    { label: 'Dashboard', href: '/admin' },
    { label: 'Departments', href: '/admin/departments' },
    { label: 'Project Overview', href: '/admin/project-overview' },
    { label: 'Tasks', href: '/admin/tasks' },
    { label: 'RACI Matrix', href: '/admin/raci' },
    { label: 'Employees', href: '/admin/employees' },
  ]

  const allProjects = useMemo(
    () => (departments || []).flatMap(dept =>
      (dept.projects || []).map(project => ({
        ...project,
        departmentId: dept.id,
        departmentName: dept.name
      }))
    ),
    [departments]
  )

  const allTasks = useMemo(
    () => allProjects.flatMap(project => (project.tasks || []).map(task => ({ ...task, projectName: project.name }))),
    [allProjects]
  )

  const totals = useMemo(() => {
    const totalDepartments = (departments || []).length
    const totalProjects = allProjects.length
    const totalTasks = allTasks.length
    const completedTasks = allTasks.filter(t => t.status === 'Completed').length
    const openTasks = totalTasks - completedTasks
    const blockedTasks = allTasks.filter(t => t.status === 'Blocked').length

    const now = new Date()
    const overdue = allTasks.filter(task => {
      if (task.status === 'Completed') return false
      const due = toDateSafe(task.dueDate)
      return due ? due < now : false
    }).length

    const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0

    return {
      totalDepartments,
      totalProjects,
      totalTasks,
      completedTasks,
      openTasks,
      blockedTasks,
      overdue,
      completionRate,
    }
  }, [departments, allProjects, allTasks])

  const highPriorityTasks = useMemo(
    () => allTasks.filter(t => t.priority === 'High' && t.status !== 'Completed').slice(0, 6),
    [allTasks]
  )

  const latestReports = useMemo(
    () => (reports && reports.length > 0 ? [...reports].reverse().slice(0, 6) : []),
    [reports]
  )

  const handleCreateProject = async (data) => {
    await workspaceApi.createProject(data)
    refreshData()
  }

  const handleCreateTask = async (data) => {
    await workspaceApi.createTask(data)
    refreshData()
  }

  if (loading) {
    return <div className="p-20 text-center font-medium text-slate-400 animate-pulse">Synchronizing Core...</div>
  }

  return (
    <div className="app-container">
      <Sidebar items={sidebarItems} />

      <div className="main-layout flex-1 overflow-y-auto">
        <Topbar
          title="Admin Dashboard"
          actions={(
            <>
              <button onClick={() => setShowProjectModal(true)} className="btn-pro btn-pro-ghost !px-4 !py-2.5 !rounded-xl whitespace-nowrap">
                New Project
              </button>
              <button onClick={() => setShowTaskModal(true)} className="btn-pro btn-pro-primary !px-4 !py-2.5 !rounded-xl whitespace-nowrap">
                New Assigned Task
              </button>
            </>
          )}
        />

        <main className="content-area animate-slide-up pb-20">
          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
            <article className="kpi-card">
              <p className="kpi-label">Departments</p>
              <div className="kpi-value">{totals.totalDepartments}</div>
              <p className="kpi-meta">{totals.totalProjects} active roadmaps</p>
            </article>
            <article className="kpi-card">
              <p className="kpi-label">Open Tasks</p>
              <div className="kpi-value">{totals.openTasks}</div>
              <p className="kpi-meta">{totals.totalTasks} total tracked</p>
            </article>
            <article className="kpi-card">
              <p className="kpi-label">Completion</p>
              <div className="kpi-value">{totals.completionRate}%</div>
              <p className="kpi-meta">{totals.completedTasks} tasks completed</p>
            </article>
            <article className="kpi-card kpi-danger">
              <p className="kpi-label">At Risk</p>
              <div className="kpi-value">{totals.blockedTasks + totals.overdue}</div>
              <p className="kpi-meta">{totals.blockedTasks} blocked, {totals.overdue} overdue</p>
            </article>
          </section>

          <section className="grid grid-cols-1 xl:grid-cols-2 gap-7">
            <div className="space-y-7">
              <article className="panel-card">
                <div className="panel-header">
                  <h2 className="panel-title">Latest Blocker Reports</h2>
                  <button onClick={() => navigate('/admin/tasks')} className="panel-link-btn" type="button">
                    Resolve Queue
                  </button>
                </div>

                <div className="panel-list">
                  {latestReports.length > 0 ? latestReports.map(report => {
                    const employee = (employees || []).find(e => e.id === report.employeeId)
                    const timestamp = new Date(report.timestamp).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })
                    return (
                      <div key={report.id} className="panel-row panel-row-warn">
                        <div>
                          <p className="panel-row-title">{report.taskName}</p>
                          <p className="panel-row-subtitle">{report.reason}</p>
                          <p className="panel-row-meta">{employee?.name || 'Unknown'} • {timestamp}</p>
                        </div>
                        <span className="status-pill pill-high">Needs action</span>
                      </div>
                    )
                  }) : (
                    <div className="empty-state">No blocker reports right now.</div>
                  )}
                </div>
              </article>

              <article className="panel-card">
                <div className="panel-header">
                  <h2 className="panel-title">High Priority Tasks</h2>
                </div>

                <div className="panel-list">
                  {highPriorityTasks.length > 0 ? highPriorityTasks.map(task => (
                    <div key={task.id} className="panel-row">
                      <div>
                        <p className="panel-row-title">{task.name}</p>
                        <p className="panel-row-meta">{task.projectName} • Due {task.dueDate}</p>
                      </div>
                      <span className="status-pill pill-progress">In progress</span>
                    </div>
                  )) : (
                    <div className="empty-state">No high-priority open tasks.</div>
                  )}
                </div>
              </article>
            </div>
          </section>
        </main>
      </div>

      {showProjectModal && <ProjectModal onClose={() => setShowProjectModal(false)} onAdd={handleCreateProject} />}
      {showTaskModal && <TaskModal onClose={() => setShowTaskModal(false)} onAdd={handleCreateTask} />}
    </div>
  )
}
