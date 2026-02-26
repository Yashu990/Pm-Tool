const { app } = require('../server');
const fs = require('fs');
const path = require('path');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

async function requestJson(baseUrl, pathname, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${pathname}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let json = null;
  try {
    json = await res.json();
  } catch (_) {
    json = null;
  }

  return { status: res.status, ok: res.ok, json };
}

async function run() {
  const dbPath = path.resolve(__dirname, '../db.json');
  const originalDb = fs.readFileSync(dbPath, 'utf8');

  const listener = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    listener.on('listening', resolve);
    listener.on('error', reject);
  });
  const { port } = listener.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const results = [];

  function record(name, pass, details) {
    results.push({ name, pass, details });
    const marker = pass ? 'PASS' : 'FAIL';
    console.log(`[${marker}] ${name}${details ? ` - ${details}` : ''}`);
  }

  try {
    const health = await requestJson(baseUrl, '/api/health');
    record('Health endpoint', health.status === 200, `status=${health.status}`);

    const employeesPublic = await requestJson(baseUrl, '/api/auth/employees');
    record('Public employee directory', employeesPublic.status === 200, `status=${employeesPublic.status}`);

    const wsNoToken = await requestJson(baseUrl, '/api/workspace');
    record('Workspace blocked without token', wsNoToken.status === 401, `status=${wsNoToken.status}`);

    const adminBad = await requestJson(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { role: 'Admin', password: 'wrong-password' },
    });
    record('Admin login rejects invalid password', adminBad.status === 401, `status=${adminBad.status}`);

    const adminLogin = await requestJson(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { role: 'Admin', password: ADMIN_PASSWORD },
    });
    const adminToken = adminLogin.json?.token;
    record('Admin login success', adminLogin.status === 200 && !!adminToken, `status=${adminLogin.status}`);

    const workspaceAdmin = await requestJson(baseUrl, '/api/workspace', { token: adminToken });
    const departments = workspaceAdmin.json?.departments || [];
    record('Workspace with admin token', workspaceAdmin.status === 200, `status=${workspaceAdmin.status}`);
    record('Procurement department present', departments.some(d => String(d.name).toLowerCase().includes('procurement')), `departments=${departments.length}`);

    const unique = Date.now();
    const primaryEmployeePassword = `Emp${unique}A!`;
    const employeeWithoutPassword = await requestJson(baseUrl, '/api/employees', {
      method: 'POST',
      token: adminToken,
      body: {
        name: `QA Missing Password ${unique}`,
        email: `qa.missing.password.${unique}@brainwave.com`,
        departmentId: 4,
        role: 'Procurement Analyst',
      },
    });
    record('Employee onboarding without password blocked', employeeWithoutPassword.status === 400, `status=${employeeWithoutPassword.status}`);

    const newEmployeePayload = {
      name: `QA Auto ${unique}`,
      email: `qa.auto.${unique}@brainwave.com`,
      departmentId: 4,
      role: 'Procurement Analyst',
      password: primaryEmployeePassword,
      accessLevel: 'Employee',
      status: 'Active',
    };

    const employeeCreate = await requestJson(baseUrl, '/api/employees', {
      method: 'POST',
      token: adminToken,
      body: newEmployeePayload,
    });
    const createdEmployeeId = employeeCreate.json?.id;
    record('Create employee (admin)', employeeCreate.status === 200 && !!createdEmployeeId, `status=${employeeCreate.status}`);

    const employeeDupEmail = await requestJson(baseUrl, '/api/employees', {
      method: 'POST',
      token: adminToken,
      body: { ...newEmployeePayload, name: `${newEmployeePayload.name} Dup` },
    });
    record('Duplicate employee email blocked', employeeDupEmail.status === 409, `status=${employeeDupEmail.status}`);

    const projectPayload = {
      departmentId: 4,
      name: `Auto Procurement Project ${unique}`,
      projectCode: `AUTO-${unique}`,
      description: 'Automated API verification project',
      deadline: '2026-12-31',
      priority: 'Medium',
    };

    const projectCreate = await requestJson(baseUrl, '/api/projects', {
      method: 'POST',
      token: adminToken,
      body: projectPayload,
    });
    const createdProjectId = projectCreate.json?.id;
    record('Create project (admin)', projectCreate.status === 200 && !!createdProjectId, `status=${projectCreate.status}`);

    const projectDup = await requestJson(baseUrl, '/api/projects', {
      method: 'POST',
      token: adminToken,
      body: { ...projectPayload, projectCode: `AUTO2-${unique}` },
    });
    record('Duplicate project name blocked', projectDup.status === 409, `status=${projectDup.status}`);

    const taskPayload = {
      projectId: createdProjectId,
      name: `Auto Task ${unique}`,
      assignedEmployeeId: createdEmployeeId,
      dueDate: '2026-11-15',
      priority: 'High',
    };

    const taskCreate = await requestJson(baseUrl, '/api/tasks', {
      method: 'POST',
      token: adminToken,
      body: taskPayload,
    });
    const createdTaskId = taskCreate.json?.id;
    record('Create task (admin)', taskCreate.status === 200 && !!createdTaskId, `status=${taskCreate.status}`);

    const taskDup = await requestJson(baseUrl, '/api/tasks', {
      method: 'POST',
      token: adminToken,
      body: taskPayload,
    });
    record('Duplicate task blocked', taskDup.status === 409, `status=${taskDup.status}`);

    const employeeLogin = await requestJson(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { role: 'Employee', employeeId: createdEmployeeId, password: primaryEmployeePassword },
    });
    const employeeToken = employeeLogin.json?.token;
    record('Employee login success', employeeLogin.status === 200 && !!employeeToken, `status=${employeeLogin.status}`);

    const employeeAdminEndpoint = await requestJson(baseUrl, '/api/employees', {
      method: 'POST',
      token: employeeToken,
      body: {
        name: `Unauthorized ${unique}`,
        email: `unauth.${unique}@brainwave.com`,
        departmentId: 4,
        role: 'Procurement Analyst',
      },
    });
    record('Employee blocked from admin endpoint', employeeAdminEndpoint.status === 403, `status=${employeeAdminEndpoint.status}`);

    const resolveOwn = await requestJson(baseUrl, '/api/tasks/resolve', {
      method: 'POST',
      token: employeeToken,
      body: { taskId: createdTaskId },
    });
    record('Employee resolves own task', resolveOwn.status === 200, `status=${resolveOwn.status}`);

    const secondaryEmployeePassword = `Emp${unique}B!`;
    const otherEmployeeCreate = await requestJson(baseUrl, '/api/employees', {
      method: 'POST',
      token: adminToken,
      body: {
        name: `QA Auto Secondary ${unique}`,
        email: `qa.auto.secondary.${unique}@brainwave.com`,
        departmentId: 4,
        role: 'Procurement Specialist',
        password: secondaryEmployeePassword,
        accessLevel: 'Employee',
        status: 'Active',
      },
    });
    const otherEmployeeId = otherEmployeeCreate.json?.id;
    record('Create secondary employee (admin)', otherEmployeeCreate.status === 200 && !!otherEmployeeId, `status=${otherEmployeeCreate.status}`);

    if (otherEmployeeId) {
      const otherLogin = await requestJson(baseUrl, '/api/auth/login', {
        method: 'POST',
        body: { role: 'Employee', employeeId: otherEmployeeId, password: secondaryEmployeePassword },
      });
      const otherToken = otherLogin.json?.token;
      const resolveOther = await requestJson(baseUrl, '/api/tasks/resolve', {
        method: 'POST',
        token: otherToken,
        body: { taskId: createdTaskId },
      });
      record('Employee blocked from resolving others task', resolveOther.status === 403, `status=${resolveOther.status}`);
    } else {
      record('Employee blocked from resolving others task', false, 'Could not create secondary employee');
    }

    const failed = results.filter(r => !r.pass);
    console.log('\n=== Smoke Test Summary ===');
    console.log(`Total: ${results.length}`);
    console.log(`Passed: ${results.length - failed.length}`);
    console.log(`Failed: ${failed.length}`);

    if (failed.length > 0) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(`Smoke test runner failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await new Promise(resolve => listener.close(resolve));
    fs.writeFileSync(dbPath, originalDb, 'utf8');
  }
}

run();
