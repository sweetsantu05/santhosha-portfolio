export const aboutNarrative = [
  "I'm a software engineer interested in how dependable backend systems, thoughtful interfaces, and careful testing fit together. I like looking past the screen to understand how APIs, data, and the services around them shape what a person experiences.",
  'I completed my Master of Computer Applications in December 2024. From November 2025 to November 2026, I was a Software Development Apprentice at Wise Work, where I contributed across application development, backend services, frontend interfaces, and automation.',
  'I worked on REST APIs with C# and ASP.NET Core, and on React and TypeScript interfaces that connected to those services. Moving between the two helped me understand how a small implementation choice can affect the whole feature.',
  'I also worked with Playwright tests, monitoring-related endpoints and metrics views, and real-time updates. I learned to look at loading, empty, error, and failure cases alongside the expected path.',
  'I try to understand the problem before choosing an implementation. Readable code, clear boundaries, and testing beyond the happy path are habits I keep developing through practical work and personal projects.',
  "I'm now looking for a full-time software engineering opportunity where I can contribute to a team, learn from experienced developers, and take on more responsibility over time.",
]

export const rightNow = [
  { label: 'building', description: 'Personal projects exploring backend architecture, authentication, AI integration, and distributed application components.' },
  { label: 'learning', description: 'Data structures and algorithms with Python, backend engineering, and system design fundamentals.' },
  { label: 'experimenting', description: 'LLM integrations, embeddings, and small AI-assisted developer workflows.' },
  { label: 'interested in', description: 'Engineering teams where I can contribute to real software, learn from experienced developers, and gradually take ownership of features.' },
]

export const apprenticeshipSummary = 'During a one-year software development apprenticeship, I worked across backend development, frontend engineering, automation testing, and monitoring-related application work. I contributed to REST APIs, React interfaces, real-time updates, and automated quality validation.'

export const engineeringContributions = [
  {
    title: 'Backend development',
    text: 'Contributed to REST APIs using C# and ASP.NET Core Web API. Worked with controllers, services, repository-based architecture, dependency injection, validation, authentication and authorization, database integration, and frontend-backend debugging. I also worked on role-based access and session-management features.',
  },
  {
    title: 'Frontend development',
    text: 'Contributed to moving application interfaces from MudBlazor to React and TypeScript. Worked on reusable components, navigation, sidebar and profile interfaces, Wise Board API integration, metrics views, real-time updates, and environment configuration.',
  },
  {
    title: 'Monitoring and discovery',
    text: 'Worked on monitoring-related endpoints and application or infrastructure metrics, including accepting, processing, and storing monitoring data. Built or contributed to reusable metrics tables, sticky headers, responsive scrolling, and loading, empty, and error states, with Supabase and database integrations.',
  },
  {
    title: 'Testing and quality',
    text: 'Used Playwright for end-to-end, smoke, and regression testing. Tested features and API integrations, investigated failures, and used traces, screenshots, and reports where available to validate behavior, including licensing-related flows.',
  },
  {
    title: 'Real-time features',
    text: 'Worked with Server-Sent Events for real-time updates and with application metrics in frontend interfaces. Investigated communication issues between frontend and backend services.',
  },
  {
    title: 'Engineering collaboration',
    text: 'Used Git and feature branches in version-controlled workflows, and worked with teammates to debug and integrate changes across application components.',
  },
]

export const workProjects = [
  {
    number: '01',
    title: 'AI Developer Collaboration Platform',
    category: 'personal project · in progress',
    path: '/case-studies/ai-developer-platform',
    github: 'https://github.com/sweetsantu05/AI-Developer-Collaboration-Platform',
    description: 'A backend-focused collaboration platform in development, planned around workspace and project workflows, task coordination, and role-aware access. The current repository is an early Spring Boot scaffold with a JPA user model; the broader features are planned, not presented as finished.',
    confirmed: ['Java', 'Spring Boot', 'Spring Security', 'JPA', 'PostgreSQL'],
    exploring: ['Redis', 'RabbitMQ', 'JWT', 'Docker'],
    visual: 'collaboration' as const,
    visualDescription: 'Conceptual service flow from a workspace interface through a Spring API to PostgreSQL. This is a schematic, not a production screenshot.',
  },
  {
    number: '02',
    title: 'Incident Management System',
    category: 'personal project',
    path: '/case-studies/incident-management',
    github: 'https://github.com/sweetsantu05/incident-management-system',
    description: 'A personal project that accepts monitoring signals, groups repeated events into incidents, and models an incident lifecycle. Its FastAPI backend and React interface explore queue-based processing, debouncing, and root-cause notes.',
    confirmed: ['Python', 'FastAPI', 'React', 'async queue', 'in-memory storage'],
    exploring: [],
    visual: 'incidents' as const,
    visualDescription: 'Conceptual flow showing monitoring signals being queued, grouped, and represented as an incident. This is a schematic, not a production screenshot.',
  },
]

export const toolkit = [
  { name: 'Python & FastAPI', description: 'API and backend work in the incident management project and personal practice.', context: 'personal project' },
  { name: 'Java & Spring Boot', description: 'Backend application setup and persistence in a collaboration platform under development.', context: 'personal project' },
  { name: 'C# & ASP.NET Core', description: 'REST APIs and application development during my Wise Work apprenticeship.', context: 'apprenticeship' },
  { name: 'React & TypeScript', description: 'Reusable interfaces and frontend-to-API integration.', context: 'apprenticeship and personal projects' },
  { name: 'PostgreSQL & SQL', description: 'Relational persistence and database integration.', context: 'apprenticeship and personal projects' },
  { name: 'Redis & RabbitMQ', description: 'Exploring caching and asynchronous processing patterns for backend projects.', context: 'learning' },
  { name: 'Playwright & Selenium', description: 'Browser automation, end-to-end checks, and regression testing.', context: 'apprenticeship and practice' },
  { name: 'Docker & Git', description: 'Local development, version control, and feature-branch workflows.', context: 'project work' },
  { name: 'AI & LLM APIs', description: 'Experiments with model APIs, embeddings, and assisted application workflows.', context: 'exploration' },
]
