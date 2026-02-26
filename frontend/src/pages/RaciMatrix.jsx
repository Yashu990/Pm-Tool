import React from 'react'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/Topbar'
import { useWorkspace } from '../contexts/WorkspaceContext'

export default function RaciMatrix() {
  const { departments, loading } = useWorkspace()

  const allTasks = (departments || []).flatMap(d =>
    (d.projects || []).flatMap(p =>
      (p.tasks || []).map(t => ({
        ...t,
        projectName: p.name,
        departmentName: d.name
      }))
    )
  )

  const sidebarItems = [
    { label: 'Dashboard', href: '/admin' },
    { label: 'Departments', href: '/admin/departments' },
    { label: 'Project Overview', href: '/admin/project-overview' },
    { label: 'Tasks', href: '/admin/tasks' },
    { label: 'RACI Matrix', href: '/admin/raci' },
    { label: 'Employees', href: '/admin/employees' },
  ]

  if (loading) return <div className="p-20 text-center font-medium text-slate-400 animate-pulse">Computing Governance Matrix...</div>

  return (
    <div className="app-container">
      <Sidebar items={sidebarItems} />
      <div className="main-layout bg-white">
        <Topbar title="Governance Matrix" />

        <main className="content-area animate-slide-up">
          <div className="mb-12">
            <h1 className="text-[28px] font-bold text-slate-900 tracking-tight">RACI Authority Grid</h1>
            <p className="text-[13px] text-slate-500 mt-1 font-medium">Cross-departmental responsibility assignment mapping and audit trail.</p>
          </div>

          <div className="card-pro !p-0 overflow-hidden bg-white shadow-xl shadow-slate-200/20">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px] border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/30">
                    <th className="py-5 px-6 font-bold text-slate-400 uppercase tracking-widest border-r border-slate-100">Task / Project</th>
                    <th className="py-5 px-6 font-bold text-slate-400 uppercase tracking-widest text-center border-r border-slate-100 whitespace-nowrap">R</th>
                    <th className="py-5 px-6 font-bold text-slate-400 uppercase tracking-widest text-center border-r border-slate-100 whitespace-nowrap">A</th>
                    <th className="py-5 px-6 font-bold text-slate-400 uppercase tracking-widest text-center border-r border-slate-100 whitespace-nowrap">C</th>
                    <th className="py-5 px-6 font-bold text-slate-400 uppercase tracking-widest text-center whitespace-nowrap">I</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allTasks.map(t => (
                    <tr key={t.id} className="hover:bg-orange-50/20 transition-colors">
                      <td className="py-6 px-6 border-r border-slate-100">
                        <p className="font-bold text-slate-900 text-[14px]">{t.name}</p>
                        <p className="text-[11px] text-slate-400 mt-1 font-bold uppercase tracking-wider">{t.departmentName} • {t.projectName}</p>
                      </td>
                      <td className="py-6 px-6 text-center border-r border-slate-100">
                        <div className="flex flex-col items-center gap-2">
                          <span className="font-bold text-orange-600 bg-orange-50 border border-orange-100 w-7 h-7 rounded flex items-center justify-center text-[11px] shadow-sm">R</span>
                          <span className="text-[11px] text-slate-700 font-bold truncate max-w-[80px]">{t.raci?.R || 'None'}</span>
                        </div>
                      </td>
                      <td className="py-6 px-6 text-center border-r border-slate-100">
                        <div className="flex flex-col items-center gap-2">
                          <span className="font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 w-7 h-7 rounded flex items-center justify-center text-[11px] shadow-sm">A</span>
                          <span className="text-[11px] text-slate-700 font-bold truncate max-w-[80px]">{t.raci?.A || 'None'}</span>
                        </div>
                      </td>
                      <td className="py-6 px-6 text-center border-r border-slate-100">
                        <div className="flex flex-col items-center gap-2">
                          <span className="font-bold text-amber-600 bg-amber-50 border border-amber-100 w-7 h-7 rounded flex items-center justify-center text-[11px] shadow-sm">C</span>
                          <span className="text-[10px] text-slate-400 font-bold italic">{(t.raci?.C || []).join(', ') || 'Void'}</span>
                        </div>
                      </td>
                      <td className="py-6 px-6 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <span className="font-bold text-slate-400 bg-slate-50 border border-slate-200 w-7 h-7 rounded flex items-center justify-center text-[11px] shadow-sm">I</span>
                          <span className="text-[10px] text-slate-400 font-bold italic">{(t.raci?.I || []).join(', ') || 'Void'}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {allTasks.length === 0 && (
                    <tr>
                      <td colSpan="5" className="py-32 text-center">
                        <p className="text-slate-400 text-[14px] font-medium italic">No governance records found in the current roadmap cycle.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
