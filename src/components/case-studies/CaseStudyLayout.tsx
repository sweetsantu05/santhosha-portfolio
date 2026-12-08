import type { ReactNode } from 'react'
import type { CaseStudy } from '../../data/caseStudies'
import CaseStudyHeader from './CaseStudyHeader'
import CaseStudyNavigation from './CaseStudyNavigation'
import './CaseStudies.css'

export default function CaseStudyLayout({ study, children }: { study: CaseStudy; children: ReactNode }) {
  return <article className="case-study-page"><CaseStudyHeader study={study} /><div className="case-study-content">{children}</div><CaseStudyNavigation study={study} /></article>
}
