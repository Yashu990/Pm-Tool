const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const OpenAI = require('openai');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');
const crypto = require('crypto');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'replace-this-demo-secret';
const JWT_EXPIRES_IN_SECONDS = parseInt(process.env.JWT_EXPIRES_IN_SECONDS || '28800', 10);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const EMPLOYEE_PASSWORD = process.env.EMPLOYEE_PASSWORD || 'password';

// Database Setup
const adapter = new FileSync(path.join(__dirname, 'db.json'));
const db = low(adapter);

app.use(cors());
app.use(express.json());

function base64UrlEncode(input) {
    return Buffer.from(input).toString('base64url');
}

function signToken(payload) {
    const now = Math.floor(Date.now() / 1000);
    const fullPayload = {
        ...payload,
        iat: now,
        exp: now + JWT_EXPIRES_IN_SECONDS,
    };

    const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const body = base64UrlEncode(JSON.stringify(fullPayload));
    const signature = crypto
        .createHmac('sha256', JWT_SECRET)
        .update(`${header}.${body}`)
        .digest('base64url');

    return `${header}.${body}.${signature}`;
}

function verifyToken(token) {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) throw new Error('Invalid token format');

    const [header, body, signature] = parts;
    const expected = crypto
        .createHmac('sha256', JWT_SECRET)
        .update(`${header}.${body}`)
        .digest('base64url');

    if (signature !== expected) throw new Error('Invalid token signature');

    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) throw new Error('Token expired');

    return payload;
}

function authRequired(req, res, next) {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Missing bearer token' });
    }

    try {
        const token = authHeader.slice(7);
        req.auth = verifyToken(token);
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
}

function adminOnly(req, res, next) {
    if (req.auth?.role !== 'Admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }
    next();
}

function normalizeText(value) {
    return String(value || '').trim().toLowerCase();
}

function isoDate(date) {
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return null;
    return d.toISOString().slice(0, 10);
}

function addDays(date, days) {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
}

function nowIso() {
    return new Date().toISOString();
}

function buildTaskTemplatesByDepartment(departmentName) {
    const name = normalizeText(departmentName);

    if (name.includes('digital')) {
        return [
            { name: 'Define campaign strategy and content pillars', priority: 'High', roleHints: ['lead', 'strategist', 'marketing', 'manager'] },
            { name: 'Create cross-channel content calendar', priority: 'Medium', roleHints: ['content', 'social', 'strategist'] },
            { name: 'Launch paid and organic channel execution plan', priority: 'High', roleHints: ['performance', 'social', 'marketing'] },
            { name: 'Set up campaign tracking and KPI dashboard', priority: 'Medium', roleHints: ['analytics', 'seo', 'marketing'] },
            { name: 'Publish weekly optimization and insights report', priority: 'Low', roleHints: ['analyst', 'manager', 'content'] },
        ];
    }

    if (name.includes('embedded')) {
        return [
            { name: 'Finalize hardware and firmware requirements', priority: 'High', roleHints: ['lead', 'firmware', 'hardware', 'embedded'] },
            { name: 'Implement core firmware control modules', priority: 'High', roleHints: ['firmware', 'embedded', 'developer'] },
            { name: 'Integrate device interfaces and communication protocols', priority: 'Medium', roleHints: ['hardware', 'embedded', 'engineer'] },
            { name: 'Execute lab validation and reliability tests', priority: 'Medium', roleHints: ['test', 'qa', 'validation'] },
            { name: 'Prepare release checklist and deployment handoff', priority: 'Low', roleHints: ['lead', 'engineer', 'manager'] },
        ];
    }

    if (name.includes('procurement')) {
        return [
            { name: 'Finalize requirement matrix and sourcing categories', priority: 'High', roleHints: ['manager', 'sourcing', 'procurement'] },
            { name: 'Shortlist vendors and issue RFQ package', priority: 'High', roleHints: ['vendor', 'sourcing', 'specialist'] },
            { name: 'Evaluate supplier proposals and risk profile', priority: 'Medium', roleHints: ['analyst', 'procurement', 'manager'] },
            { name: 'Negotiate pricing terms and contract clauses', priority: 'High', roleHints: ['manager', 'vendor', 'specialist'] },
            { name: 'Publish approval summary and PO execution plan', priority: 'Low', roleHints: ['analyst', 'manager', 'procurement'] },
        ];
    }

    // Default to software task templates.
    return [
        { name: 'Finalize technical scope and architecture blueprint', priority: 'High', roleHints: ['lead', 'architect', 'backend', 'frontend'] },
        { name: 'Implement core feature modules and APIs', priority: 'High', roleHints: ['backend', 'developer', 'engineer'] },
        { name: 'Build UI integration and workflow validation', priority: 'Medium', roleHints: ['frontend', 'ui', 'developer'] },
        { name: 'Execute QA regression and bug triage', priority: 'Medium', roleHints: ['qa', 'test', 'engineer'] },
        { name: 'Prepare release readiness and deployment checklist', priority: 'Low', roleHints: ['devops', 'lead', 'engineer'] },
    ];
}

function buildCurrentLoadMap() {
    const map = {};
    const departments = db.get('departments').value() || [];
    for (const d of departments) {
        for (const p of d.projects || []) {
            for (const t of p.tasks || []) {
                if (!t?.assignedEmployeeId) continue;
                const status = normalizeText(t.status);
                if (status === 'completed') continue;
                map[t.assignedEmployeeId] = (map[t.assignedEmployeeId] || 0) + 1;
            }
        }
    }
    return map;
}

function scoreEmployeeForTask(employee, template, loadMap, ownerId) {
    const roleText = normalizeText(`${employee.role || ''} ${employee.jobTitle || ''}`);
    const skillsText = normalizeText(Array.isArray(employee.skills) ? employee.skills.join(' ') : '');
    const seniorityText = normalizeText(employee.seniority);
    const hints = Array.isArray(template.roleHints) ? template.roleHints : [];

    const roleMatches = hints.reduce((acc, hint) => acc + (roleText.includes(normalizeText(hint)) ? 1 : 0), 0);
    const skillMatches = hints.reduce((acc, hint) => acc + (skillsText.includes(normalizeText(hint)) ? 1 : 0), 0);
    const load = loadMap[employee.id] || 0;

    const isSenior = seniorityText.includes('senior') || seniorityText.includes('lead') || roleText.includes('lead') || roleText.includes('manager');
    const seniorityBonus = template.priority === 'High' && isSenior ? 2 : 0;
    const ownerBonus = ownerId && Number(employee.id) === Number(ownerId) ? 1 : 0;

    return (roleMatches * 4) + (skillMatches * 2) + seniorityBonus + ownerBonus - (load * 1.5);
}

function autoGenerateTasksForProject({ department, project, ownerEmployeeId }) {
    const deptEmployees = (db.get('employees').value() || []).filter(e =>
        Number(e.departmentId) === Number(department.id) && normalizeText(e.status || 'active') !== 'inactive'
    );
    const templates = buildTaskTemplatesByDepartment(department.name);
    const loadMap = buildCurrentLoadMap();

    const start = isoDate(project.startDate) || isoDate(new Date());
    const deadline = isoDate(project.deadline) || isoDate(addDays(new Date(), 28));
    const startDate = new Date(start);
    const deadlineDate = new Date(deadline);
    const totalGapDays = Math.max(5, Math.ceil((deadlineDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));

    return templates.map((template, index) => {
        const ratio = (index + 1) / (templates.length + 1);
        const dueDays = Math.max(1, Math.round(totalGapDays * ratio));
        const dueDate = isoDate(addDays(startDate, dueDays)) || deadline;

        let assigned = null;
        if (deptEmployees.length > 0) {
            assigned = [...deptEmployees]
                .sort((a, b) => {
                    const aScore = scoreEmployeeForTask(a, template, loadMap, ownerEmployeeId);
                    const bScore = scoreEmployeeForTask(b, template, loadMap, ownerEmployeeId);
                    if (bScore !== aScore) return bScore - aScore;
                    return (loadMap[a.id] || 0) - (loadMap[b.id] || 0);
                })[0];
        }

        if (assigned) {
            loadMap[assigned.id] = (loadMap[assigned.id] || 0) + 1;
        }

        const consulted = deptEmployees
            .filter(e => !assigned || Number(e.id) !== Number(assigned.id))
            .slice(0, 2)
            .map(e => e.name);

        return {
            id: Date.now() + index + 1,
            name: template.name,
            assignedEmployeeId: assigned ? Number(assigned.id) : null,
            dueDate,
            priority: template.priority,
            status: 'Open',
            raci: {
                R: assigned ? assigned.name : 'Unassigned',
                A: assigned ? assigned.name : 'Manager',
                C: consulted,
                I: []
            },
            issue: null
        };
    });
}

// --- ROUTES ---

app.get('/api/health', (req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/auth/employees', (req, res) => {
    const employees = (db.get('employees').value() || [])
        .filter(e => (e.status || 'Active') !== 'Inactive')
        .map(e => ({
            id: e.id,
            name: e.name,
            role: e.role,
            departmentId: e.departmentId,
        }));
    res.json({ employees });
});

app.post('/api/auth/login', (req, res) => {
    const { role, employeeId, password } = req.body || {};

    if (role === 'Admin') {
        if (!password || password !== ADMIN_PASSWORD) {
            return res.status(401).json({ error: 'Invalid admin credentials' });
        }

        const user = { role: 'Admin', id: null, name: 'Administrator' };
        const token = signToken({ role: 'Admin', id: null });
        return res.json({ token, user });
    }

    if (role === 'Employee') {
        const id = parseInt(employeeId);
        if (!id || !password) {
            return res.status(400).json({ error: 'employeeId and password are required' });
        }

        const employee = db.get('employees').find({ id }).value();
        if (!employee) {
            return res.status(401).json({ error: 'Employee account not found' });
        }
        if ((employee.status || 'Active') === 'Inactive') {
            return res.status(403).json({ error: 'Employee account is inactive' });
        }

        const expectedPassword = employee.password || EMPLOYEE_PASSWORD;
        if (password !== expectedPassword) {
            return res.status(401).json({ error: 'Invalid employee credentials' });
        }

        const user = {
            role: 'Employee',
            id: employee.id,
            name: employee.name,
            departmentId: employee.departmentId,
        };
        const token = signToken({
            role: 'Employee',
            id: employee.id,
            departmentId: employee.departmentId,
        });
        return res.json({ token, user });
    }

    return res.status(400).json({ error: 'Invalid role. Use Admin or Employee' });
});

// Get all workspace data
app.get('/api/workspace', authRequired, (req, res) => {
    res.json(db.value());
});

// Create Project
app.post('/api/projects', authRequired, adminOnly, (req, res) => {
    const {
        departmentId,
        name,
        projectCode,
        description,
        ownerEmployeeId,
        sponsor,
        startDate,
        deadline,
        priority,
        riskLevel,
        budget,
        estimatedHours,
        stakeholders,
        successCriteria,
        dependencies,
        notes,
        status,
        tasks,
        autoAssign
    } = req.body;

    if (!departmentId || !name || !description) {
        return res.status(400).json({ error: 'departmentId, name and description are required' });
    }
    const deptId = parseInt(departmentId);
    const department = db.get('departments').find({ id: deptId }).value();
    if (!department) {
        return res.status(404).json({ error: 'Department not found' });
    }

    const normalizedName = String(name).trim().toLowerCase();
    const normalizedCode = String(projectCode || '').trim().toLowerCase();
    const duplicate = (department.projects || []).find(p => {
        const sameName = String(p.name || '').trim().toLowerCase() === normalizedName;
        const sameCode = normalizedCode && String(p.projectCode || '').trim().toLowerCase() === normalizedCode;
        return sameName || sameCode;
    });
    if (duplicate) {
        return res.status(409).json({ error: 'Duplicate project name or code in this department' });
    }

    const newProject = {
        id: Date.now(),
        name,
        projectCode: projectCode || '',
        description,
        ownerEmployeeId: ownerEmployeeId ? parseInt(ownerEmployeeId) : null,
        sponsor: sponsor || '',
        startDate: startDate || null,
        deadline: deadline || null,
        priority: priority || 'Medium',
        riskLevel: riskLevel || 'Medium',
        budget: typeof budget === 'number' ? budget : null,
        estimatedHours: typeof estimatedHours === 'number' ? estimatedHours : null,
        stakeholders: Array.isArray(stakeholders) ? stakeholders : [],
        successCriteria: successCriteria || '',
        dependencies: dependencies || '',
        notes: notes || '',
        status: status || 'Planned',
        createdAt: nowIso(),
        updatedAt: nowIso(),
        tasks: []
    };

    // Automatic distribution: generate and assign tasks by department team logic.
    if (Array.isArray(tasks) && tasks.length > 0) {
        const deptEmployees = (db.get('employees').value() || []).filter(e => Number(e.departmentId) === Number(deptId));
        newProject.tasks = tasks.map((task, index) => {
            const assignedById = deptEmployees.find(e => Number(e.id) === Number(task.assignedEmployeeId));
            const assignedByName = !assignedById
                ? deptEmployees.find(e => normalizeText(e.name) === normalizeText(task.assignedEmployeeName))
                : null;
            const assigned = assignedById || assignedByName || null;
            return {
                id: Date.now() + index + 1,
                name: task.name,
                assignedEmployeeId: assigned ? Number(assigned.id) : null,
                dueDate: isoDate(task.dueDate) || newProject.deadline,
                priority: task.priority || 'Medium',
                status: 'Open',
                raci: task.raci || {
                    R: assigned ? assigned.name : 'Unassigned',
                    A: assigned ? assigned.name : 'Manager',
                    C: [],
                    I: []
                },
                issue: null
            };
        });
    } else if (autoAssign !== false) {
        newProject.tasks = autoGenerateTasksForProject({
            department,
            project: newProject,
            ownerEmployeeId: newProject.ownerEmployeeId
        });
    }

    db.get('departments')
        .find({ id: deptId })
        .get('projects')
        .push(newProject)
        .write();

    res.json({ ...newProject, autoAssigned: !Array.isArray(tasks) || tasks.length === 0 });
});

// Update Project
app.patch('/api/projects/:projectId', authRequired, adminOnly, (req, res) => {
    const projectId = parseInt(req.params.projectId, 10);
    if (!projectId) {
        return res.status(400).json({ error: 'Invalid projectId' });
    }

    const updates = req.body || {};
    const allowedFields = [
        'name',
        'description',
        'ownerEmployeeId',
        'status',
        'priority',
        'riskLevel',
        'startDate',
        'deadline',
        'sponsor',
        'notes',
        'successCriteria',
        'dependencies'
    ];

    const depts = db.get('departments').value() || [];
    let foundProject = null;

    for (const dept of depts) {
        const project = (dept.projects || []).find(p => Number(p.id) === Number(projectId));
        if (project) {
            foundProject = project;
            break;
        }
    }

    if (!foundProject) {
        return res.status(404).json({ error: 'Project not found' });
    }

    for (const field of allowedFields) {
        if (!(field in updates)) continue;

        if (field === 'ownerEmployeeId') {
            foundProject.ownerEmployeeId = updates.ownerEmployeeId ? parseInt(updates.ownerEmployeeId, 10) : null;
            continue;
        }

        if ((field === 'name' || field === 'description') && !String(updates[field] || '').trim()) {
            return res.status(400).json({ error: `${field} cannot be empty` });
        }

        foundProject[field] = updates[field];
    }

    foundProject.updatedAt = nowIso();
    db.write();
    return res.json(foundProject);
});

// Create Employee
app.post('/api/employees', authRequired, adminOnly, (req, res) => {
    const {
        name,
        email,
        departmentId,
        role,
        password,
        jobTitle,
        employmentType,
        seniority,
        phone,
        location,
        startDate,
        skills,
        accessLevel,
        status
    } = req.body;

    if (!name || !email || !departmentId || !role || !password) {
        return res.status(400).json({ error: 'name, email, departmentId, role and password are required' });
    }
    if (String(password).length < 6) {
        return res.status(400).json({ error: 'password must be at least 6 characters' });
    }

    const existing = db
        .get('employees')
        .find(e => String(e.email).toLowerCase() === String(email).toLowerCase())
        .value();

    if (existing) {
        return res.status(409).json({ error: 'Email already exists' });
    }
    const duplicateByNameAndDepartment = db
        .get('employees')
        .find(e =>
            String(e.name).trim().toLowerCase() === String(name).trim().toLowerCase() &&
            String(e.departmentId) === String(departmentId)
        )
        .value();
    if (duplicateByNameAndDepartment) {
        return res.status(409).json({ error: 'Employee with this name already exists in the selected department' });
    }

    const newEmployee = {
        id: Date.now(),
        name,
        email,
        departmentId: parseInt(departmentId),
        role,
        password: String(password),
        jobTitle: jobTitle || '',
        employmentType: employmentType || 'Full-Time',
        seniority: seniority || 'Mid',
        phone: phone || '',
        location: location || '',
        startDate: startDate || null,
        skills: Array.isArray(skills) ? skills : [],
        accessLevel: accessLevel || 'Employee',
        status: status || 'Active'
    };

    db.get('employees').push(newEmployee).write();
    res.json(newEmployee);
});

// Create Task
app.post('/api/tasks', authRequired, adminOnly, (req, res) => {
    const { projectId, name, assignedEmployeeId, dueDate, priority } = req.body;
    if (!projectId || !name || !assignedEmployeeId || !dueDate || !priority) {
        return res.status(400).json({ error: 'projectId, name, assignedEmployeeId, dueDate and priority are required' });
    }

    const emp = db.get('employees').find({ id: parseInt(assignedEmployeeId) }).value();
    if (!emp) {
        return res.status(404).json({ error: 'Assigned employee not found' });
    }

    const newTask = {
        id: Date.now(),
        name,
        assignedEmployeeId: parseInt(assignedEmployeeId),
        dueDate,
        priority,
        status: 'Open',
        raci: {
            R: emp?.name || 'Unassigned',
            A: 'Manager',
            C: [],
            I: []
        },
        issue: null
    };

    // Find department that has this project
    const depts = db.get('departments').value();
    let targetProject = null;
    let targetDeptId = null;

    for (const d of depts) {
        const p = d.projects.find(proj => proj.id === parseInt(projectId));
        if (p) {
            targetProject = p;
            targetDeptId = d.id;
            break;
        }
    }

    if (targetProject) {
        const duplicateTask = (targetProject.tasks || []).find(task =>
            String(task.name || '').trim().toLowerCase() === String(name).trim().toLowerCase() &&
            String(task.dueDate || '') === String(dueDate || '')
        );
        if (duplicateTask) {
            return res.status(409).json({ error: 'Duplicate task detected in this project for the same due date' });
        }

        db.get('departments')
            .find({ id: targetDeptId })
            .get('projects')
            .find({ id: parseInt(projectId) })
            .get('tasks')
            .push(newTask)
            .write();
        targetProject.updatedAt = nowIso();
        db.write();
        res.json(newTask);
    } else {
        res.status(404).json({ error: 'Project not found' });
    }
});

// Resolve Task
app.post('/api/tasks/resolve', authRequired, (req, res) => {
    const { taskId } = req.body;

    const depts = db.get('departments').value();
    let found = false;

    for (const d of depts) {
        for (const p of d.projects) {
            const t = p.tasks.find(task => task.id === parseInt(taskId));
            if (t) {
                if (req.auth.role === 'Employee' && parseInt(t.assignedEmployeeId) !== parseInt(req.auth.id)) {
                    return res.status(403).json({ error: 'You can only resolve your own tasks' });
                }
                t.status = 'Completed';
                t.issue = null; // Clear any existing issue if completed
                p.updatedAt = nowIso();
                found = true;
                break;
            }
        }
        if (found) break;
    }

    if (found) {
        db.write();
        res.json({ success: true });
    } else {
        res.status(404).json({ error: 'Task not found' });
    }
});

// Report Task Issue (Not Done)
app.post('/api/tasks/report-issue', authRequired, (req, res) => {
    const { taskId, reason, employeeId } = req.body;

    const depts = db.get('departments').value();
    let foundTask = null;

    for (const d of depts) {
        for (const p of d.projects) {
            const t = p.tasks.find(task => task.id === parseInt(taskId));
            if (t) {
                if (req.auth.role === 'Employee' && parseInt(t.assignedEmployeeId) !== parseInt(req.auth.id)) {
                    return res.status(403).json({ error: 'You can only report issues on your own tasks' });
                }
                t.status = 'Blocked';
                t.issue = reason;
                p.updatedAt = nowIso();
                foundTask = t;
                break;
            }
        }
        if (foundTask) break;
    }

    if (foundTask) {
        // Log to central reports for admin
        const report = {
            id: Date.now(),
            taskId: parseInt(taskId),
            taskName: foundTask.name,
            reason,
            timestamp: new Date().toISOString(),
            employeeId: req.auth.role === 'Employee' ? parseInt(req.auth.id) : parseInt(employeeId)
        };
        db.get('reports').push(report).write();
        res.json({ success: true });
    } else {
        res.status(404).json({ error: 'Task not found' });
    }
});

// AI ROADMAP GENERATION
app.post('/api/ai/generate-roadmap', authRequired, adminOnly, async (req, res) => {
    const { projectName, description, deadline, departmentId } = req.body;
    const effectiveDeadline = deadline || isoDate(addDays(new Date(), 28));

    const dept = db.get('departments').find({ id: parseInt(departmentId) }).value();
    const staff = db.get('employees').filter({ departmentId: parseInt(departmentId) }).value();
    if (!dept) {
        return res.status(404).json({ error: 'Department not found' });
    }

    const buildLocalRoadmap = () => {
        const localTasks = autoGenerateTasksForProject({
            department: dept,
            project: {
                name: projectName,
                description,
                startDate: isoDate(new Date()),
                deadline: effectiveDeadline
            },
            ownerEmployeeId: null
        });

        return localTasks.map(task => {
            const assigned = staff.find(s => Number(s.id) === Number(task.assignedEmployeeId));
            return {
                name: task.name,
                dueDate: task.dueDate,
                priority: task.priority,
                assignedEmployeeName: assigned?.name || task.raci?.R || 'Unassigned'
            };
        });
    };

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.includes('ENTER_YOUR_KEY')) {
        return res.json({ tasks: buildLocalRoadmap(), source: 'local-fallback' });
    }

    try {
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });

        const sectorName = dept.name.includes('Embedded') ? 'Embedded Systems' :
            dept.name.includes('Digital') ? 'Digital Operations' : 'Enterprise Software';

        const prompt = `
      You are a Senior Project Manager at Brainwave Technologies. 
      Generate a professional roadmap for a project in the ${sectorName} sector.
      
      Project: "${projectName}"
      Sector Logic: ${sectorName} Focus
      Description: "${description}"
      Deadline: ${effectiveDeadline}
      Available Personnel: ${staff.map(s => `${s.name} (${s.role})`).join(', ')}

      Rules:
      1. Output exactly a JSON object with a "tasks" key.
      2. Each task must have: "name", "dueDate", "priority" (High/Medium/Low), and "assignedEmployeeName".
      3. Distribute tasks logically based on the ${sectorName} domain.
      4. Assign tasks ONLY to names in the Available Personnel list. Use their specific roles to assign relevant tasks.
      5. Minimum 6 tasks, maximum 10.
      6. Return ONLY the JSON object.
    `;

        const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                { role: "system", content: "You are a professional PM assistant specialized in Electronic, Software and Digital projects. Return JSON only." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        const result = JSON.parse(response.choices[0].message.content);
        const tasks = result.tasks || result;

        res.json({ tasks });
    } catch (error) {
        console.error('AI Error:', error);
        res.json({ tasks: buildLocalRoadmap(), source: 'local-fallback' });
    }
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Enterprise Backend synchronized on port ${PORT}`);
    });
}

module.exports = { app };
