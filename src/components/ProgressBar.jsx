import React from 'react'

export default function ProgressBar({ percent = 0 }) {
  const p = Math.max(0, Math.min(100, Math.round(percent)))
  return (
    <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
      <div className="h-full bg-emerald-500 transition-all" style={{ width: `${p}%` }} />
    </div>
  )
}
