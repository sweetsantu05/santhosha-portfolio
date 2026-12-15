export type CaseStudyId = 'ai-developer-platform' | 'incident-management'
export type CaseStudy = {
  id: CaseStudyId
  number: '01' | '02'
  title: string
  detailTitle: string
  subtitle: string
  category: string
  status: string
  statusDetail: string
  path: string
  github: string
  summary: string
  detailIntroduction: string
  technologies: string[]
  exploringTechnologies: string[]
  planned: string[]
  visual: 'collaboration' | 'incidents'
  metaDescription: string
}

export const caseStudies: CaseStudy[] = [
  {
    id: 'ai-developer-platform',
    number: '01',
    title: 'AI Developer Collaboration Platform',
    detailTitle: 'Connecting a team’s projects, issues and knowledge',
    subtitle: 'Workspaces, issue tracking, real-time discussion and a source-grounded demo assistant.',
    category: 'personal project · full stack',
    status: 'working development app',
    statusDetail: 'React and FastAPI application with tenant-scoped projects, issues, discussions and knowledge documents. AI runs in deterministic demo mode; production acceptance and the full interface redesign remain unfinished.',
    path: '/case-studies/ai-developer-platform',
    github: 'https://github.com/sweetsantu05/ai-dev-collab-platform',
    summary: 'A developer workspace connecting projects, issues, team discussions and knowledge. React and FastAPI power the working app; AI examples use an explicitly labelled deterministic provider.',
    detailIntroduction: 'I am building a developer collaboration platform that keeps work, conversations and project knowledge together. This case study describes the current implementation branch, with genuine captures from an isolated local app and synthetic Studio Labs data.',
    technologies: ['React', 'TypeScript', 'FastAPI', 'SQLAlchemy', 'PostgreSQL', 'WebSockets', 'Redis', 'RabbitMQ', 'Celery', 'Docker'],
    exploringTechnologies: ['Live model providers', 'Production operations'],
    planned: ['Complete dedicated workspace interfaces', 'Broader notification coverage', 'Durable asynchronous repository indexing', 'Production acceptance'],
    visual: 'collaboration',
    metaDescription: 'A developer collaboration app with projects, issues, discussions, knowledge documents and deterministic demo AI.',
  },
  {
    id: 'incident-management',
    number: '02',
    title: 'Incident Management System',
    detailTitle: 'Turning monitoring signals into actionable incidents',
    subtitle: 'Exploring how monitoring signals become actionable incidents.',
    category: 'personal project · systems',
    status: 'working prototype · in-memory',
    statusDetail: 'The checked-in app implements ingestion, in-process grouping, incident state changes, and a React view. Its data is held in process memory and is lost when the backend restarts.',
    path: '/case-studies/incident-management',
    github: 'https://github.com/sweetsantu05/incident-management-system',
    summary: 'A FastAPI and React prototype that queues monitoring signals in memory, groups same-component events within a short window, and tracks a small incident lifecycle.',
    detailIntroduction: 'The system demonstrates one path from an incoming signal to an incident shown in a dashboard. Its rules are deliberately simple and its storage is process-local, which makes the current boundaries as important as the implemented flow.',
    technologies: ['Python', 'FastAPI', 'React', 'asyncio', 'Python deque', 'in-memory lists'],
    exploringTechnologies: ['PostgreSQL', 'Redis', 'Kafka'],
    planned: ['PostgreSQL persistence', 'Redis', 'Kafka', 'Authentication and RBAC', 'Durable queue'],
    visual: 'incidents',
    metaDescription: 'A source-verified case study of a FastAPI and React incident-management prototype with in-memory signal processing.',
  },
]

export const caseStudyById = (id: CaseStudyId) => caseStudies.find((study) => study.id === id)!
