import React from 'react'

export default function RaciModal({ open, onClose, raci, taskName }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-[100] animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 animate-slide-up">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-[14px] font-bold text-slate-800 uppercase tracking-widest">RACI Matrix — Details</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">✕</button>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Target Operation</p>
            <h4 className="text-[16px] font-semibold text-slate-900">{taskName}</h4>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 group hover:border-orange-100 hover:bg-orange-50/30 transition-all">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-[10px]">R</span>
                <span className="text-[13px] font-medium text-slate-700">Responsible</span>
              </div>
              <span className="text-[13px] font-bold text-slate-900">{raci?.R || 'Not Set'}</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 group hover:border-emerald-100 hover:bg-emerald-50/30 transition-all">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-[10px]">A</span>
                <span className="text-[13px] font-medium text-slate-700">Accountable</span>
              </div>
              <span className="text-[13px] font-bold text-slate-900">{raci?.A || 'Not Set'}</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 group hover:border-amber-100 hover:bg-amber-50/30 transition-all">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-[10px]">C</span>
                <span className="text-[13px] font-medium text-slate-700">Consulted</span>
              </div>
              <span className="text-[13px] text-slate-500 font-medium italic">{(raci?.C || []).join(', ') || 'N/A'}</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 group hover:border-slate-200 hover:bg-slate-50/50 transition-all">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-[10px]">I</span>
                <span className="text-[13px] font-medium text-slate-700">Informed</span>
              </div>
              <span className="text-[13px] text-slate-500 font-medium italic">{(raci?.I || []).join(', ') || 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 text-right">
          <button onClick={onClose} className="btn-pro btn-pro-primary !px-6">Acknowledge</button>
        </div>
      </div>
    </div>
  )
}
