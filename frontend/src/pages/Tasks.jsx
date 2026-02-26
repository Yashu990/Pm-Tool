import React, { useState } from 'react'
import { useWorkspace } from '../contexts/WorkspaceContext'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/Topbar'
import RaciModal from '../components/RaciModal'

export default function Tasks() {
    const { departments, employees, loading } = useWorkspace()
    const [openRaci, setOpenRaci] = useState(false)
    const [selectedTask, setSelectedTask] = useState(null)

    const allTasks = departments.flatMap(d =>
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

    function openR(task) {
        setSelectedTask(task)
        setOpenRaci(true)
    }

    if (loading) return <div className="p-20 text-center font-medium text-slate-400 animate-pulse">Scanning Global Backlog...</div>

    return (
        <div className="app-container">
            <Sidebar items={sidebarItems} />
            <div className="main-layout flex-1">
                <Topbar title="Global Backlog" />

                <main className="content-area animate-slide-up">
                    <div className="mb-10 flex items-center justify-between">
                        <div>
                            <h1 className="text-[20px] font-bold text-slate-900 tracking-tight">Enterprise Roadmap</h1>
                            <p className="text-[13px] text-slate-500 mt-1">Consolidated view of all active cross-departmental tasks.</p>
                        </div>
                        <div className="flex gap-3">
                            <button className="btn-pro btn-pro-ghost">Filter Backlog</button>
                            <button className="btn-pro btn-pro-primary">Export Ops Data</button>
                        </div>
                    </div>

                    <div className="card-pro !p-0 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-[12px]">
                                <thead>
                                    <tr className="border-b border-slate-100 bg-slate-50/50">
                                        <th className="py-4 px-6 font-bold text-slate-400 uppercase tracking-widest">Name / Project</th>
                                        <th className="py-4 px-6 font-bold text-slate-400 uppercase tracking-widest">Sector</th>
                                        <th className="py-4 px-6 font-bold text-slate-400 uppercase tracking-widest">Technician</th>
                                        <th className="py-4 px-6 font-bold text-slate-400 uppercase tracking-widest">Priority</th>
                                        <th className="py-4 px-6 font-bold text-slate-400 uppercase tracking-widest">Status</th>
                                        <th className="py-4 px-6 text-right font-bold text-slate-400 uppercase tracking-widest">RACI</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {allTasks.map(t => {
                                        const emp = employees.find(e => e.id === t.assignedEmployeeId)
                                        return (
                                            <tr key={t.id} className="group hover:bg-slate-50/50 transition-colors">
                                                <td className="py-4 px-6">
                                                    <p className="font-bold text-slate-900 text-[13px]">{t.name}</p>
                                                    <p className="text-[11px] text-slate-400 mt-0.5 font-medium">{t.projectName}</p>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded-full">{t.departmentName}</span>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded bg-orange-600 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
                                                            {emp?.name.charAt(0) || '?'}
                                                        </div>
                                                        <span className="text-slate-700 font-medium">{emp?.name || 'Unassigned'}</span>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <span className={`status-pill ${t.priority === 'High' ? 'priority-high' : t.priority === 'Medium' ? 'priority-mid' : 'priority-low'
                                                        }`}>
                                                        {t.priority}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <span className={`status-pill ${t.status === 'Completed' ? 'pill-done' : t.status === 'In Progress' ? 'pill-progress' : 'pill-todo'
                                                        }`}>
                                                        {t.status}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6 text-right">
                                                    <button
                                                        onClick={() => openR(t)}
                                                        className="text-[11px] font-bold text-orange-600 uppercase tracking-widest hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        Details
                                                    </button>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                            {allTasks.length === 0 && (
                                <div className="py-20 text-center text-slate-400 font-medium italic">
                                    No active roadmap items detected.
                                </div>
                            )}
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
        </div>
    )
}
