import type { CaseStudy } from '../../data/caseStudies'
import FunctionalPreview from './FunctionalPreview'

export default function CaseStudyPreview({ study, playing = true }: { study: CaseStudy; playing?: boolean }) {
  return <FunctionalPreview study={study} playing={playing} />
}
