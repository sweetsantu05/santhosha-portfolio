import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import EditorialPageHeading from '../components/layout/EditorialPageHeading'
import { apprenticeshipSummary, engineeringContributions, toolkit } from '../data/aboutWork'
import { caseStudies } from '../data/caseStudies'
import './AboutWork.css'

function FlowDiagram({ type }: { type: 'collaboration' | 'incidents' }) {
  const incident = type === 'incidents'
  return <div className="flow-diagram" role="img" aria-label={incident ? 'Conceptual signal queue and incident grouping flow' : 'Conceptual workspace, Spring API, and database flow'}><span>{incident ? 'signals' : 'workspace'}</span><i aria-hidden="true">→</i><span>{incident ? 'queue' : 'Spring API'}</span><i aria-hidden="true">→</i><span>{incident ? 'incident' : 'PostgreSQL'}</span><small>concept sketch · not a product screenshot</small></div>
}

export default function WorkPage() {
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [longOpen, setLongOpen] = useState(false)
  useEffect(() => { document.title = 'Work — Santhosha Mohananda'; document.querySelector('meta[name="description"]')?.setAttribute('content', 'Software engineering experience and selected projects by Santhosha Mohananda.') }, [])
  return <article className="editorial-page work-page">
    <EditorialPageHeading title="work" intro="Software engineering across backend services, frontend interfaces, testing, and personal projects." />
    <section className="experience-section dotted-section" data-reveal><div className="section-heading"><h2>experience</h2><span>01 / completed</span></div>
      <div className="work-company-row"><span className="wise-work-mark" aria-label="W monogram">W</span><div className="work-company-copy"><div className="work-company-name"><h3>Wise Work</h3><span className="experience-status">completed</span></div><p>Software Development Apprentice</p></div><div className="work-company-meta"><span>Bengaluru</span><span>nov 2025 — nov 2026</span></div></div>
      <p className="role-summary">{apprenticeshipSummary}</p>
      <button className="summary-trigger" aria-expanded={summaryOpen} onClick={() => setSummaryOpen((v) => !v)}>{summaryOpen ? 'close quick summary' : 'quick summary'} <span aria-hidden="true">{summaryOpen ? '−' : '+'}</span></button>
      {summaryOpen && <aside className="summary-popover"><span className="summary-byline">santhosha · quick summary</span><p>{apprenticeshipSummary}</p></aside>}
      <ul className="contribution-list">{engineeringContributions.slice(0, longOpen ? undefined : 3).map((item, index) => <li key={item.title}><span className="contribution-index">0{index + 1}</span><div><h4>{item.title}</h4><p>{item.text}</p></div></li>)}</ul>
      <button className="long-version-trigger" aria-expanded={longOpen} onClick={() => setLongOpen((v) => !v)}>{longOpen ? 'show less' : 'the long version'} <span aria-hidden="true">{longOpen ? '↑' : '↓'}</span></button>
    </section>
    <section className="projects-section section-rule" data-reveal><div className="section-heading"><h2>selected projects</h2><span>02 / personal</span></div><div className="project-list">{caseStudies.map((project) => <article className="project-entry" key={project.number}><div className="project-copy"><span className="project-meta">{project.number} / {project.status}</span><h3><Link to={project.path}>{project.title}<span aria-hidden="true"> ↗</span></Link></h3><p>{project.summary}</p><p className="stack-line"><span>in source</span> {project.technologies.join(' · ')}</p>{project.exploringTechnologies.length > 0 && <p className="stack-line"><span>exploring</span> {project.exploringTechnologies.join(' · ')}</p>}<a className="github-link" href={project.github} target="_blank" rel="noreferrer">view source <span aria-hidden="true">↗</span></a></div><FlowDiagram type={project.visual} /></article>)}</div></section>
    <section className="toolkit-section section-rule" data-reveal><div className="section-heading"><h2>toolkit</h2><span>tools &amp; context</span></div><div className="toolkit-list">{toolkit.map((tool) => <div className="toolkit-row" key={tool.name}><h3>{tool.name}</h3><div><p>{tool.description}</p><span>{tool.context}</span></div></div>)}</div></section>
  </article>
}
