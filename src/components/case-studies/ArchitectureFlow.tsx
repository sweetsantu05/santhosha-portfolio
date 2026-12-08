import TechnicalDiagram from './TechnicalDiagram'

export default function ArchitectureFlow({ type }: { type: 'collaboration' | 'incidents' }) {
  if (type === 'collaboration') return <TechnicalDiagram className="architecture-diagram collaboration-architecture" title="Current collaboration-platform source structure" description="The current source contains a Spring Boot application entry point, one JPA User entity, and PostgreSQL driver and datasource configuration. No controller, service, repository, or authentication flow was found. Dashed items are product requirements, not implemented components." caption="Solid outline: source class or entity. Dashed outline: configured dependency or documented goal. No request path is implemented yet.">
    <div className="diagram-heading"><span>repository map</span><span>current source / 2026</span></div>
    <div className="collab-arch-grid">
      <div className="arch-node arch-implemented"><small>application entry</small><b>CollabPlatformApplication</b><em>Spring Boot · Java 21</em></div>
      <div className="arch-node arch-implemented"><small>one mapped entity</small><b>users</b><em>JPA · no relations declared</em></div>
      <div className="arch-node arch-configured"><small>driver &amp; URL configured</small><b>PostgreSQL</b><em>runtime connection not verified</em></div>
      <div className="arch-note"><b>Spring Security dependency</b><span>present in Maven; no security configuration or protected endpoint found</span></div>
    </div>
    <div className="planned-lane"><span>documented product goals</span><p>registration · workspaces · projects · tasks · AI summaries</p></div>
  </TechnicalDiagram>

  return <TechnicalDiagram className="architecture-diagram incident-architecture" title="Implemented incident-management flow" description="FastAPI accepts a monitoring signal. It is appended to an in-memory deque, handled by one of three background tasks, grouped with a non-closed incident for the same component if its start is under ten seconds old, then stored in process-local lists and returned by the incidents endpoint for the React app's three-second poll." caption="Solid connectors reflect the checked-in request and processing path. Storage is in process memory; an external queue or database is not present.">
    <div className="diagram-heading"><span>implemented request path</span><span>process-local prototype</span></div>
    <div className="incident-arch-lanes">
      <div className="arch-node arch-implemented"><small>POST /ingest</small><b>FastAPI</b><em>component_id · message</em></div><i className="arch-arrow" aria-hidden="true">→</i>
      <div className="arch-node arch-implemented"><small>buffer</small><b>deque</b><em>in memory</em></div><i className="arch-arrow" aria-hidden="true">→</i>
      <div className="arch-node arch-implemented"><small>3 async tasks</small><b>grouping rule</b><em>same component · &lt; 10s</em></div>
    </div>
    <div className="incident-arch-bottom"><i aria-hidden="true">↓</i><div className="arch-node arch-implemented"><small>source of truth for this process</small><b>signals[] + incidents[]</b><em>lost on restart</em></div><i aria-hidden="true">→</i><div className="arch-node arch-implemented"><small>GET /incidents</small><b>React dashboard</b><em>polls every 3 seconds</em></div></div>
    <div className="planned-lane"><span>not implemented</span><p>durable queue · database · distributed rate limiting</p></div>
  </TechnicalDiagram>
}
