const API_URL = import.meta.env.VITE_API_URL || '/api';
const AUTH_TOKEN_KEY = 'pm_auth_token';

export function getAuthToken() {
    return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token) {
    if (token) {
        localStorage.setItem(AUTH_TOKEN_KEY, token);
    }
}

export function clearAuthToken() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
}

async function parseError(res, fallbackMessage) {
    let details = '';
    try {
        const body = await res.json();
        details = body?.error || body?.message || '';
    } catch (_) {
        // No JSON body to parse.
    }
    throw new Error(details || fallbackMessage);
}

async function apiFetch(path, options = {}) {
    const headers = {
        ...(options.headers || {}),
    };

    const hasBody = options.body !== undefined;
    if (hasBody && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
    }

    const token = getAuthToken();
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    return fetch(`${API_URL}${path}`, {
        ...options,
        headers,
    });
}

export const workspaceApi = {
    login: async ({ role, employeeId, password }) => {
        const res = await apiFetch('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ role, employeeId, password }),
        });
        if (!res.ok) {
            await parseError(res, 'Login failed');
        }
        return res.json();
    },

    getLoginEmployees: async () => {
        const res = await apiFetch('/auth/employees');
        if (!res.ok) {
            await parseError(res, 'Failed to load employees');
        }
        return res.json();
    },

    getWorkspace: async () => {
        const res = await apiFetch('/workspace');
        if (!res.ok) {
            await parseError(res, 'Failed to load workspace');
        }
        return res.json();
    },

    createProject: async (data) => {
        const res = await apiFetch('/projects', {
            method: 'POST',
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            await parseError(res, 'Failed to create project');
        }
        return res.json();
    },

    updateProject: async (projectId, data) => {
        const res = await apiFetch(`/projects/${projectId}`, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            await parseError(res, 'Failed to update project');
        }
        return res.json();
    },

    createTask: async (data) => {
        const res = await apiFetch('/tasks', {
            method: 'POST',
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            await parseError(res, 'Failed to create task');
        }
        return res.json();
    },

    createEmployee: async (data) => {
        const res = await apiFetch('/employees', {
            method: 'POST',
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            await parseError(res, 'Failed to create employee');
        }
        return res.json();
    },

    resolveTask: async (taskId) => {
        const res = await apiFetch('/tasks/resolve', {
            method: 'POST',
            body: JSON.stringify({ taskId }),
        });
        if (!res.ok) {
            await parseError(res, 'Failed to resolve task');
        }
        return res.json();
    },

    generateAiRoadmap: async (data) => {
        const res = await apiFetch('/ai/generate-roadmap', {
            method: 'POST',
            body: JSON.stringify(data),
        });
        if (!res.ok) {
            await parseError(res, 'AI generation failed');
        }
        return res.json();
    },

    reportTaskIssue: async (taskId, reason, employeeId) => {
        const res = await apiFetch('/tasks/report-issue', {
            method: 'POST',
            body: JSON.stringify({ taskId, reason, employeeId }),
        });
        if (!res.ok) {
            await parseError(res, 'Failed to report task issue');
        }
        return res.json();
    }
};
