import React, { useEffect, useState } from 'react'
import { workspaceApi } from '../services/api'
import { useWorkspace } from '../contexts/WorkspaceContext'

export default function ProjectModal({ onClose, onAdd }) {
  const { departments, employees } = useWorkspace()
  const [name, setName] = useState('')
  const [projectCode, setProjectCode] = useState('')
  const [description, setDescription] = useState('')
  const [departmentId, setDepartmentId] = useState(departments[0]?.id || '')
  const [ownerEmployeeId, setOwnerEmployeeId] = useState('')
  const [sponsor, setSponsor] = useState('')
  const [startDate, setStartDate] = useState('')
  const [deadline, setDeadline] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [riskLevel, setRiskLevel] = useState('Medium')
  const [stakeholders, setStakeholders] = useState('')
  const [successCriteria, setSuccessCriteria] = useState('')
  const [dependencies, setDependencies] = useState('')
  const [notes, setNotes] = useState('')
  const [isAIScheduling, setIsAIScheduling] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const deptEmployees = employees.filter(e => String(e.departmentId) === String(departmentId))
  const hasDeptEmployees = deptEmployees.length > 0

  useEffect(() => {
    if (!departmentId && departments.length > 0) {
      setDepartmentId(departments[0].id)
    }
  }, [departmentId, departments])

  useEffect(() => {
    if (!deptEmployees.some(emp => String(emp.id) === String(ownerEmployeeId))) {
      setOwnerEmployeeId(deptEmployees[0]?.id || '')
    }
  }, [departmentId, ownerEmployeeId, deptEmployees])

  const baseProjectData = {
    name: name.trim(),
    projectCode,
    description: description.trim(),
    departmentId: parseInt(departmentId),
    ownerEmployeeId: ownerEmployeeId ? parseInt(ownerEmployeeId) : null,
    sponsor,
    startDate,
    deadline,
    priority,
    riskLevel,
    stakeholders: stakeholders
      .split(',')
      .map(item => item.trim())
      .filter(Boolean),
    successCriteria,
    dependencies,
    notes,
    status: 'Planned'
  }

  async function handleAiStory() {
    if (!name.trim() || !description.trim() || !departmentId || !deadline) {
      setError('departmentId, name, description and deadline are required')
      setSuccess('')
      return
    }

    setIsAIScheduling(true)
    setError('')
    setSuccess('')
    try {
      const result = await workspaceApi.generateAiRoadmap({
        projectName: name,
        description: description.trim(),
        deadline,
        departmentId: parseInt(departmentId)
      })

      await onAdd({
        ...baseProjectData,
        tasks: result.tasks.map((t) => ({
          ...t,
          status: 'Open',
          raci: { R: t.assignedEmployeeName, A: 'Auto-Gen', C: [], I: [] }
        }))
      })
      setSuccess('AI roadmap generated and project created successfully.')
    } catch (err) {
      setError(err.message)
      setSuccess('')
    } finally {
      setIsAIScheduling(false)
    }
  }

  async function submit(e) {
    e.preventDefault()
    if (!name.trim() || !description.trim() || !departmentId || !deadline) {
      setError('departmentId, name, description and deadline are required')
      setSuccess('')
      return
    }
    setError('')
    setSuccess('')
    try {
      await onAdd({
        ...baseProjectData,
        autoAssign: true,
        tasks: []
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Failed to create project')
    }
  }

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xl flex items-center justify-center z-[100] animate-fade-in p-6">
      <form
        onSubmit={submit}
        className="bg-white/95 backdrop-blur-2xl rounded-[40px] shadow-2xl w-full max-w-xl overflow-hidden border border-white/20 animate-slide-up flex flex-col"
      >
        <div className="px-10 py-8 border-b border-slate-50 flex justify-between items-center">
          <div>
            <h3 className="text-[20px] font-bold text-slate-900 tracking-tighter">Initialize Project Architecture</h3>
            <p className="text-[12px] text-slate-400 font-medium mt-1">Configure sector roadmaps and operational directives.</p>
          </div>
          <button type="button" onClick={onClose} className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:rotate-90 transition-all duration-300">✕</button>
        </div>

        <div className="p-10 space-y-9 overflow-y-auto max-h-[70vh]">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Operational Sector</label>
            <div className="grid grid-cols-3 gap-4">
              {departments.map(d => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDepartmentId(d.id)}
                  className={`py-4 px-3 rounded-2xl text-[11px] font-bold uppercase tracking-widest border-2 transition-all duration-500 ${departmentId === d.id ? 'bg-[#f97316] border-[#f97316] text-white shadow-xl shadow-orange-900/20 scale-[1.05]' : 'bg-white border-slate-50 text-slate-400 hover:border-slate-200'}`}
                >
                  {d.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Project Nomenclature</label>
            <input
              placeholder="e.g. ALPHA_SYNC_PROTCOL"
              className="input-pro !py-4 !px-6 !text-[16px] !rounded-2xl"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Project Code</label>
              <input
                placeholder="e.g. PM-DIG-2026-001"
                className="input-pro !py-3.5 !px-5 !text-[14px] !rounded-2xl"
                value={projectCode}
                onChange={e => setProjectCode(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Project Owner (Optional)</label>
              <select
                className="input-pro !py-3.5 !px-5 !text-[14px] !rounded-2xl"
                value={ownerEmployeeId}
                onChange={e => setOwnerEmployeeId(e.target.value)}
                disabled={!hasDeptEmployees}
              >
                {hasDeptEmployees ? (
                  <>
                    <option value="">Select owner</option>
                    {deptEmployees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} — {emp.role}</option>
                    ))}
                  </>
                ) : (
                  <option value="">No employees in selected department</option>
                )}
              </select>
              {!hasDeptEmployees && (
                <p className="text-[11px] text-amber-700 mt-2">
                  Add employees to this department first, then owner options will appear.
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Strategic Scope</label>
            <textarea
              placeholder="Articulate the primary mission objectives and technical scope..."
              rows={4}
              className="input-pro !py-4 !px-6 !text-[15px] !rounded-2xl leading-relaxed resize-none"
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Start Date</label>
              <input
                type="date"
                className="input-pro !py-3.5 !px-5 !font-semibold"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Maturity Target</label>
              <input
                type="date"
                className="input-pro !py-3.5 !px-5 !font-semibold"
                value={deadline}
                onChange={e => setDeadline(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Priority</label>
              <select
                className="input-pro !py-3.5 !px-5 !text-[14px] !rounded-2xl"
                value={priority}
                onChange={e => setPriority(e.target.value)}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Risk Level</label>
              <select
                className="input-pro !py-3.5 !px-5 !text-[14px] !rounded-2xl"
                value={riskLevel}
                onChange={e => setRiskLevel(e.target.value)}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Sponsor</label>
              <input
                placeholder="e.g. VP Operations"
                className="input-pro !py-3.5 !px-5 !text-[14px] !rounded-2xl"
                value={sponsor}
                onChange={e => setSponsor(e.target.value)}
              />
            </div>
            <div className="flex flex-col justify-end">
              <button
                type="button"
                disabled={isAIScheduling}
                className="relative overflow-hidden group h-[58px] rounded-2xl transition-all duration-500 hover:scale-[1.03] active:scale-95 disabled:opacity-50"
                onClick={handleAiStory}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 animate-gradient-x" />
                <div className="relative z-10 flex items-center justify-center gap-3 px-6 text-white">
                  <span className="text-[18px]">⚡</span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em]">{isAIScheduling ? 'Synthesizing...' : 'AI Generate Roadmap'}</span>
                </div>
              </button>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Stakeholders</label>
            <input
              placeholder="Comma-separated names, e.g. Sarah, Alex, Raj"
              className="input-pro !py-3.5 !px-5 !text-[14px] !rounded-2xl"
              value={stakeholders}
              onChange={e => setStakeholders(e.target.value)}
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Success Criteria</label>
            <textarea
              rows={3}
              placeholder="Define measurable project outcomes."
              className="input-pro !py-3.5 !px-5 !text-[14px] !rounded-2xl leading-relaxed resize-none"
              value={successCriteria}
              onChange={e => setSuccessCriteria(e.target.value)}
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Dependencies</label>
            <textarea
              rows={2}
              placeholder="List external dependencies, tools, or approvals."
              className="input-pro !py-3.5 !px-5 !text-[14px] !rounded-2xl leading-relaxed resize-none"
              value={dependencies}
              onChange={e => setDependencies(e.target.value)}
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Internal Notes</label>
            <textarea
              rows={2}
              placeholder="Internal notes for planning."
              className="input-pro !py-3.5 !px-5 !text-[14px] !rounded-2xl leading-relaxed resize-none"
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>

          {error && (
            <div className="p-5 rounded-2xl border-2 border-rose-100 bg-rose-50 text-rose-600 text-[13px] font-bold text-center animate-shake">
              PROTOCOL ERROR: {error}
            </div>
          )}

          {success && (
            <div className="p-5 rounded-2xl border-2 border-emerald-100 bg-emerald-50 text-emerald-700 text-[13px] font-bold text-center">
              {success}
            </div>
          )}

          {isAIScheduling && (
            <div className="p-8 rounded-[32px] border-2 border-dashed border-orange-100 bg-orange-50/20 backdrop-blur-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent translate-x-[-100%] animate-shimmer" />
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="w-2 h-2 rounded-full bg-orange-600 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-orange-600 animate-bounce [animation-delay:-0.15s]" />
                <div className="w-2 h-2 rounded-full bg-orange-600 animate-bounce [animation-delay:-0.3s]" />
              </div>
              <p className="text-[11px] text-orange-900 font-bold uppercase tracking-[0.3em] text-center">
                Processing Sector Logic
              </p>
            </div>
          )}
        </div>

        <div className="px-10 py-8 bg-slate-50/50 border-t border-slate-50 flex justify-end items-center gap-6">
          <button type="button" onClick={onClose} className="text-[11px] font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-colors">Discard Draft</button>
          <button type="submit" className="btn-pro btn-pro-primary !py-4 !px-10 !rounded-2xl shadow-2xl shadow-slate-900/20">Create & Auto Assign</button>
        </div>
      </form>
    </div>
  )
}
