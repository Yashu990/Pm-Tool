# PM Tool Test Cases

Date verified: February 17, 2026

## 1) Automated API Smoke Tests

Command:

```bash
cd backend
npm run smoke:test
```

Coverage in automated suite (`backend/scripts/api-smoke-test.js`):

1. Health endpoint returns 200.
2. Public employee directory endpoint returns 200.
3. Workspace endpoint rejects missing JWT with 401.
4. Admin login rejects invalid password with 401.
5. Admin login success returns JWT + user.
6. Workspace endpoint accepts valid admin JWT.
7. Procurement department exists in workspace payload.
8. Admin can create employee (200).
9. Employee onboarding without password is blocked (400).
10. Duplicate employee email is blocked (409).
11. Admin can create project (200).
12. Duplicate project name in same department is blocked (409).
13. Admin can create task (200).
14. Duplicate task (same project + name + dueDate) is blocked (409).
15. Employee login success returns JWT + user.
16. Employee cannot call admin-only create-employee endpoint (403).
17. Employee can resolve own task (200).
18. Employee cannot resolve another employee's task (403).

Expected result:
- Smoke summary shows `Failed: 0`.
- The runner restores `backend/db.json` at the end (no permanent test data).

## 2) Manual UI Flow Test Cases

These should be run in browser after starting frontend and backend.

### Auth and Role Navigation

1. Admin login
- Steps: Open `/login` -> select `Admin` -> enter valid admin password -> Continue.
- Expected: Redirect to `/admin`.

2. Employee login
- Steps: Open `/login` -> select `Employee` -> choose employee from dropdown -> enter password -> Continue.
- Expected: Redirect to `/employee/departments/:deptId` of selected employee.

3. Route guard (not logged in)
- Steps: Directly open `/admin` or `/employee`.
- Expected: Redirect to `/login`.

4. Route guard (wrong role)
- Steps: Login as employee -> open `/admin`.
- Expected: Redirect to `/employee`.

### Duplicate Protection

5. Duplicate employee email
- Steps: Admin -> Employees -> Onboard with existing email.
- Expected: Error shown in modal, employee not created.

6. Missing employee password on onboarding
- Steps: Admin -> Employees -> Onboard employee without password.
- Expected: Validation error shown, employee not created.

7. Duplicate project
- Steps: Admin -> Create project in same department with existing name (or code).
- Expected: API error shown, project not created.

8. Duplicate task
- Steps: Admin -> Create task in same project with same task name and same due date.
- Expected: API error shown, task not created.

### Department Access Control

9. Cross-department access denied
- Steps: Login as employee from department A -> manually open `/employee/departments/B`.
- Expected: Restricted Access screen.

10. Procurement onboarding and access
- Steps: Admin onboard employee with department `Procurement` -> logout -> login as that employee.
- Expected: Lands in Procurement department dashboard.

### Session

11. Logout clears session
- Steps: Login -> click Logout -> refresh.
- Expected: User returns to login and protected routes stay blocked.
