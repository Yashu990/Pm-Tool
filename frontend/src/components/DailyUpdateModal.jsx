import React, { useState } from 'react'

export default function DailyUpdateModal({ open, onClose, onSubmit }) {
  const [text, setText] = useState('')
  const [blockers, setBlockers] = useState('')

  if (!open) return null

  function submit(e) {
    e.preventDefault()
    onSubmit({ text, blockers, date: new Date().toISOString() })
    setText('')
    setBlockers('')
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <form onSubmit={submit} className="bg-white rounded p-6 w-11/12 md:w-2/5">
        <h3 className="text-lg font-semibold mb-3">Daily Update</h3>
        <label className="block text-sm">What you completed today</label>
        <textarea className="w-full mb-3 p-2 border rounded" value={text} onChange={e => setText(e.target.value)} required />
        <label className="block text-sm">Blockers</label>
        <textarea className="w-full mb-3 p-2 border rounded" value={blockers} onChange={e => setBlockers(e.target.value)} />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-3 py-1">Cancel</button>
          <button type="submit" className="px-3 py-1 bg-sky-600 text-white rounded">Submit</button>
        </div>
      </form>
    </div>
  )
}
