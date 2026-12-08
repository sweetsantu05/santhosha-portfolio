import type { CaseStudy } from '../../data/caseStudies'
import TechnicalDiagram from './TechnicalDiagram'

export default function CaseStudyPreview({ study }: { study: CaseStudy }) {
  const incident = study.visual === 'incidents'
  return <TechnicalDiagram className={`case-preview ${incident ? 'preview-incidents' : 'preview-collaboration'}`} title={`${study.title} preview`} description={incident ? 'Example DB_MAIN timeout signal enters an in-process queue, is grouped by component within ten seconds, and appears as an open incident.' : 'Current repository snapshot: a Spring Boot entry point, one JPA user entity, and PostgreSQL datasource configuration; workspace API remains planned.'}>
    <div className="preview-topline"><span>{incident ? 'signal flow' : 'repository snapshot'}</span><span>{incident ? 'prototype' : 'current source'}</span></div>
    {incident ? <div className="preview-incident-flow"><span className="preview-node signal-node"><small>example signal</small><b>DB_MAIN</b><em>timeout</em></span><i aria-hidden="true" /><span className="preview-node"><small>in process</small><b>queue</b><em>10s grouping</em></span><i aria-hidden="true" /><span className="preview-node incident-node"><small>incident</small><b>P0 · OPEN</b><em>same component</em></span></div> : <div className="preview-collab-flow"><span className="preview-node"><small>entry point</small><b>Spring Boot</b><em>application class</em></span><i aria-hidden="true" /><span className="preview-node"><small>JPA model</small><b>User</b><em>one entity</em></span><div className="preview-db"><span>PostgreSQL driver / datasource configured</span><b>workspace API · planned</b></div></div>}
    <div className="preview-footer"><span>{incident ? 'source-backed behavior' : 'no request flow implemented yet'}</span><span className="preview-pulse" aria-hidden="true" /></div>
  </TechnicalDiagram>
}
