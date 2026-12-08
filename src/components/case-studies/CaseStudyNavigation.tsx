import { Link } from 'react-router-dom'
import type { CaseStudy } from '../../data/caseStudies'
import { caseStudies } from '../../data/caseStudies'

export default function CaseStudyNavigation({ study }: { study: CaseStudy }) {
  const index = caseStudies.findIndex((item) => item.id === study.id)
  const previous = caseStudies[index - 1]
  const next = caseStudies[index + 1]
  return <nav className="case-study-navigation" aria-label="Case study navigation">
    <Link className="back-to-cases" to="/case-studies">← all case studies</Link>
    <div>{previous ? <Link to={previous.path}><span>previous</span>{previous.title}</Link> : <span className="case-nav-empty" />}{next ? <Link to={next.path}><span>next</span>{next.title}</Link> : <span className="case-nav-empty" />}</div>
  </nav>
}
