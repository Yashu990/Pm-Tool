import React, { useState } from 'react'
import { useWorkspace } from '../contexts/WorkspaceContext'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/Topbar'
import EmployeeModal from '../components/EmployeeModal'
import { workspaceApi } from '../services/api'

export default function Employees() {
  const { employees, departments, loading, refreshData } = useWorkspace()
  const [showEmployeeModal, setShowEmployeeModal] = useState(false)

  const sidebarItems = [
    { label: 'Dashboard', href: '/admin' },
    { label: 'Departments', href: '/admin/departments' },
    { label: 'Project Overview', href: '/admin/project-overview' },
    { label: 'Tasks', href: '/admin/tasks' },
    { label: 'RACI Matrix', href: '/admin/raci' },
    { label: 'Employees', href: '/admin/employees' },
  ]

  const handleCreateEmployee = async (data) => {
    await workspaceApi.createEmployee(data)
    refreshData()
  }

  if (loading) return <div className="p-20 text-center font-medium text-slate-400 animate-pulse">Scanning Personnel Registry...</div>

  return (
    <div className="app-container">
      <Sidebar items={sidebarItems} />
      <div className="main-layout bg-white">
        <Topbar title="Human Capital" />

        <main className="content-area animate-slide-up">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h1 className="text-[24px] font-bold text-slate-900 tracking-tight">Active Members</h1>
              <p className="text-[13px] text-slate-500 mt-1">Registry of all authorized personnel and their functional roles.</p>
            </div>
            <button
              onClick={() => setShowEmployeeModal(true)}
              className="btn-pro btn-pro-primary !bg-[#f97316] hover:!bg-orange-700 shadow-xl shadow-orange-100/50 border-none"
            >
              Onboard Member
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {employees.map(emp => {
              const dept = departments.find(d => String(d.id) === String(emp.departmentId))
              const initials = emp.name.split(' ').map(n => n[0]).join('').toUpperCase()
              return (
                <div key={emp.id} className="card-pro group flex flex-col items-center text-center hover:border-slate-800 transition-all bg-white p-8">
                  <div className="w-14 h-14 rounded bg-slate-50 border border-slate-200 flex items-center justify-center font-bold text-slate-400 text-[18px] mb-6 group-hover:bg-[#f97316] group-hover:text-white group-hover:border-orange-600 transition-all shadow-sm">
                    {initials}
                  </div>
                  <h3 className="text-[15px] font-bold text-slate-900 mb-1 tracking-tight">{emp.name}</h3>
                  <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider mb-6">{emp.role}</p>

                  <div className="mt-auto w-full pt-6 border-t border-slate-100">
                    <span className="inline-block px-3 py-1 rounded-full bg-slate-50 border border-slate-100 text-[9px] font-extrabold text-slate-500 uppercase tracking-widest">
                      {dept?.name || 'Unassigned'}
                    </span>
                    <button className="w-full mt-6 btn-pro btn-pro-ghost !text-slate-400 hover:!text-slate-900 border-none !text-[11px] font-bold uppercase tracking-widest">Inspect Clearance</button>
                  </div>
                </div>
              )
            })}
          </div>
        </main>
      </div>
      {showEmployeeModal && <EmployeeModal onClose={() => setShowEmployeeModal(false)} onAdd={handleCreateEmployee} />}
    </div>
  )
}
