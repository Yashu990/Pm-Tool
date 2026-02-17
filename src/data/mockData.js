export const mockData = {
  employees: [
    // Digital Marketing Team (Dept 1)
    { id: 1, name: 'Sarah Johnson', departmentId: 1, email: 'sarah@brainwave.com', role: 'Team Lead' },
    { id: 2, name: 'Michael Chen', departmentId: 1, email: 'michael@brainwave.com', role: 'Content Strategist' },
    { id: 3, name: 'Emma Davis', departmentId: 1, email: 'emma@brainwave.com', role: 'Social Media Manager' },

    // Software Development Team (Dept 2)
    { id: 4, name: 'Alex Kumar', departmentId: 2, email: 'alex@brainwave.com', role: 'Tech Lead' },
    { id: 5, name: 'Lisa Wang', departmentId: 2, email: 'lisa@brainwave.com', role: 'Senior Developer' },
    { id: 6, name: 'James Wilson', departmentId: 2, email: 'james@brainwave.com', role: 'QA Engineer' },

    // Embedded Systems Team (Dept 3)
    { id: 7, name: 'Raj Patel', departmentId: 3, email: 'raj@brainwave.com', role: 'Firmware Lead' },
    { id: 8, name: 'Sophia Martinez', departmentId: 3, email: 'sophia@brainwave.com', role: 'Hardware Engineer' },
    { id: 9, name: 'David Brown', departmentId: 3, email: 'david@brainwave.com', role: 'Test Engineer' },
  ],

  departments: [
    {
      id: 1,
      name: '📱 Digital Marketing',
      description: 'Global campaign management, advanced content creation, and cross-channel social media synchronization.',
      projects: [
        {
          id: 101,
          name: 'Q1 Brand Revolution',
          description: 'Strategic deployment of the new "Brainwave" enterprise identity across all digital touchpoints.',
          status: 'In Progress',
          startDate: '2026-01-15',
          endDate: '2026-03-31',
          tasks: [
            {
              id: 1001,
              name: 'Finalize brand logic guidelines',
              dueDate: '2026-02-10',
              priority: 'High',
              status: 'Completed',
              assignedEmployeeId: 1,
              raci: { R: 'Sarah Johnson', A: 'Sarah Johnson', C: ['Michael Chen'], I: ['Emma Davis'] }
            },
            {
              id: 1002,
              name: 'Deploy cross-channel social strategy',
              dueDate: '2026-02-11',
              priority: 'High',
              status: 'In Progress',
              assignedEmployeeId: 3,
              raci: { R: 'Emma Davis', A: 'Sarah Johnson', C: ['Michael Chen'], I: ['Lisa Wang'] }
            },
            {
              id: 1003,
              name: 'Assemble cinematic promotional assets',
              dueDate: '2026-03-05',
              priority: 'Medium',
              status: 'In Progress',
              assignedEmployeeId: 2,
              raci: { R: 'Michael Chen', A: 'Sarah Johnson', C: ['Emma Davis'], I: [] }
            },
          ]
        },
        {
          id: 102,
          name: 'Nexus Website Redesign',
          description: 'Re-engineering the company portal for maximum user retention and neural-link optimization.',
          status: 'In Progress',
          startDate: '2026-03-01',
          endDate: '2026-04-30',
          tasks: [
            {
              id: 1004,
              name: 'Map information architecture',
              dueDate: '2026-02-11',
              priority: 'High',
              status: 'In Progress',
              assignedEmployeeId: 1,
              raci: { R: 'Sarah Johnson', A: 'Sarah Johnson', C: ['Michael Chen'], I: [] }
            },
            {
              id: 1005,
              name: 'Design responsive homepage nexus',
              dueDate: '2026-03-15',
              priority: 'High',
              status: 'In Progress',
              assignedEmployeeId: 2,
              raci: { R: 'Michael Chen', A: 'Sarah Johnson', C: ['Emma Davis'], I: [] }
            },
          ]
        }
      ]
    },

    {
      id: 2,
      name: '💻 Software Development',
      description: 'Scalable backend architectures, high-performance API engineering, and distributed systems logic.',
      projects: [
        {
          id: 201,
          name: 'Cloud Core Migration',
          description: 'Orchestrating the transition of legacy monolithic kernels to a serverless micro-agent architecture.',
          status: 'In Progress',
          startDate: '2026-01-01',
          endDate: '2026-06-30',
          tasks: [
            {
              id: 2001,
              name: 'Architect distributed service mesh',
              dueDate: '2026-02-11',
              priority: 'High',
              status: 'In Progress',
              assignedEmployeeId: 4,
              raci: { R: 'Alex Kumar', A: 'Alex Kumar', C: ['Lisa Wang'], I: ['James Wilson'] }
            },
            {
              id: 2002,
              name: 'Implement neural-auth protocol',
              dueDate: '2026-02-11',
              priority: 'High',
              status: 'In Progress',
              assignedEmployeeId: 5,
              raci: { R: 'Lisa Wang', A: 'Alex Kumar', C: ['James Wilson'], I: [] }
            },
            {
              id: 2003,
              name: 'Scale user ingestion API',
              dueDate: '2026-03-10',
              priority: 'High',
              status: 'In Progress',
              assignedEmployeeId: 4,
              raci: { R: 'Alex Kumar', A: 'Alex Kumar', C: ['Lisa Wang'], I: ['James Wilson'] }
            },
          ]
        },
        {
          id: 202,
          name: 'Matrix Mobile App v3.0',
          description: 'Next-gen interface for mobile cognitive processing and real-time project synchronization.',
          status: 'In Progress',
          startDate: '2026-02-01',
          endDate: '2026-05-31',
          tasks: [
            {
              id: 2005,
              name: 'Initialize automated CI pipeline',
              dueDate: '2026-02-11',
              priority: 'High',
              status: 'Completed',
              assignedEmployeeId: 5,
              raci: { R: 'Lisa Wang', A: 'Alex Kumar', C: ['James Wilson'], I: [] }
            },
            {
              id: 2006,
              name: 'Sync real-time push gateway',
              dueDate: '2026-02-11',
              priority: 'Medium',
              status: 'In Progress',
              assignedEmployeeId: 4,
              raci: { R: 'Alex Kumar', A: 'Alex Kumar', C: ['Lisa Wang'], I: [] }
            },
          ]
        }
      ]
    },

    {
      id: 3,
      name: '🔧 Embedded Systems',
      description: 'Low-latency firmware deployment, distributed IoT hardware, and system-on-chip integration.',
      projects: [
        {
          id: 301,
          name: 'Quantum Thermal Cluster',
          description: 'Engineering high-precision IoT temperature arrays for data center climate management.',
          status: 'In Progress',
          startDate: '2026-01-10',
          endDate: '2026-04-30',
          tasks: [
            {
              id: 3001,
              name: 'Prototype multi-layer circuit array',
              dueDate: '2026-02-12',
              priority: 'High',
              status: 'Completed',
              assignedEmployeeId: 8,
              raci: { R: 'Sophia Martinez', A: 'Raj Patel', C: ['David Brown'], I: [] }
            },
            {
              id: 3002,
              name: 'Compile kernel firmware binary',
              dueDate: '2026-02-11',
              priority: 'High',
              status: 'In Progress',
              assignedEmployeeId: 7,
              raci: { R: 'Raj Patel', A: 'Raj Patel', C: ['Sophia Martinez'], I: ['David Brown'] }
            },
            {
              id: 3003,
              name: 'Verify WiFi mesh connectivity',
              dueDate: '2026-02-11',
              priority: 'High',
              status: 'In Progress',
              assignedEmployeeId: 7,
              raci: { R: 'Raj Patel', A: 'Raj Patel', C: ['Sophia Martinez'], I: [] }
            },
          ]
        }
      ]
    }
  ]
}
