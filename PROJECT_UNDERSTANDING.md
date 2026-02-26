# PM Tool - Project Understanding

## What this project is
This project is an internal **Project Management Tool** for teams that work across multiple departments. It supports two main user views:
- **Admin view**: manages departments, projects, tasks, employee lists, and RACI mapping.
- **Employee view**: sees assigned work, today’s tasks, project progress, and reports blockers.

The frontend is built with **React + Vite + TailwindCSS**, and it connects to a lightweight backend built with **Node.js/Express + LowDB**.

## Main purpose
The system helps organizations:
- Plan and track project execution by department.
- Assign tasks to employees with due dates and priorities.
- Clarify ownership using a **RACI matrix** (Responsible, Accountable, Consulted, Informed).
- Monitor completion vs blocked work from a central admin dashboard.
- Generate roadmap tasks using AI for new projects.

## Key features found in code
- Role-based entry flow from login (`Admin` or `Employee`).
- Department and project drill-down pages.
- Task lifecycle actions:
  - Create task
  - Resolve task
  - Report issue/blocker
- Central reports list for blockers/issues.
- AI endpoint to generate project roadmap tasks:
  - `POST /api/ai/generate-roadmap`
- Workspace synchronization API:
  - `GET /api/workspace`
  - `POST /api/projects`
  - `POST /api/tasks`
  - `POST /api/tasks/resolve`
  - `POST /api/tasks/report-issue`

## Typical usage in a company
1. Admin creates a project under a department.
2. Admin creates tasks and assigns employees.
3. Employees update daily status by completing tasks or reporting blockers.
4. Admin monitors progress and issue reports across departments.
5. For new project planning, admin can use AI roadmap generation to get an initial task breakdown.

## Current architecture snapshot
- **Frontend**: React SPA, route-based screens for admin and employee workflows.
- **State handling**: Context API (`AuthContext`, `WorkspaceContext`).
- **Backend storage**: LowDB JSON file (simple local persistence).
- **AI integration**: OpenAI chat completion call in backend for roadmap task generation.

## Where this project is most useful
- Small to medium teams that need a lightweight internal PM system.
- Organizations that want simple visibility into cross-department task ownership.
- Teams introducing RACI discipline without adopting a heavy enterprise PM suite.

## Notes
- The app is already wired to a backend API (`http://localhost:5000/api`).
- Authentication is currently basic role selection in UI (not full production auth).
- Data persistence is file-based (good for MVP/prototype, not ideal for large-scale production).
