import React, { useState } from 'react'
import { useWorkspace } from '../contexts/WorkspaceContext'

export default function EmployeeModal({ onClose, onAdd }) {
  const { departments } = useWorkspace()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [departmentId, setDepartmentId] = useState(departments[0]?.id || '')
  const [role, setRole] = useState('')
  const [password, setPassword] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [employmentType, setEmploymentType] = useState('Full-Time')
  const [seniority, setSeniority] = useState('Mid')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')
  const [startDate, setStartDate] = useState('')
  const [skills, setSkills] = useState('')
  const [accessLevel, setAccessLevel] = useState('Employee')
  const [status, setStatus] = useState('Active')
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!name || !email || !departmentId || !role || !password) {
      setError('Required: Name, Email, Department, Role, Password.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    try {
      await onAdd({
        name,
        email,
        departmentId: parseInt(departmentId),
        role,
        password,
        jobTitle,
        employmentType,
        seniority,
        phone,
        location,
        startDate,
        skills: skills
          .split(',')
          .map(item => item.trim())
          .filter(Boolean),
        accessLevel,
        status
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Failed to create employee')
    }
  }

  return (
    <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-md flex items-center justify-center z-[100] animate-fade-in p-6">
      <form
        onSubmit={submit}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-100 animate-slide-up"
      >
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="text-[20px] font-bold text-slate-900 tracking-tight">Onboard Employee</h3>
            <p className="text-[12px] text-slate-500 mt-1">Register employee identity, role scope, and access profile.</p>
          </div>
          <button type="button" onClick={onClose} className="w-9 h-9 rounded-full bg-slate-50 text-slate-500 hover:text-slate-900 transition-colors">✕</button>
        </div>

        <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="label-small mb-2 block">Full Name</label>
              <input className="input-pro" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Priya Nair" required />
            </div>
            <div>
              <label className="label-small mb-2 block">Official Email</label>
              <input className="input-pro" value={email} onChange={e => setEmail(e.target.value)} placeholder="e.g. priya@brainwave.com" type="email" required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="label-small mb-2 block">Department</label>
              <select className="input-pro" value={departmentId} onChange={e => setDepartmentId(e.target.value)} required>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-small mb-2 block">Role</label>
              <input className="input-pro" value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Backend Engineer" required />
            </div>
          </div>

          <div>
            <label className="label-small mb-2 block">Login Password</label>
            <input
              className="input-pro"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="label-small mb-2 block">Job Title</label>
              <input className="input-pro" value={jobTitle} onChange={e => setJobTitle(e.target.value)} placeholder="e.g. Senior Software Engineer" />
            </div>
            <div>
              <label className="label-small mb-2 block">Phone</label>
              <input className="input-pro" value={phone} onChange={e => setPhone(e.target.value)} placeholder="e.g. +1 555 123 4567" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="label-small mb-2 block">Employment Type</label>
              <select className="input-pro" value={employmentType} onChange={e => setEmploymentType(e.target.value)}>
                <option>Full-Time</option>
                <option>Part-Time</option>
                <option>Contract</option>
                <option>Intern</option>
              </select>
            </div>
            <div>
              <label className="label-small mb-2 block">Seniority</label>
              <select className="input-pro" value={seniority} onChange={e => setSeniority(e.target.value)}>
                <option>Junior</option>
                <option>Mid</option>
                <option>Senior</option>
                <option>Lead</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="label-small mb-2 block">Location</label>
              <input className="input-pro" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Bengaluru / Remote" />
            </div>
            <div>
              <label className="label-small mb-2 block">Start Date</label>
              <input className="input-pro" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="label-small mb-2 block">Access Level</label>
              <select className="input-pro" value={accessLevel} onChange={e => setAccessLevel(e.target.value)}>
                <option>Employee</option>
                <option>Admin</option>
              </select>
            </div>
            <div>
              <label className="label-small mb-2 block">Status</label>
              <select className="input-pro" value={status} onChange={e => setStatus(e.target.value)}>
                <option>Active</option>
                <option>Onboarding</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label-small mb-2 block">Skills</label>
            <input
              className="input-pro"
              value={skills}
              onChange={e => setSkills(e.target.value)}
              placeholder="Comma-separated, e.g. React, Node.js, SQL"
            />
          </div>

          {error && (
            <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-[13px] font-semibold">
              {error}
            </div>
          )}
        </div>

        <div className="px-8 py-5 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-pro btn-pro-ghost">Cancel</button>
          <button type="submit" className="btn-pro btn-pro-primary">Create Employee</button>
        </div>
      </form>
    </div>
  )
}
