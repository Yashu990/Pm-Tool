import React, { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWorkspace } from '../contexts/WorkspaceContext'
import { AuthContext } from '../contexts/AuthContext'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/Topbar'

export default function EmployeeDashboard() {
  const { departments, employees, loading } = useWorkspace()
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()

  const currentEmployee = employees?.find(e => e.id === user?.id)
  const empDeptId = currentEmployee?.departmentId
  const myDepartment = departments?.find(d => String(d.id) === String(empDeptId))
  const departmentRoute = myDepartment ? `/employee/departments/${myDepartment.id}` : '/employee'

  const items = [
    { label: 'Overview', href: '/employee' },
    { label: 'Projects', href: departmentRoute },
    { label: "Today", href: '/employee/today' },
    { label: 'Board', href: '/employee/home' },
    { label: 'Guide', href: '/employee/raci-guide' },
  ]

  if (loading) return <div className="p-20 text-center font-medium text-slate-500 animate-pulse">Loading workspace...</div>

  return (
    <div className="app-container">
      <Sidebar items={items} />
      <div className="main-layout flex-1">
        <Topbar title="Employee Dashboard" />

        <main className="content-area animate-slide-up">
          {myDepartment ? (
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <button
                type="button"
                onClick={() => navigate(departmentRoute)}
                className="card-pro text-left min-h-[230px] flex flex-col hover:border-slate-500 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="text-[10px] uppercase tracking-[0.15em] font-bold px-3 py-1 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">
                    Authorized
                  </span>
                  <span className="text-[12px] text-slate-500">{(myDepartment.projects || []).length} projects</span>
                </div>

                <h3 className="text-[22px] font-semibold text-slate-900 tracking-tight">{myDepartment.name}</h3>
                <p className="text-[14px] text-slate-600 mt-3 leading-relaxed flex-1">
                  {myDepartment.description}
                </p>

                <span className="text-[12px] font-semibold mt-8 text-orange-700">
                  Open project details
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/employee/today')}
                className="card-pro text-left min-h-[230px] flex flex-col hover:border-slate-500 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="text-[10px] uppercase tracking-[0.15em] font-bold px-3 py-1 rounded-full border bg-orange-50 text-orange-700 border-orange-200">
                    Daily
                  </span>
                </div>
                <h3 className="text-[22px] font-semibold text-slate-900 tracking-tight">Today&apos;s Tasks</h3>
                <p className="text-[14px] text-slate-600 mt-3 leading-relaxed flex-1">
                  View tasks due today and update status quickly.
                </p>
                <span className="text-[12px] font-semibold mt-8 text-orange-700">
                  Open daily task list
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/employee/home')}
                className="card-pro text-left min-h-[230px] flex flex-col hover:border-slate-500 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="text-[10px] uppercase tracking-[0.15em] font-bold px-3 py-1 rounded-full border bg-blue-50 text-blue-700 border-blue-200">
                    Execution
                  </span>
                </div>
                <h3 className="text-[22px] font-semibold text-slate-900 tracking-tight">Board</h3>
                <p className="text-[14px] text-slate-600 mt-3 leading-relaxed flex-1">
                  See all your assigned tasks across projects in one board.
                </p>
                <span className="text-[12px] font-semibold mt-8 text-orange-700">
                  Open task board
                </span>
              </button>
            </section>
          ) : (
            <section className="card-pro bg-white text-center py-12">
              <h2 className="text-[18px] text-slate-900">Department Not Assigned</h2>
              <p className="text-[13px] text-slate-500 mt-2">
                Contact admin to map your account to a department.
              </p>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}
