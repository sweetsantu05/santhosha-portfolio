import TechnicalDiagram from './TechnicalDiagram'

export default function ArchitectureFlow({ type }: { type: 'collaboration' | 'incidents' }) {
  if (type === 'collaboration') return <TechnicalDiagram className="architecture-diagram collaboration-architecture" title="Developer collaboration architecture" description="React and TypeScript call tenant-scoped FastAPI modules. SQLAlchemy and Alembic manage PostgreSQL persistence. Redis, RabbitMQ and Celery support caching and background reviews." caption="Current development stack. Screenshot capture used isolated SQLite; worker and PostgreSQL acceptance are separate.">
    <div className="diagram-heading"><span>application modules</span><span>current implementation</span></div>
    <div className="collab-arch-grid">
      <div className="arch-node arch-implemented"><small>interface</small><b>React + TypeScript</b><em>TanStack Query / Vite</em></div>
      <div className="arch-node arch-implemented"><small>tenant-scoped API</small><b>FastAPI</b><em>accounts / work / collaboration / intelligence</em></div>
      <div className="arch-node arch-implemented"><small>persistence</small><b>PostgreSQL</b><em>SQLAlchemy / Alembic</em></div>
      <div className="arch-note"><b>Redis / RabbitMQ / Celery</b><span>cache, background review and scheduled recovery</span></div>
    </div>
    <div className="planned-lane"><span>development boundary</span><p>AI provider: deterministic demo. Live model quality not verified.</p></div>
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
