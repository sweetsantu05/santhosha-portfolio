import { Link } from 'react-router-dom'
import type { CaseStudy } from '../../data/caseStudies'
import ProjectStatus from './ProjectStatus'

export default function CaseStudyHeader({ study }: { study: CaseStudy }) {
  return <header className="case-study-header">
    <nav className="case-breadcrumb" aria-label="Breadcrumb"><Link to="/case-studies">case studies</Link><span>/</span><span>{study.category.split(' · ')[0]}</span><span>/</span><span>{study.number}</span></nav>
    <p className="case-eyebrow">{study.number} / {study.category}</p>
    <h1>{study.detailTitle}</h1>
    <p className="case-subtitle">{study.subtitle}</p>
    <div className="case-metadata">
      <div><span>project</span><strong>personal</strong></div>
      <div><span>status</span><ProjectStatus study={study} /></div>
      <div><span>stack in repository</span><strong>{study.technologies.slice(0, 4).join(' · ')}</strong></div>
      <div><span>source</span><a href={study.github} target="_blank" rel="noreferrer">GitHub ↗</a></div>
    </div>
  </header>
}
