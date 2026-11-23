import { useRef, useState, type PointerEvent, type KeyboardEvent } from 'react'
import { gsap } from '../../animations/gsap'
import './DraggablePile.css'

type PileItem = { id: string; label: string; symbol: string; tone: string }
const items: PileItem[] = [
  { id: 'notebook', label: 'Sketch notebook', symbol: '≋', tone: 'pile-paper' },
  { id: 'terminal', label: 'Tiny terminal', symbol: '>_', tone: 'pile-screen' },
  { id: 'coffee', label: 'Coffee cup', symbol: '◡', tone: 'pile-cup' },
  { id: 'idea', label: 'Idea card', symbol: '✳', tone: 'pile-card' },
]

export default function DraggablePile() {
  const pileRef = useRef<HTMLElement>(null)
  const activeRef = useRef<{ id: string; startX: number; startY: number; x: number; y: number; lastX: number; lastY: number; lastTime: number; vx: number; vy: number } | null>(null)
  const [positions, setPositions] = useState<Record<string, { x: number; y: number; rotation: number }>>({})
  const [tidy, setTidy] = useState(0)

  function updateItem(id: string, x: number, y: number, rotation: number) {
    const item = pileRef.current?.querySelector<HTMLElement>(`[data-pile-item="${id}"]`)
    if (item) gsap.set(item, { x, y, rotation })
  }
  function onDown(event: PointerEvent<HTMLButtonElement>, id: string) {
    if (event.button !== 0) return
    const p = positions[id] ?? { x: 0, y: 0, rotation: 0 }
    activeRef.current = { id, startX: event.clientX, startY: event.clientY, x: p.x, y: p.y, lastX: event.clientX, lastY: event.clientY, lastTime: performance.now(), vx: 0, vy: 0 }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.classList.add('is-dragging')
  }
  function onMove(event: PointerEvent<HTMLButtonElement>) {
    const active = activeRef.current
    if (!active) return
    const now = performance.now()
    const dt = Math.max(1, now - active.lastTime)
    active.vx = (event.clientX - active.lastX) / dt
    active.vy = (event.clientY - active.lastY) / dt
    active.lastX = event.clientX; active.lastY = event.clientY; active.lastTime = now
    const x = active.x + event.clientX - active.startX
    const y = active.y + event.clientY - active.startY
    const rotation = Math.max(-12, Math.min(12, x / 14 + active.vx * 5))
    updateItem(active.id, x, y, rotation)
  }
  function onUp(event: PointerEvent<HTMLButtonElement>) {
    const active = activeRef.current
    if (!active) return
    const item = pileRef.current?.querySelector<HTMLElement>(`[data-pile-item="${active.id}"]`)
    item?.classList.remove('is-dragging')
    if (item) {
      const current = gsap.getProperty(item, 'x') as number
      const currentY = gsap.getProperty(item, 'y') as number
      const bounds = pileRef.current?.getBoundingClientRect()
      const maxX = Math.max(0, (bounds?.width ?? 500) / 2 - 48)
      const maxY = 45
      const x = gsap.utils.clamp(-maxX, maxX, current + active.vx * 150)
      const y = gsap.utils.clamp(-maxY, maxY, currentY + active.vy * 150)
      gsap.to(item, { x, y, rotation: gsap.utils.clamp(-15, 15, active.vx * 20), duration: .8, ease: 'power3.out', onComplete: () => setPositions((state) => ({ ...state, [active.id]: { x, y, rotation: gsap.utils.clamp(-15, 15, active.vx * 20) } })) })
    }
    activeRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }
  function onKey(event: KeyboardEvent<HTMLButtonElement>, id: string) {
    const move: Record<string, [number, number]> = { ArrowLeft: [-18, 0], ArrowRight: [18, 0], ArrowUp: [0, -18], ArrowDown: [0, 18] }
    if (!move[event.key]) return
    event.preventDefault()
    const old = positions[id] ?? { x: 0, y: 0, rotation: 0 }
    const [dx, dy] = move[event.key]
    const next = { x: old.x + dx, y: old.y + dy, rotation: old.rotation + dx * .12 }
    setPositions((state) => ({ ...state, [id]: next }))
    updateItem(id, next.x, next.y, next.rotation)
  }
  function tidyPile() {
    const pile = pileRef.current
    if (!pile) return
    pile.querySelectorAll<HTMLElement>('[data-pile-item]').forEach((item, index) => gsap.to(item, { x: 0, y: 0, rotation: (index - 1.5) * 2, duration: .65, delay: index * .04, ease: 'back.out(1.2)' }))
    setPositions({})
    setTidy((value) => value + 1)
  }

  return <section className="draggable-pile" ref={pileRef} aria-labelledby="pile-title">
    <div className="pile-heading"><h2 id="pile-title">my “maybe I’ll use this someday” pile</h2><span>little things from a developer’s desk</span></div>
    <div className="pile-stage" aria-label="A small pile of draggable desk objects">
      {items.map((item, index) => <button key={item.id} type="button" className={`pile-object ${item.tone}`} data-pile-item={item.id} style={{ zIndex: 2 + index }} onPointerDown={(event) => onDown(event, item.id)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onKeyDown={(event) => onKey(event, item.id)} aria-label={`${item.label}. Drag to move, or use arrow keys.`}>
        <span>{item.symbol}</span><small>{item.label}</small>
      </button>)}
    </div>
    <div className="pile-actions"><span>drag it, toss it</span><button type="button" onClick={tidyPile} aria-label="Tidy up the object pile">tidy up</button></div>
    <span className="visually-hidden" aria-live="polite">{tidy ? 'Pile tidied up' : ''}</span>
  </section>
}
