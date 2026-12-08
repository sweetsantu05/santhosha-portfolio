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
    detailTitle: 'Building toward a modular backend for developer collaboration',
    subtitle: 'Exploring secure, modular backend architecture for developer collaboration.',
    category: 'personal project · backend',
    status: 'early scaffold · in progress',
    statusDetail: 'The repository currently contains a Spring Boot starter and a single JPA user entity. The collaboration workflows are goals, not implemented product features.',
    path: '/case-studies/ai-developer-platform',
    github: 'https://github.com/sweetsantu05/AI-Developer-Collaboration-Platform',
    summary: 'A backend project exploring developer collaboration. Its current code is an early Spring Boot scaffold with a JPA user model; workspace, task, and AI features remain planned.',
    detailIntroduction: 'This project is intended to grow into a place for teams to coordinate work. The code checked for this case study is still at the foundation stage, so the page separates what exists in the repository from the broader product vision.',
    technologies: ['Java 21', 'Spring Boot', 'Spring Data JPA', 'Spring Security dependency', 'Spring Validation', 'Spring Web MVC', 'PostgreSQL driver'],
    exploringTechnologies: ['JWT', 'Redis', 'RabbitMQ', 'Docker'],
    planned: ['User registration and login', 'Workspaces and membership', 'Projects and tasks', 'AI summaries', 'JWT', 'Redis', 'RabbitMQ', 'Docker'],
    visual: 'collaboration',
    metaDescription: 'A source-verified case study of the current AI Developer Collaboration Platform scaffold and its planned next steps.',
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
