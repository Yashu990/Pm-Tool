import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/Topbar'
import ProjectModal from '../components/ProjectModal'
import { useWorkspace } from '../contexts/WorkspaceContext'
import { workspaceApi } from '../services/api'

export default function DepartmentView() {
  const { deptId } = useParams()
  const { departments, refreshData, loading } = useWorkspace()
  const [showModal, setShowModal] = useState(false)

  const dept = departments?.find(d => String(d.id) === String(deptId))

  const sidebarItems = [
    { label: 'Dashboard', href: '/admin' },
    { label: 'Departments', href: '/admin/departments' },
    { label: 'Project Overview', href: '/admin/project-overview' },
    { label: 'Tasks', href: '/admin/tasks' },
    { label: 'RACI Matrix', href: '/admin/raci' },
    { label: 'Employees', href: '/admin/employees' },
  ]

  const handleCreateProject = async (data) => {
    await workspaceApi.createProject(data)
    refreshData()
  }

  if (loading) return <div className="p-20 text-center font-medium text-slate-400 animate-pulse">Initializing Sector Roadmap...</div>
  if (!dept) return <div className="p-12 text-slate-400 text-center font-medium">Sector mismatch: 404. {deptId} not recognized.</div>

  return (
    <div className="app-container">
      <Sidebar items={sidebarItems} />
      <div className="main-layout bg-white">
        <Topbar title={`${dept.name} Division`} />

        <main className="content-area animate-slide-up">
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <Link to="/admin/departments" className="text-[12px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest transition-colors">Sectors</Link>
              <span className="text-slate-300 text-[10px]">/</span>
              <span className="text-[12px] font-bold text-slate-900 uppercase tracking-widest">{dept.name}</span>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-[28px] font-bold text-slate-900 tracking-tight">{dept.name} Operations</h1>
                <p className="text-[13px] text-slate-500 mt-1 font-medium">Managing {dept.projects?.length || 0} active roadmap units in this sector.</p>
              </div>
              <button
                onClick={() => setShowModal(true)}
                className="btn-pro btn-pro-primary !bg-[#f97316] hover:!bg-orange-700 shadow-xl shadow-orange-100/50 border-none py-2.5 px-6"
              >
                Sync New Project
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {(dept.projects || []).map(project => {
              const completedCount = (project.tasks || []).filter(t => t.status === 'Completed').length
              const totalCount = (project.tasks || []).length
              const progressPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

              return (
                <div key={project.id} className="card-pro flex flex-col group h-full hover:border-slate-800 transition-all bg-white">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-6">
                      <span className={`status-pill ${project.status === 'Completed' ? 'pill-done' : 'pill-progress'}`}>
                        {project.status || 'Planned'}
                      </span>
                      <button className="text-slate-300 hover:text-slate-900 transition-colors">⬢</button>
                    </div>

                    <h3 className="text-[16px] font-bold text-slate-900 mb-2 truncate group-hover:text-orange-600 transition-colors">{project.name}</h3>
                    <p className="text-[12px] text-slate-500 leading-relaxed line-clamp-3 mb-6 font-medium">
                      {project.description}
                    </p>
                  </div>

                  <div className="pt-6 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-3">
                      <span className="label-small">Roadmap Velocity</span>
                      <span className="text-[12px] font-bold text-slate-900">{progressPercentage}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-8">
                      <div
                        className="h-full bg-orange-600 transition-all duration-1000"
                        style={{ width: `${progressPercentage}%` }}
                      />
                    </div>

                    <Link
                      to={`/admin/projects/${project.id}`}
                      className="w-full btn-pro btn-pro-ghost !text-slate-900 !border-slate-200 hover:!bg-slate-50 !text-[11px] font-bold uppercase tracking-widest"
                    >
                      Inspect Details →
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>

          {!dept.projects?.length && (
            <div className="py-24 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
              <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-[20px] mx-auto mb-4 shadow-sm">⌬</div>
              <p className="text-slate-400 text-[14px] font-medium italic">No active workstreams detected in this sector registry.</p>
            </div>
          )}
        </main>
      </div>

      {showModal && <ProjectModal onClose={() => setShowModal(false)} onAdd={handleCreateProject} />}
    </div>
  )
}
