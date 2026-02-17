import React, { useState } from 'react'
import { workspaceApi } from '../services/api'
import { useWorkspace } from '../contexts/WorkspaceContext'

export default function ProjectModal({ onClose, onAdd }) {
  const { departments } = useWorkspace()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [departmentId, setDepartmentId] = useState(departments[0]?.id || '')
  const [deadline, setDeadline] = useState('')
  const [isAIScheduling, setIsAIScheduling] = useState(false)
  const [error, setError] = useState('')

  async function handleAiStory() {
    if (!name || !deadline || !description || !departmentId) {
      setError('Required: Name, Description, Deadline, Sector.')
      return
    }

    setIsAIScheduling(true)
    setError('')
    try {
      const result = await workspaceApi.generateAiRoadmap({
        projectName: name,
        description,
        deadline,
        departmentId: parseInt(departmentId)
      })

      onAdd({
        name,
        description,
        departmentId: parseInt(departmentId),
        deadline,
        status: 'Planned',
        tasks: result.tasks.map((t) => ({
          ...t,
          status: 'Open',
          raci: { R: t.assignedEmployeeName, A: 'Auto-Gen', C: [], I: [] }
        }))
      })
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsAIScheduling(false)
    }
  }

  function submit(e) {
    e.preventDefault()
    onAdd({
      name,
      description,
      departmentId: parseInt(departmentId),
      deadline,
      status: 'Planned',
      tasks: []
    })
    onClose()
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

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Strategic Scope</label>
            <textarea
              placeholder="Articulate the primary mission objectives and technical scope..."
              rows={4}
              className="input-pro !py-4 !px-6 !text-[15px] !rounded-2xl leading-relaxed resize-none"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-10">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4 block ml-1">Maturity Target</label>
              <input
                type="date"
                className="input-pro !py-4 !px-6 !font-bold"
                value={deadline}
                onChange={e => setDeadline(e.target.value)}
                required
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

          {error && (
            <div className="p-5 rounded-2xl border-2 border-rose-100 bg-rose-50 text-rose-600 text-[13px] font-bold text-center animate-shake">
              PROTOCOL ERROR: {error}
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
          <button type="submit" className="btn-pro btn-pro-primary !py-4 !px-10 !rounded-2xl shadow-2xl shadow-slate-900/20">Commit to Registry</button>
        </div>
      </form>
    </div>
  )
}
