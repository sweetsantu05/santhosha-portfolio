import type { CaseStudy } from '../../data/caseStudies'

export default function ProjectStatus({ study }: { study: CaseStudy }) {
  return <span className={`project-status ${study.id === 'incident-management' ? 'is-prototype' : 'is-scaffold'}`}><i aria-hidden="true" />{study.status}</span>
}
