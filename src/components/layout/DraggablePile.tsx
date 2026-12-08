import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type KeyboardEvent } from 'react'
import { gsap } from '../../animations/gsap'
import { triggerHaptic } from '../../utils/haptics'
import './DraggablePile.css'

type Item = { id: string; label: string; symbol: string; tone: string }
type Position = { x: number; y: number; rotation: number }
type Motion = Position & { vx: number; vy: number; omega: number; raf: number; lastTime: number }
const items: Item[] = [
  { id: 'notebook', label: 'Sketch notebook', symbol: '≋', tone: 'pile-paper' },
  { id: 'terminal', label: 'Tiny terminal', symbol: '>_', tone: 'pile-screen' },
  { id: 'coffee', label: 'Coffee cup', symbol: '◡', tone: 'pile-cup' },
  { id: 'idea', label: 'Idea card', symbol: '✳', tone: 'pile-card' },
]
const step = 18

export default function DraggablePilePhysics() {
  const root = useRef<HTMLElement>(null)
  const active = useRef<{ id: string; pointerId: number; startX: number; startY: number; start: Position; x: number; y: number; lastX: number; lastY: number; lastTime: number; vx: number; vy: number } | null>(null)
  const positions = useRef<Record<string, Position>>({})
  const restRotations = useRef<Record<string, number>>({})
  const motions = useRef(new Map<string, Motion>())
  const [status, setStatus] = useState('')
  const [tidyCount, setTidyCount] = useState(0)

  useLayoutEffect(() => {
    const pile = root.current
    if (!pile) return
    for (const item of items) {
      const element = pile.querySelector<HTMLElement>(`[data-pile-item="${item.id}"]`)
      if (!element) continue
      const transform = getComputedStyle(element).transform
      const matrix = transform === 'none' ? new DOMMatrixReadOnly() : new DOMMatrixReadOnly(transform)
      const rotation = Math.atan2(matrix.b, matrix.a) * 180 / Math.PI
      restRotations.current[item.id] = rotation
      positions.current[item.id] = { x: 0, y: 0, rotation }
    }
  }, [])

  useEffect(() => () => {
    for (const motion of motions.current.values()) cancelAnimationFrame(motion.raf)
    motions.current.clear()
  }, [])

  function getElement(id: string) { return root.current?.querySelector<HTMLElement>(`[data-pile-item="${id}"]`) ?? null }
  function position(id: string): Position { return positions.current[id] ?? { x: 0, y: 0, rotation: restRotations.current[id] ?? 0 } }
  function limits(id: string) {
    const pile = root.current
    const stage = pile?.querySelector<HTMLElement>('.pile-stage')
    const element = getElement(id)
    if (!stage || !element) return { minX: -160, maxX: 160, minY: -65, maxY: 65 }
    const halfWidth = element.offsetWidth / 2; const halfHeight = element.offsetHeight / 2
    const originX = element.offsetLeft + halfWidth
    const originY = element.offsetTop + halfHeight
    return {
      minX: halfWidth - originX,
      maxX: stage.clientWidth - halfWidth - originX,
      minY: halfHeight - originY,
      maxY: stage.clientHeight - halfHeight - originY,
    }
  }
  function draw(id: string, p: Position) {
    const element = getElement(id)
    if (element) gsap.set(element, { x: p.x, y: p.y, rotation: p.rotation })
  }
  function cancelMotion(id: string) {
    const motion = motions.current.get(id)
    if (motion) cancelAnimationFrame(motion.raf)
    motions.current.delete(id)
    const element = getElement(id)
    if (element) gsap.killTweensOf(element)
  }
  function setPosition(id: string, p: Position) {
    positions.current[id] = p
  }

  function onDown(event: PointerEvent<HTMLButtonElement>, id: string) {
    if (event.button !== 0) return
    cancelMotion(id)
    const old = position(id)
    active.current = { id, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, start: old, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, lastTime: performance.now(), vx: 0, vy: 0 }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.classList.add('is-dragging')
    event.currentTarget.style.zIndex = '20'
  }
  function onMove(event: PointerEvent<HTMLButtonElement>) {
    const a = active.current
    if (!a || a.pointerId !== event.pointerId) return
    const now = performance.now(); const dt = Math.max(1, now - a.lastTime)
    const deltaX = event.clientX - a.lastX; const deltaY = event.clientY - a.lastY
    a.vx = a.vx * .35 + deltaX / dt * .65; a.vy = a.vy * .35 + deltaY / dt * .65
    a.lastX = event.clientX; a.lastY = event.clientY; a.lastTime = now; a.x = event.clientX; a.y = event.clientY
    const bounds = limits(a.id)
    const x = gsap.utils.clamp(bounds.minX, bounds.maxX, a.start.x + event.clientX - a.startX)
    const y = gsap.utils.clamp(bounds.minY, bounds.maxY, a.start.y + event.clientY - a.startY)
    const rotation = (restRotations.current[a.id] ?? 0) + gsap.utils.clamp(-12, 12, (x - a.start.x) * .06 + a.vx * 5)
    draw(a.id, { x, y, rotation })
  }
  function onUp(event: PointerEvent<HTMLButtonElement>) {
    const a = active.current
    if (!a || a.pointerId !== event.pointerId) return
    const activeId = a.id
    if (event.type === 'pointercancel') { a.vx = 0; a.vy = 0 }
    active.current = null
    event.currentTarget.classList.remove('is-dragging')
    event.currentTarget.style.zIndex = String(2 + items.findIndex((item) => item.id === a.id))
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    const item = getElement(a.id)
    if (!item) return
    const currentX = Number(gsap.getProperty(item, 'x')) || 0
    const currentY = Number(gsap.getProperty(item, 'y')) || 0
    const currentRotation = Number(gsap.getProperty(item, 'rotation')) || restRotations.current[a.id] || 0
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let vx = reduced ? 0 : gsap.utils.clamp(-1.45, 1.45, a.vx)
    let vy = reduced ? 0 : gsap.utils.clamp(-1.45, 1.45, a.vy)
    const motion: Motion = { x: currentX, y: currentY, rotation: currentRotation, vx, vy, omega: reduced ? 0 : gsap.utils.clamp(-520, 520, vx * 320), raf: 0, lastTime: performance.now() }
    if (Math.hypot(vx, vy) < .035) { setPosition(a.id, { x: currentX, y: currentY, rotation: currentRotation }); return }
    function tick(time: number) {
      const dt = Math.min(32, Math.max(1, time - motion.lastTime)); motion.lastTime = time
      const bounds = limits(activeId)
      const friction = Math.exp(-dt / 390)
      motion.x += motion.vx * dt; motion.y += motion.vy * dt
      motion.vx *= friction; motion.vy *= friction
      if (motion.x < bounds.minX || motion.x > bounds.maxX) { motion.x = gsap.utils.clamp(bounds.minX, bounds.maxX, motion.x); motion.vx = 0 }
      if (motion.y < bounds.minY || motion.y > bounds.maxY) { motion.y = gsap.utils.clamp(bounds.minY, bounds.maxY, motion.y); motion.vy = 0 }
      motion.rotation += motion.omega * dt / 1000
      motion.omega *= Math.exp(-dt / 650)
      draw(activeId, motion)
      if (Math.hypot(motion.vx, motion.vy) > .018) motion.raf = requestAnimationFrame(tick)
      else { draw(activeId, motion); positions.current[activeId] = { x: motion.x, y: motion.y, rotation: motion.rotation }; motions.current.delete(activeId) }
    }
    motion.raf = requestAnimationFrame(tick)
    motions.current.set(a.id, motion)
  }
  function onKey(event: KeyboardEvent<HTMLButtonElement>, id: string) {
    const direction: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (event.key === 'Home') { event.preventDefault(); tidyPile(); return }
    const delta = direction[event.key]
    if (!delta) return
    event.preventDefault(); cancelMotion(id)
    const old = position(id); const bounds = limits(id)
    const next = { x: gsap.utils.clamp(bounds.minX, bounds.maxX, old.x + delta[0]), y: gsap.utils.clamp(bounds.minY, bounds.maxY, old.y + delta[1]), rotation: gsap.utils.clamp(-15, 15, old.rotation + delta[0] * .06) }
    draw(id, next); setPosition(id, next)
  }
  function tidyPile() {
    const pile = root.current
    if (!pile) return
    triggerHaptic('poof')
    if (active.current) {
      const current = getElement(active.current.id)
      if (current?.hasPointerCapture(active.current.pointerId)) current.releasePointerCapture(active.current.pointerId)
      current?.classList.remove('is-dragging')
      active.current = null
    }
    for (const motion of motions.current.values()) cancelAnimationFrame(motion.raf)
    motions.current.clear()
    const next: Record<string, Position> = {}
    items.forEach((item, index) => {
      const element = getElement(item.id)
      const rotation = restRotations.current[item.id] ?? 0
      next[item.id] = { x: 0, y: 0, rotation }
      if (element) {
        gsap.killTweensOf(element)
        element.classList.remove('is-dragging')
        element.style.zIndex = String(2 + index)
        gsap.to(element, { x: 0, y: 0, rotation, duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? .01 : .52, delay: index * .035, ease: 'power2.out', overwrite: true })
      }
    })
    positions.current = next; setStatus('Pile tidied up.'); setTidyCount((count) => count + 1)
  }

  return <section className="draggable-pile" ref={root} aria-labelledby="pile-title">
    <div className="pile-heading"><h2 id="pile-title">my “maybe I’ll use this someday” pile</h2><span>little things from a developer’s desk</span></div>
    <div className="pile-stage" aria-label="A small pile of draggable desk objects">
      <div className="pile-portrait" aria-hidden="true"><img src="/avatar/me.webp" alt="" draggable={false} /><img className="pile-portrait-brow pile-portrait-brow-left" src="/avatar/brow-l.webp" alt="" draggable={false} /><img className="pile-portrait-brow pile-portrait-brow-right" src="/avatar/brow-r.webp" alt="" draggable={false} /></div>
      {items.map((item, index) => <button key={item.id} type="button" className={`pile-object ${item.tone}`} data-pile-item={item.id} style={{ zIndex: 2 + index }} onPointerDown={(event) => onDown(event, item.id)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onKeyDown={(event) => onKey(event, item.id)} aria-label={`${item.label}. Drag to move, use arrow keys to move, or Home to tidy the pile.`}>
        <span>{item.symbol}</span><small>{item.label}</small>
      </button>)}
    </div>
    <div className="pile-actions"><span>drag it, toss it</span><button type="button" data-haptic="poof" onClick={tidyPile} aria-label="Tidy up the object pile">tidy up</button></div>
    <span className="visually-hidden" aria-live="polite">{status}{tidyCount ? ` ${tidyCount}` : ''}</span>
  </section>
}
