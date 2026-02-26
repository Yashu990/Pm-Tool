import React from 'react'
import { Link } from 'react-router-dom'

export default function Breadcrumb({ items = [] }) {
  return (
    <nav className="text-sm muted mb-4" aria-label="Breadcrumb">
      {items.map((it, i) => (
        <span key={i}>
          {i > 0 && <span className="mx-2">/</span>}
          {it.href ? <Link to={it.href} className="text-sky-600">{it.label}</Link> : <span>{it.label}</span>}
        </span>
      ))}
    </nav>
  )
}
