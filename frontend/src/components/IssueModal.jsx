import React, { useState } from 'react'

export default function IssueModal({ open, onClose, onSubmit, taskName }) {
    const [reason, setReason] = useState('')

    if (!open) return null

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!reason.trim()) return
        onSubmit(reason)
        setReason('')
    }

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-[4px] flex items-center justify-center z-[110] animate-in fade-in duration-300 p-4">
            <form
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 animate-slide-up"
            >
                <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white">
                    <h3 className="text-[14px] font-bold text-rose-600 uppercase tracking-[0.2em]">Blocker Identification</h3>
                    <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-900 transition-colors text-lg">✕</button>
                </div>

                <div className="p-8 space-y-6">
                    <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl">
                        <p className="text-[11px] text-rose-600 font-bold uppercase tracking-widest mb-1">Impacted Task</p>
                        <p className="text-[14px] font-bold text-slate-900">{taskName}</p>
                    </div>

                    <div>
                        <label className="label-small mb-3 block text-slate-500">Reason for Impediment</label>
                        <textarea
                            placeholder="Provide a detailed technical reason for the resolution failure..."
                            rows={4}
                            required
                            className="w-full bg-slate-50 border border-slate-100 rounded-lg p-3.5 text-[14px] font-medium focus:ring-1 focus:ring-rose-500 outline-none transition-all placeholder:text-slate-300"
                            value={reason}
                            onChange={e => setReason(e.target.value)}
                        />
                    </div>

                    <p className="text-[11px] text-slate-400 italic">
                        Note: This report will be transmitted instantly to the administrator for review and roadmap adjustments.
                    </p>
                </div>

                <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-[12px] font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-colors mr-2"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="btn-pro !bg-rose-600 !text-white !py-2.5 !px-6 border-none shadow-lg shadow-rose-600/10 hover:!bg-rose-700 active:scale-[0.98] transition-all"
                    >
                        Submit Report
                    </button>
                </div>
            </form>
        </div>
    )
}
