import React, { useContext } from 'react'
import Topbar from '../components/Topbar'
import Sidebar from '../components/layout/Sidebar'
import { AuthContext } from '../contexts/AuthContext'
import { useWorkspace } from '../contexts/WorkspaceContext'

export default function RaciGuide() {
    const { user } = useContext(AuthContext)
    const { employees } = useWorkspace()
    const emp = employees?.find(e => e.id === user?.id)
    const departmentRoute = emp?.departmentId ? `/employee/departments/${emp.departmentId}` : '/employee'

    const items = [
        { label: 'Overview', href: '/employee' },
        { label: 'Projects', href: departmentRoute },
        { label: "Today", href: '/employee/today' },
        { label: 'Board', href: '/employee/home' },
        { label: 'Guide', href: '/employee/raci-guide' },
    ]

    return (
        <div className="app-container">
            <Sidebar items={items} />
            <div className="main-layout flex-1">
                <Topbar title="Governance Standard" />

                <main className="content-area animate-slide-up">
                    <div className="mb-10">
                        <h1 className="text-[20px] font-semibold text-slate-900 tracking-tight">RACI Framework Manual</h1>
                        <p className="text-[13px] text-slate-500 mt-1">Detailed structural standard for responsibility assignment.</p>
                    </div>

                    <div className="max-w-4xl space-y-10">
                        <section className="card-pro !bg-orange-600 text-white border-none shadow-lg shadow-orange-600/20">
                            <h2 className="text-[18px] font-semibold mb-3">Project Governance</h2>
                            <p className="text-orange-100 text-[14px] leading-relaxed max-w-2xl">
                                The RACI Matrix is the cross-functional standard used across Brainwave to eliminate ambiguity and define clear ownership for every roadmap item.
                            </p>
                        </section>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="card-pro border-l-2 border-l-orange-500">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="w-5 h-5 rounded bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-[10px]">R</span>
                                    <h3 className="text-[14px] font-bold text-slate-800">Responsible</h3>
                                </div>
                                <p className="text-[12px] text-slate-500 leading-relaxed">
                                    The technician or member assigned to perform the actual task. Action-oriented role.
                                </p>
                            </div>

                            <div className="card-pro border-l-2 border-l-emerald-500">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="w-5 h-5 rounded bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-[10px]">A</span>
                                    <h3 className="text-[14px] font-bold text-slate-800">Accountable</h3>
                                </div>
                                <p className="text-[12px] text-slate-500 leading-relaxed">
                                    The ultimate owner of the outcome. Must verify completion and sign off. (Only one per task).
                                </p>
                            </div>

                            <div className="card-pro border-l-2 border-l-amber-500">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="w-5 h-5 rounded bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-[10px]">C</span>
                                    <h3 className="text-[14px] font-bold text-slate-800">Consulted</h3>
                                </div>
                                <p className="text-[12px] text-slate-500 leading-relaxed">
                                    Subject matter experts contacted for input before work is finalized. Two-way sync.
                                </p>
                            </div>

                            <div className="card-pro border-l-2 border-l-slate-400">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="w-5 h-5 rounded bg-slate-50 text-slate-500 flex items-center justify-center font-bold text-[10px]">I</span>
                                    <h3 className="text-[14px] font-bold text-slate-800">Informed</h3>
                                </div>
                                <p className="text-[12px] text-slate-500 leading-relaxed">
                                    Parties kept up-to-date on progress or milestones via one-way notification.
                                </p>
                            </div>
                        </div>

                        <div className="card-pro bg-slate-50/50">
                            <h2 className="text-[14px] font-bold text-slate-800 mb-6">Operational Benefits</h2>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Clarity</p>
                                    <p className="text-[12px] text-slate-600 font-medium">Zero role collision</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Efficiency</p>
                                    <p className="text-[12px] text-slate-600 font-medium">No work duplication</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Velocity</p>
                                    <p className="text-[12px] text-slate-600 font-medium">Accelerated logic</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Integrity</p>
                                    <p className="text-[12px] text-slate-600 font-medium">Audit-ready trails</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
}
