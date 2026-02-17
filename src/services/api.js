const API_URL = 'http://localhost:5000/api';

export const workspaceApi = {
    getWorkspace: async () => {
        const res = await fetch(`${API_URL}/workspace`);
        return res.json();
    },

    createProject: async (data) => {
        const res = await fetch(`${API_URL}/projects`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return res.json();
    },

    createTask: async (data) => {
        const res = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return res.json();
    },

    resolveTask: async (taskId) => {
        const res = await fetch(`${API_URL}/tasks/resolve`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ taskId }),
        });
        return res.json();
    },

    generateAiRoadmap: async (data) => {
        const res = await fetch(`${API_URL}/ai/generate-roadmap`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || 'AI Generation Failed');
        }
        return res.json();
    },

    reportTaskIssue: async (taskId, reason, employeeId) => {
        const res = await fetch(`${API_URL}/tasks/report-issue`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ taskId, reason, employeeId }),
        });
        return res.json();
    }
};
