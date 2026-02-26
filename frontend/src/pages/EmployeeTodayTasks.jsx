import React, { useContext, useState } from 'react'
import Topbar from '../components/Topbar'
import Sidebar from '../components/layout/Sidebar'
import { AuthContext } from '../contexts/AuthContext'
import { useWorkspace } from '../contexts/WorkspaceContext'
import RaciModal from '../components/RaciModal'
import IssueModal from '../components/IssueModal'
import { workspaceApi } from '../services/api'

export default function EmployeeTodayTasks() {
    const { user } = useContext(AuthContext)
    const { departments, employees, loading, refreshData } = useWorkspace()
    const [openRaci, setOpenRaci] = useState(false)
    const [selectedTask, setSelectedTask] = useState(null)
    const [showIssueModal, setShowIssueModal] = useState(false)
    const [taskToReport, setTaskToReport] = useState(null)
    const [isProcessing, setIsProcessing] = useState(false)

    const today = new Date().toISOString().slice(0, 10)

    const allTasks = (departments || []).flatMap(d =>
        (d.projects || []).flatMap(p =>
            (p.tasks || []).map(t => ({ ...t, projectName: p.name, departmentId: d.id }))
        )
    )

    const myTodayTasks = allTasks.filter(t => t.assignedEmployeeId === user?.id && t.dueDate === today)
    const emp = employees?.find(e => e.id === user?.id)
    const departmentRoute = emp?.departmentId ? `/employee/departments/${emp.departmentId}` : '/employee'

    const items = [
        { label: 'Overview', href: '/employee' },
        { label: 'Projects', href: departmentRoute },
        { label: "Today", href: '/employee/today' },
        { label: 'Board', href: '/employee/home' },
        { label: 'Guide', href: '/employee/raci-guide' },
    ]

    function openR(t) {
        setSelectedTask(t)
        setOpenRaci(true)
    }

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

    if (loading) return <div className="p-20 text-center font-medium text-slate-400 animate-pulse">Initializing Daily Dispatch...</div>

    return (
        <div className="app-container">
            <Sidebar items={items} />
            <div className="main-layout flex-1">
                <Topbar title="Daily Dispatch" />

                <main className="content-area animate-slide-up">
                    <div className="mb-10">
                        <h1 className="text-[24px] font-bold text-slate-900 tracking-tight">Critical Deployment Queue</h1>
                        <p className="text-[13px] text-slate-500 mt-1 font-medium">Assets requiring immediate resolution within the current operational cycle.</p>
                    </div>

                    <div className="max-w-4xl">
                        <div className="flex items-center gap-4 mb-10">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] bg-slate-100 px-3 py-1 rounded">Cycle: {today}</span>
                            <div className="h-[1px] flex-1 bg-slate-100" />
                            <span className="text-[10px] font-bold text-slate-900 uppercase tracking-widest">{myTodayTasks.length} Units Detected</span>
                        </div>

                        <div className="space-y-6">
                            {myTodayTasks.length > 0 ? (
                                myTodayTasks.map(t => (
                                    <div key={t.id} className="card-pro group hover:border-slate-800 transition-all duration-300 bg-white shadow-sm">
                                        <div className="flex justify-between items-start">
                                            <div className="flex gap-6">
                                                <div className={`w-12 h-12 rounded-lg border flex items-center justify-center text-xl transition-all shadow-sm ${t.status === 'Completed' ? 'bg-emerald-50 border-emerald-100' : t.status === 'Blocked' ? 'bg-rose-50 border-rose-100' : 'bg-slate-50 border-slate-200 group-hover:bg-[#f97316] group-hover:text-white group-hover:border-orange-600'}`}>
                                                    {t.status === 'Completed' ? '✓' : t.status === 'Blocked' ? '!' : '🎯'}
                                                </div>
                                                <div>
                                                    <h3 className="text-[16px] font-bold text-slate-900 group-hover:text-orange-600 transition-all tracking-tight">{t.name}</h3>
                                                    <div className="flex items-center gap-3 mt-2">
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.projectName}</span>
                                                        <span className="w-1 h-1 bg-slate-200 rounded-full" />
                                                        <span className={`text-[10px] font-bold uppercase tracking-widest ${t.priority === 'High' ? 'text-rose-600' : 'text-orange-600'}`}>
                                                            {t.priority} Priority
                                                        </span>
                                                        {t.issue && (
                                                            <>
                                                                <span className="w-1 h-1 bg-slate-200 rounded-full" />
                                                                <span className="text-[10px] font-bold text-rose-500 italic uppercase">Blocked: {t.issue}</span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex gap-3">
                                                {t.status !== 'Completed' && t.status !== 'Blocked' && (
                                                    <>
                                                        <button
                                                            onClick={() => openReportIssue(t)}
                                                            disabled={isProcessing}
                                                            className="w-9 h-9 rounded bg-white border border-slate-200 flex items-center justify-center text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                                                            title="Not Done"
                                                        >
                                                            ✕
                                                        </button>
                                                        <button
                                                            onClick={() => markComplete(t.id)}
                                                            disabled={isProcessing}
                                                            className="w-9 h-9 rounded bg-white border border-slate-200 flex items-center justify-center text-emerald-500 hover:bg-emerald-500 hover:text-white transition-all shadow-sm"
                                                            title="Done"
                                                        >
                                                            ✓
                                                        </button>
                                                    </>
                                                )}

                                                <button
                                                    onClick={() => openR(t)}
                                                    className="btn-pro btn-pro-ghost !py-2 !px-4 !text-[10px] font-bold uppercase tracking-widest"
                                                >
                                                    RACI
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="card-pro text-center py-24 bg-slate-50/50 border-dashed border-2 border-slate-200 rounded-2xl">
                                    <span className="text-4xl mb-6 block">✨</span>
                                    <h3 className="text-[18px] font-bold text-slate-900 mb-2 tracking-tight">Operational Zero</h3>
                                    <p className="text-slate-500 text-[13px] font-medium italic">No critical assets require immediate resolution at this time.</p>
                                    <button className="mt-8 btn-pro btn-pro-ghost !text-slate-400 !border-slate-200 font-bold uppercase tracking-widest text-[10px]">Reference Backlog</button>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
            <RaciModal open={openRaci} onClose={() => setOpenRaci(false)} raci={selectedTask?.raci} taskName={selectedTask?.name} />
            <IssueModal
                open={showIssueModal}
                onClose={() => setShowIssueModal(false)}
                onSubmit={handleIssueSubmit}
                taskName={taskToReport?.name}
            />
        </div>
    )
}
