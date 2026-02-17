const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const OpenAI = require('openai');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Database Setup
const adapter = new FileSync(path.join(__dirname, 'db.json'));
const db = low(adapter);

// OpenAI Setup
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

app.use(cors());
app.use(express.json());

// --- ROUTES ---

// Get all workspace data
app.get('/api/workspace', (req, res) => {
    res.json(db.value());
});

// Create Project
app.post('/api/projects', (req, res) => {
    const { departmentId, name, description, deadline } = req.body;
    const newProject = {
        id: Date.now(),
        name,
        description,
        deadline,
        status: 'Planned',
        tasks: []
    };

    db.get('departments')
        .find({ id: parseInt(departmentId) })
        .get('projects')
        .push(newProject)
        .write();

    res.json(newProject);
});

// Create Task
app.post('/api/tasks', (req, res) => {
    const { projectId, name, assignedEmployeeId, dueDate, priority } = req.body;
    const emp = db.get('employees').find({ id: parseInt(assignedEmployeeId) }).value();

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
        db.get('departments')
            .find({ id: targetDeptId })
            .get('projects')
            .find({ id: parseInt(projectId) })
            .get('tasks')
            .push(newTask)
            .write();
        res.json(newTask);
    } else {
        res.status(404).json({ error: 'Project not found' });
    }
});

// Resolve Task
app.post('/api/tasks/resolve', (req, res) => {
    const { taskId } = req.body;

    const depts = db.get('departments').value();
    let found = false;

    for (const d of depts) {
        for (const p of d.projects) {
            const t = p.tasks.find(task => task.id === parseInt(taskId));
            if (t) {
                t.status = 'Completed';
                t.issue = null; // Clear any existing issue if completed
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
app.post('/api/tasks/report-issue', (req, res) => {
    const { taskId, reason, employeeId } = req.body;

    const depts = db.get('departments').value();
    let foundTask = null;

    for (const d of depts) {
        for (const p of d.projects) {
            const t = p.tasks.find(task => task.id === parseInt(taskId));
            if (t) {
                t.status = 'Blocked';
                t.issue = reason;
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
            employeeId: parseInt(employeeId)
        };
        db.get('reports').push(report).write();
        res.json({ success: true });
    } else {
        res.status(404).json({ error: 'Task not found' });
    }
});

// AI ROADMAP GENERATION
app.post('/api/ai/generate-roadmap', async (req, res) => {
    const { projectName, description, deadline, departmentId } = req.body;

    const dept = db.get('departments').find({ id: parseInt(departmentId) }).value();
    const staff = db.get('employees').filter({ departmentId: parseInt(departmentId) }).value();

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.includes('ENTER_YOUR_KEY')) {
        return res.status(400).json({ error: 'OpenAI API Key not configured in backend .env' });
    }

    try {
        const sectorName = dept.name.includes('Embedded') ? 'Embedded Systems' :
            dept.name.includes('Digital') ? 'Digital Operations' : 'Enterprise Software';

        const prompt = `
      You are a Senior Project Manager at Brainwave Technologies. 
      Generate a professional roadmap for a project in the ${sectorName} sector.
      
      Project: "${projectName}"
      Sector Logic: ${sectorName} Focus
      Description: "${description}"
      Deadline: ${deadline}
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
        res.status(500).json({ error: 'Failed to generate roadmap via AI.' });
    }
});

app.listen(PORT, () => {
    console.log(`Enterprise Backend synchronized on port ${PORT}`);
});
