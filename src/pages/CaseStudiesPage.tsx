import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { caseStudies } from '../data/caseStudies'
import CaseStudyPreview from '../components/case-studies/CaseStudyPreview'
import ProjectStatus from '../components/case-studies/ProjectStatus'
import './CaseStudiesPage.css'

export default function CaseStudiesPage() {
  useEffect(() => { document.title = 'Case studies — Santhosha Mohananda'; document.querySelector('meta[name="description"]')?.setAttribute('content', 'Source-verified technical case studies of Santhosha Mohananda’s software projects.') }, [])
  return <article className="case-list-page">
    <header className="case-list-heading">
      <nav className="case-breadcrumb" aria-label="Breadcrumb"><Link to="/work">work</Link><span>/</span><span>selected work</span></nav>
      <h1>case studies</h1>
      <p>A closer look at the systems I’ve built, the problems I explored, and the engineering decisions behind them.</p>
    </header>
    <section className="case-list" aria-label="Selected case studies">{caseStudies.map((study) => <Link className="case-list-item" key={study.id} to={study.path}>
      <div className="case-list-copy"><span className="case-list-meta">{study.number} · {study.category} · {study.status}</span><h2>{study.title}</h2><p>{study.summary}</p><span className="case-read-link">read the case study <span aria-hidden="true">↗</span></span><div className="case-list-tech" aria-label={`Technologies in ${study.title}`}>{study.technologies.slice(0, 4).map((tech) => <span key={tech}>{tech}</span>)}</div></div>
      <CaseStudyPreview study={study} />
      <span className="case-list-status"><ProjectStatus study={study} /></span>
    </Link>)}</section>
    <section className="case-list-more"><div><h2>more soon.</h2><p>writing them as I build.</p></div><Link to="/work">back to work <span aria-hidden="true">↗</span></Link></section>
  </article>
}
