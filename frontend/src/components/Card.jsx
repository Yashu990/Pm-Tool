import React from 'react'

export default function Card({ title, children, footer, className = '' }) {
  return (
    <div className={`card ${className}`}>
      {title && <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>}
      <div>{children}</div>
      {footer && <div className="mt-4 text-sm text-slate-500">{footer}</div>}
    </div>
  )
}
