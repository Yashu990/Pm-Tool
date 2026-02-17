# Enterprise PM Tool — Lean Backend Architecture

This document outlines the minimal, non-bulky backend required to support high-density operational features and AI-driven roadmap generation.

## 1. Technology Stack
*   **Runtime**: Node.js
*   **Framework**: Express.js (Fast & Unopinionated)
*   **AI Integration**: OpenAI SDK (GPT-4o or o1-mini for logic)
*   **Data Persistence**: LowDB or SQLite (Serverless file-based storage — No bulky DB setup required)
*   **Environment**: Dotenv (For Secure API Key management)

## 2. Environment Configuration (`.env`)
```env
PORT=5000
OPENAI_API_KEY=your_key_here
FRONTEND_URL=http://localhost:5173
```

## 3. Core API Endpoints

### A. AI Service — Roadmap Architect
The primary intelligent feature for auto-generating Jira-style stories.
*   **Endpoint**: `POST /api/ai/generate-roadmap`
*   **Payload**:
    ```json
    {
      "projectName": "Infra Upgrade",
      "description": "Moving to cloud...",
      "department": "Engineering",
      "deadline": "2026-06-01",
      "availableStaff": [ { "id": 1, "name": "John", "role": "Senior Dev" } ]
    }
    ```
*   **Logic**:
    1.  Calculates workdays between `today` and `deadline`.
    2.  Prompts OpenAI to fragment description into sequential tasks.
    3.  Assigns tasks day-by-day to `availableStaff`.
    4.  Generates a full RACI matrix for each generated task.

### B. Workspace Operations
Simple CRUD to replace `mockData.js`.
*   `GET /api/workspace`: Fetches current state (Dept/Projects/Tasks).
*   `POST /api/tasks/complete`: Marks a task as resolved and logs timestamp.
*   `POST /api/projects`: Initializes a new roadmap.

## 4. Prompt Engineering Strategy (AI Logic)
To ensure "real" PM results, the backend will use a System Prompt similar to:
> "You are a Senior Project Manager at a high-performance tech firm. Given a project scope and deadline, output a JSON array of tasks. Each task must have: 'name', 'story_points', 'due_date', and assigned RACI roles. Ensure tasks follow a logical dependency chain and finish exactly 2 days before the deadline for buffer."

## 5. Directory Structure (Minimalist)
```text
/backend
  ├── server.js (entry point)
  ├── .env
  ├── /routes
  │    └── ai.js (OpenAI logic)
  │    └── workspace.js (CRUD)
  └── /data
       └── db.json (LowDB storage)
```

## 6. Implementation Steps
1.  Initialize Node project in `/backend`.
2.  Install `express`, `openai`, `cors`, `dotenv`.
3.  Implement the `/api/ai/generate-roadmap` endpoint.
4.  Switch Frontend `fetch` calls from `mockData` to the new API.
