import React from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/Topbar'
import { useWorkspace } from '../contexts/WorkspaceContext'

export default function Departments() {
  const { departments, employees, loading } = useWorkspace()

  const sidebarItems = [
    { label: 'Dashboard', href: '/admin' },
    { label: 'Departments', href: '/admin/departments' },
    { label: 'Project Overview', href: '/admin/project-overview' },
    { label: 'Tasks', href: '/admin/tasks' },
    { label: 'RACI Matrix', href: '/admin/raci' },
    { label: 'Employees', href: '/admin/employees' },
  ]

  if (loading) return <div className="p-20 text-center font-medium text-slate-400 animate-pulse">Scanning Enterprise Structure...</div>

  return (
    <div className="app-container">
      <Sidebar items={sidebarItems} />
      <div className="main-layout bg-white">
        <Topbar title="Sector Directory" />

        <main className="content-area animate-slide-up">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h1 className="text-[24px] font-bold text-slate-900 tracking-tight">Department Units</h1>
              <p className="text-[13px] text-slate-500 mt-1">Global registry of all operational sectors within the organization.</p>
            </div>
            <button className="btn-pro btn-pro-primary !bg-slate-900 shadow-none">Initialize New Sector</button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {departments.map(dept => (
              <Link
                key={dept.id}
                to={`/admin/departments/${dept.id}`}
                className="card-pro flex items-center justify-between group cursor-pointer hover:border-slate-800 transition-all bg-white"
              >
                <div className="flex items-center gap-8">
                  <div className="w-12 h-12 rounded bg-slate-50 border border-slate-200 flex items-center justify-center text-[20px] group-hover:bg-slate-900 group-hover:text-white transition-all shadow-sm">
                    {dept.name.toLowerCase().includes('marketing') ? '○' : dept.name.toLowerCase().includes('software') ? '□' : '△'}
                  </div>
                  <div>
                    <h3 className="text-[16px] font-bold text-slate-900 transition-colors tracking-tight">{dept.name}</h3>
                    <p className="text-[12px] text-slate-500 mt-1 font-medium">{dept.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-16 text-right">
                  <div className="hidden md:block">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Active Projects</p>
                    <p className="text-[14px] font-bold text-slate-900">{(dept.projects || []).length} Units</p>
                  </div>
                  <div className="hidden md:block">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Staffing</p>
                    <p className="text-[14px] font-bold text-slate-900">{employees.filter(e => e.departmentId === dept.id).length} Headcount</p>
                  </div>
                  <div className="text-slate-300 transform group-hover:translate-x-1 transition-all font-bold text-[18px]">
                    →
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {departments.length === 0 && (
            <div className="text-center py-32 border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50/50">
              <p className="text-slate-400 text-[14px] font-medium italic">Stationary phase. No departments found in identity registry.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
