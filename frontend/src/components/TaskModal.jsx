import React, { useState, useEffect } from 'react'
import { useWorkspace } from '../contexts/WorkspaceContext'

export default function TaskModal({ onClose, onAdd }) {
  const { departments, employees } = useWorkspace()
  const [name, setName] = useState('')
  const [departmentId, setDepartmentId] = useState(departments[0]?.id || '')
  const [projectId, setProjectId] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [error, setError] = useState('')

  // Available Data based on selection
  const filteredProjects = departments.find(d => String(d.id) === String(departmentId))?.projects || []
  const filteredEmployees = employees.filter(e => String(e.departmentId) === String(departmentId))

  // Set defaults when department changes
  useEffect(() => {
    if (filteredProjects.length > 0) setProjectId(filteredProjects[0].id)
    else setProjectId('')

    if (filteredEmployees.length > 0) setEmployeeId(filteredEmployees[0].id)
    else setEmployeeId('')
  }, [departmentId])

  async function submit(e) {
    e.preventDefault()
    setError('')
    const emp = employees.find(e => String(e.id) === String(employeeId))
    try {
      await onAdd({
        name,
        projectId: String(projectId),
        assignedEmployeeId: parseInt(employeeId),
        dueDate,
        priority,
        status: 'Open',
        raci: {
          R: emp?.name || 'Unassigned',
          A: 'Manager',
          C: [],
          I: []
        }
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Failed to create task')
    }
  }

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-[4px] flex items-center justify-center z-[100] animate-in fade-in duration-300 p-4">
      <form
        onSubmit={submit}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden border border-slate-200 animate-slide-up"
      >
        <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white">
          <h3 className="text-[14px] font-bold text-slate-900 uppercase tracking-[0.2em]">Asset Allocation Protocol</h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-900 transition-colors text-lg">✕</button>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <label className="label-small mb-3 block">Operational Context</label>
              <select
                className="w-full bg-slate-50 border border-slate-100 rounded-lg p-3.5 text-[14px] font-medium focus:ring-1 focus:ring-slate-900 outline-none transition-all"
                value={departmentId}
                onChange={e => setDepartmentId(e.target.value)}
                required
              >
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-small mb-3 block">Target Roadmap</label>
              <select
                className="w-full bg-slate-50 border border-slate-100 rounded-lg p-3.5 text-[14px] font-medium focus:ring-1 focus:ring-slate-900 outline-none transition-all"
                value={projectId}
                onChange={e => setProjectId(e.target.value)}
                required
              >
                {filteredProjects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
                {filteredProjects.length === 0 && <option value="">No Active Projects</option>}
              </select>
            </div>
          </div>

          <div>
            <label className="label-small mb-3 block">Task Nomenclature</label>
            <input
              placeholder="e.g. Protocol Implementation Phase 1"
              className="w-full bg-white border border-slate-200 rounded-lg p-3.5 text-[14px] font-medium focus:ring-1 focus:ring-slate-900 outline-none transition-all"
              value={name}
              onChange={setName ? e => setName(e.target.value) : undefined}
              onInput={e => setName(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div>
              <label className="label-small mb-3 block">Responsible Personnel (R)</label>
              <select
                className="w-full bg-slate-50 border border-slate-100 rounded-lg p-3.5 text-[14px] font-medium focus:ring-1 focus:ring-slate-900 outline-none transition-all"
                value={employeeId}
                onChange={e => setEmployeeId(e.target.value)}
                required
              >
                {filteredEmployees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name} — {emp.role}</option>
                ))}
                {filteredEmployees.length === 0 && <option value="">No Personnel in Sector</option>}
              </select>
            </div>
            <div>
              <label className="label-small mb-3 block">Workload Priority</label>
              <select
                className="w-full bg-slate-50 border border-slate-100 rounded-lg p-3.5 text-[14px] font-medium focus:ring-1 focus:ring-slate-900 outline-none transition-all"
                value={priority}
                onChange={e => setPriority(e.target.value)}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label-small mb-3 block">Maturity Date / Deadline</label>
            <input
              type="date"
              className="w-full bg-slate-50 border border-slate-100 rounded-lg p-3.5 text-[14px] font-bold text-slate-900 focus:ring-1 focus:ring-slate-900 outline-none transition-all"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-[12px] font-medium">
              {error}
            </div>
          )}
        </div>

        <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
          <button type="button" onClick={onClose} className="text-[12px] font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-colors mr-4">Discard</button>
          <button type="submit" className="btn-pro btn-pro-primary !bg-slate-900 !py-3 !px-8 border-none shadow-xl shadow-slate-900/10">Finalize Allocation</button>
        </div>
      </form>
    </div>
  )
}
