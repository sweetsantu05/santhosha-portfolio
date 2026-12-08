export type Project = { title: string; mark: string; category: string; path: string; summary: string; technologies: string[]; github?: string }

import { caseStudies } from './caseStudies'

export const projects: Project[] = caseStudies.map((study) => ({
  title: study.title,
  mark: study.visual === 'incidents' ? 'IM' : 'AI',
  category: `${study.number} · ${study.status.split(' · ')[0]}`,
  path: study.path,
  summary: study.summary,
  technologies: study.technologies,
  github: study.github,
}))
