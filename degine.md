<!-- 
---

## 🎯 Project Title

Internal Project Management Tool (Department-Based + RACI Integrated)

---

## 🧠 Objective

Build a clean SaaS-level frontend for an internal office Project Management Tool with:

* Admin Dashboard
* Employee Dashboard
* Department-based project structure
* RACI integrated clearly
* Project → Task → Daily tracking flow
* No backend yet (use mock data)

This is MVP Phase 1 (Frontend Only).

---

# 🛠 Tech Stack

* React (Vite or Next.js)
* TailwindCSS
* React Router
* Mock JSON data
* Component-based architecture

---

# 🎨 Design Style

* Minimal SaaS
* Clean professional UI
* Light neutral theme
* Card-based layout
* Soft shadow
* Rounded corners
* Not bulky
* Proper spacing
* Modern typography

---

# 📁 Core Structure

```
src/
 ├── components/
 │    ├── layout/
 │    ├── dashboard/
 │    ├── departments/
 │    ├── projects/
 │    ├── tasks/
 │    ├── raci/
 │
 ├── pages/
 │    ├── Login.jsx
 │    ├── AdminDashboard.jsx
 │    ├── EmployeeDashboard.jsx
 │    ├── DepartmentView.jsx
 │    ├── ProjectView.jsx
 │
 ├── data/mockData.js
```

---

# 🔐 1️⃣ Login Page

* Email
* Password
* Role selector (Admin / Employee)
* Login button
* Navigate based on role

---

# 🧑‍💼 2️⃣ Admin Dashboard

## Layout:

Sidebar:

* Dashboard
* Departments
* Projects
* Tasks
* RACI Matrix
* Employees
* Logout

---

## Admin Main Sections:

### 🔹 KPI Cards

* Total Departments
* Total Projects
* Active Tasks
* Completed Today

---

### 🔹 Department Management Section

Departments example:

* Digital Marketing
* Software Development
* Procurement

Each department card:

* Department name
* Number of projects
* Button → View Projects

---

### 🔹 Project Inside Department (Admin View)

When clicking department:

Show list of projects under it.

Each Project Card:

* Project Name
* Status
* Progress Bar
* View Button

---

### 🔹 Task View (Admin)

Columns:

* Task Name
* Assigned Department
* Assigned Employee
* Priority
* Due Date
* Status
* RACI Button

---

### 🔹 RACI Detail Modal (IMPORTANT)

When clicking RACI button:

Show structured layout:

Responsible: [Name]
Accountable: [Name]
Consulted: [Name(s)]
Informed: [Name(s)]

Make it clean and readable. -->

---

# 👨‍💻 3️⃣ Employee Dashboard (Department-Based)

This must be very user-friendly.

---

## Layout:

Sidebar:

* My Department
* My Projects
* Today’s Tasks
* Daily Update
* RACI Guide
* Logout

---

## 🔹 First Screen – Department Selection

Employee sees:

“Your Department”

Example:

* Digital Marketing
* Software Development
* Procurement

Click Department → Navigate to Projects inside that department.

---

## 🔹 Projects View (Employee)

When employee clicks department:

Show all projects assigned to that department.

Each Project Card:

* Project Name
* Short Description
* Status
* View Button

---

## 🔹 Inside Project → Today’s Tasks View

When clicking project:

Show:

### Section 1: Today’s Tasks (Highlighted)

* Task Name
* Due Today Badge
* Status
* Mark Complete Button

---

### Section 2: All Assigned Tasks

* Task Name
* Due Date
* Priority
* Status Badge
* View RACI Button

---

# 🗂 RACI Integration (Important Part)

When employee clicks "View RACI":

Open clean modal showing:

## RACI Explanation Section (Top)

Short introduction:

R – Responsible → Person who executes task
A – Accountable → Person who owns final result
C – Consulted → Person who gives input
I – Informed → Person who must be updated

Below that:

Task RACI Assignment

Responsible: John
Accountable: Admin
Consulted: Marketing Head
Informed: CEO

---

# 📝 Daily Update Panel (Inside Project)

Employee can:

* Write what completed today
* Mention blockers
* Submit button (UI only)

---

# 🎯 UX Rules

* Simple navigation
* Breadcrumb navigation (Department → Project → Task)
* No clutter
* Clear hierarchy
* Smooth transitions
* Mobile responsive

---

# 📊 Mock Data Structure Example

```js
departments: [
  {
    id: 1,
    name: "Digital Marketing",
    projects: [...]
  }
]
```

Include:

* Departments
* Projects
* Tasks
* RACI fields
* Employee mapping

---

# 🚀 Expected Final Output

Frontend with:

* Admin Dashboard
* Employee Dashboard
* Department structure
* Project navigation
* Today’s task highlight
* RACI full explanation + assignment
* Clean SaaS UI

---

Now this is properly aligned with your real office structure.

---

Next step after frontend:

We build:

* Database schema
* Role-based API
* RACI model structure
* Department-based filtering
* Auth system
* Real-time task update

---


