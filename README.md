# 🏢 Internal Project Management Tool (PM Tool)

A high-fidelity SaaS-style project management application designed for department-based tracking with integrated **RACI Matrix** support.

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

## 🚀 Key Features

- **Admin Dashboard**: Overview of all departments, projects, and task health.
- **Employee Dashboard**: Streamlined view for daily tasks, project progress, and department updates.
- **Department-Based structure**: Logic organized by functional units (e.g., Software Development, Digital Marketing, Procurement).
- **Integrated RACI Matrix**: Clear role definitions (Responsible, Accountable, Consulted, Informed) for every project and task.
- **Daily Progress Tracking**: Simple interface for employees to update status and report blockers.

## 🛠 Tech Stack

- **Frontend**: React.js with Vite
- **Styling**: TailwindCSS for modern, responsive design
- **State Management**: React Hooks & Context API (Mock Data for MVP)
- **Routing**: React Router DOM

## 📂 Project Structure

```text
backend/
 ├── server.js         # Express API server
 ├── db.json           # Local JSON database
 └── package.json      # Backend dependencies/scripts

frontend/
 ├── src/
 │   ├── components/   # Reusable UI components (modals, layout, etc.)
 │   ├── pages/        # Main screen views (Admin, Employee, Project, etc.)
 │   └── App.jsx       # Main application entry and routing
 ├── public/           # Static assets
 ├── package.json      # Frontend dependencies/scripts
 └── vite.config.js    # Vite configuration
```

## 🚥 Getting Started

### Prerequisites
- Node.js (v16+)
- npm or yarn

### Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/Yashu990/Pm-Tool.git
    cd Pm-Tool
    ```

2.  **Install frontend dependencies**:
    ```bash
    cd frontend
    npm install
    ```

3.  **Run frontend development server**:
    ```bash
    npm run dev
    ```

4.  **Run backend server (new terminal)**:
    ```bash
    cd backend
    npm install
    npm run dev
    ```

## 🎯 RACI Model Overview

The tool enforces the RACI standard to ensure clear communication:
- **R (Responsible)**: Who is doing the work.
- **A (Accountable)**: Who owns the result/decision.
- **C (Consulted)**: Who provides expert input.
- **I (Informed)**: Who needs to be kept in the loop.

---

*This is Phase 1 (Frontend MVP). Backend integration with PostgreSQL and Auth system is planned for Phase 2.*
