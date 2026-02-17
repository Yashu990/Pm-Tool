import React from 'react'

export default function Button({ children, variant = 'primary', onClick, className = '' }) {
  const base = 'btn '
  const cls = variant === 'primary' ? 'btn-primary' : variant === 'ghost' ? 'btn-ghost' : ''
  return (
    <button onClick={onClick} className={`${base} ${cls} ${className}`}>{children}</button>
  )
}
