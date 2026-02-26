import React from 'react'

export default function Toggle({ checked, onChange, label }) {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer">
      <span className="text-sm text-slate-600">{label}</span>
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="sr-only" />
      <span className={`w-10 h-6 flex items-center p-1 bg-gray-200 rounded-full transition-colors ${checked ? 'bg-emerald-500' : ''}`}>
        <span className={`bg-white w-4 h-4 rounded-full shadow transform ${checked ? 'translate-x-4' : ''}`} />
      </span>
    </label>
  )
}
