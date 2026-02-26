import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { WorkspaceProvider } from './contexts/WorkspaceContext'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import EmployeeDashboard from './pages/EmployeeDashboard'
import Departments from './pages/Departments'
import ProjectOverview from './pages/ProjectOverview'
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

function ProtectedRoute({ allowedRoles, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'Admin' ? '/admin' : '/employee'} replace />
  }
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <WorkspaceProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<ProtectedRoute allowedRoles={['Admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/departments" element={<ProtectedRoute allowedRoles={['Admin']}><Departments /></ProtectedRoute>} />
          <Route path="/admin/project-overview" element={<ProtectedRoute allowedRoles={['Admin']}><ProjectOverview /></ProtectedRoute>} />
          <Route path="/admin/departments/:deptId" element={<ProtectedRoute allowedRoles={['Admin']}><DepartmentView /></ProtectedRoute>} />
          <Route path="/admin/projects/:projectId" element={<ProtectedRoute allowedRoles={['Admin']}><ProjectView /></ProtectedRoute>} />
          <Route path="/admin/employees" element={<ProtectedRoute allowedRoles={['Admin']}><Employees /></ProtectedRoute>} />
          <Route path="/admin/raci" element={<ProtectedRoute allowedRoles={['Admin']}><RaciMatrix /></ProtectedRoute>} />
          <Route path="/admin/tasks" element={<ProtectedRoute allowedRoles={['Admin']}><Tasks /></ProtectedRoute>} />
          <Route path="/employee" element={<ProtectedRoute allowedRoles={['Employee']}><EmployeeDashboard /></ProtectedRoute>} />
          <Route path="/employee/home" element={<ProtectedRoute allowedRoles={['Employee']}><EmployeeHome /></ProtectedRoute>} />
          <Route path="/employee/departments/:deptId" element={<ProtectedRoute allowedRoles={['Employee']}><EmployeeDepartment /></ProtectedRoute>} />
          <Route path="/employee/projects/:projectId" element={<ProtectedRoute allowedRoles={['Employee']}><EmployeeProjectView /></ProtectedRoute>} />
          <Route path="/employee/today" element={<ProtectedRoute allowedRoles={['Employee']}><EmployeeTodayTasks /></ProtectedRoute>} />
          <Route path="/employee/raci-guide" element={<ProtectedRoute allowedRoles={['Employee']}><RaciGuide /></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </WorkspaceProvider>
    </AuthProvider>
  )
}
