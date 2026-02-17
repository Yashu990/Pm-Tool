import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { WorkspaceProvider } from './contexts/WorkspaceContext'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import EmployeeDashboard from './pages/EmployeeDashboard'
import Departments from './pages/Departments'
import DepartmentView from './pages/DepartmentView'
import ProjectView from './pages/ProjectView'
import Employees from './pages/Employees'
import RaciMatrix from './pages/RaciMatrix'
import EmployeeHome from './pages/EmployeeHome'
import EmployeeDepartment from './pages/EmployeeDepartment'
import EmployeeProjectView from './pages/EmployeeProjectView'
import Tasks from './pages/Tasks'
import EmployeeTodayTasks from './pages/EmployeeTodayTasks'
import RaciGuide from './pages/RaciGuide'

export default function App() {
  return (
    <AuthProvider>
      <WorkspaceProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/departments" element={<Departments />} />
          <Route path="/admin/departments/:deptId" element={<DepartmentView />} />
          <Route path="/admin/projects/:projectId" element={<ProjectView />} />
          <Route path="/admin/employees" element={<Employees />} />
          <Route path="/admin/raci" element={<RaciMatrix />} />
          <Route path="/admin/tasks" element={<Tasks />} />
          <Route path="/employee" element={<EmployeeDashboard />} />
          <Route path="/employee/home" element={<EmployeeHome />} />
          <Route path="/employee/departments/:deptId" element={<EmployeeDepartment />} />
          <Route path="/employee/projects/:projectId" element={<EmployeeProjectView />} />
          <Route path="/employee/today" element={<EmployeeTodayTasks />} />
          <Route path="/employee/raci-guide" element={<RaciGuide />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </WorkspaceProvider>
    </AuthProvider>
  )
}
