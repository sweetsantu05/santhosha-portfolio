import { useEffect, useMemo, useRef, useState, type PointerEvent, type KeyboardEvent, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import * as Matter from 'matter-js'
import { Bodies, Body, Composite, Engine, Events, Sleeping, type IEventCollision } from 'matter-js'
import { gsap } from '../../animations/gsap'
import { footerToys, type FooterToy } from '../../data/footerToys'
import { toyReactions } from '../../data/toyReactions'
import { triggerHaptic } from '../../utils/haptics'
import faceOverlay from '../home/face-overlay.svg?raw'
import book from '../../assets/toys/book.svg?raw'
import cassette from '../../assets/toys/cassette.svg?raw'
import camera from '../../assets/toys/camera.svg?raw'
import nokia from '../../assets/toys/nokia.svg?raw'
import watch from '../../assets/toys/watch.svg?raw'
import duck from '../../assets/toys/duck.svg?raw'
import chai from '../../assets/toys/chai.svg?raw'
import hourglass from '../../assets/toys/hourglass.svg?raw'
import feather from '../../assets/toys/feather.svg?raw'
import flute from '../../assets/toys/flute.svg?raw'
import nautilus from '../../assets/toys/nautilus.svg?raw'
import magnifier from '../../assets/toys/magnifier.svg?raw'
import tripod from '../../assets/toys/tripod.svg?raw'
import './DraggablePile.css'

const svgById: Record<string, string> = { book, cassette, camera, nokia, watch, duck, chai, hourglass, feather, flute, nautilus, magnifier, tripod }
const step = 18
const fixedDelta = 1000 / 60
const toSvg = (source: string) => source.replace(/width="\d+" height="\d+"/, 'width="100%" height="100%"')
type LiveToy = { config: FooterToy; body: Matter.Body; node: HTMLButtonElement | null; scale: number; baseZ: number }
type DragState = { id: string; pointerId: number; offsetX: number; offsetY: number; x: number; y: number; lastX: number; lastY: number; lastTime: number; vx: number; vy: number; moved: number }

export default function DraggableScene() {
  const root = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<Matter.Engine | null>(null)
  const toysRef = useRef<LiveToy[]>([])
  const dragRef = useRef<DragState | null>(null)
  const tidyTweensRef = useRef<gsap.core.Tween[]>([])
  const frameRef = useRef(0)
  const wakeRef = useRef<() => void>(() => {})
  const lastFrameRef = useRef(0)
  const accumulatorRef = useRef(0)
  const visibleRef = useRef(false)
  const reducedRef = useRef(false)
  const reactionRef = useRef({ text: '', priority: 0, time: 0, timer: 0 as number | ReturnType<typeof setTimeout> })
  const characterRef = useRef<HTMLDivElement>(null)
  const [speech, setSpeech] = useState('')
  const [expression, setExpression] = useState<'neutral' | 'happy' | 'curious' | 'surprised' | 'sleepy'>('neutral')
  const [status, setStatus] = useState('')
  const [tidyCount, setTidyCount] = useState(0)
  const art = useMemo(() => Object.fromEntries(Object.entries(svgById).map(([id, svg]) => [id, toSvg(svg)])), [])

  useEffect(() => {
    const onCharacterReaction = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: string | null; expression?: 'neutral' | 'happy' | 'curious' | 'surprised' | 'sleepy'; priority?: number }>).detail
      const state = reactionRef.current
      if ((detail.priority ?? 1) < state.priority && performance.now() - state.time < 900) return
      window.clearTimeout(state.timer)
      setSpeech(detail.message ?? '')
      setExpression(detail.expression ?? 'neutral')
      state.text = detail.message ?? ''; state.priority = detail.priority ?? 1; state.time = performance.now()
      if (detail.message) state.timer = window.setTimeout(() => { setSpeech(''); setExpression('neutral'); state.priority = 0 }, 2300)
    }
    window.addEventListener('portfolio:avatar-speech', onCharacterReaction)
    return () => { window.removeEventListener('portfolio:avatar-speech', onCharacterReaction); window.clearTimeout(reactionRef.current.timer) }
  }, [])

  useEffect(() => {
    const stage = stageRef.current!
    const engine = Engine.create({ enableSleeping: true, positionIterations: 8, velocityIterations: 6 })
    engine.gravity.y = 1
    engine.gravity.scale = .001
    engineRef.current = engine
    let unit = 1
    let width = stage.clientWidth
    let height = stage.clientHeight
    let floor: Matter.Body | null = null
    let leftWall: Matter.Body | null = null
    let rightWall: Matter.Body | null = null
    let character: Matter.Body | null = null
    let disposed = false

    function draw() {
      for (const toy of toysRef.current) {
        const el = toy.node
        if (!el) continue
        el.style.transform = `translate3d(${toy.body.position.x - toy.config.width * toy.scale / 2}px, ${toy.body.position.y - toy.config.height * toy.scale / 2}px, 0) rotate(${toy.body.angle}rad)`
      }
    }
    function bounds() {
      const oldWidth = width, oldHeight = height, oldUnit = unit
      width = stage.clientWidth; height = stage.clientHeight
      unit = Math.min(.72, width / 720 * .72)
      if (floor) Composite.remove(engine.world, floor)
      if (leftWall) Composite.remove(engine.world, leftWall)
      if (rightWall) Composite.remove(engine.world, rightWall)
      if (character) Composite.remove(engine.world, character)
      const wall = 48
      floor = Bodies.rectangle(width / 2, height + wall / 2 - 1, width + wall * 2, wall, { isStatic: true, label: 'scene-floor', friction: .88, restitution: .08 })
      leftWall = Bodies.rectangle(-wall / 2, height / 2, wall, height * 2, { isStatic: true, label: 'scene-left' })
      rightWall = Bodies.rectangle(width + wall / 2, height / 2, wall, height * 2, { isStatic: true, label: 'scene-right' })
      const portraitW = Math.min(230, width * .33)
      const portraitH = portraitW
      character = Bodies.rectangle(width - portraitW / 2 - 24 * unit, height - portraitH / 2 - 16 * unit, portraitW * .72, portraitH * .76, { isStatic: true, label: 'footer-character', chamfer: { radius: 46 } })
      Composite.add(engine.world, [floor, leftWall, rightWall, character])
      for (const toy of toysRef.current) {
        const ratio = oldUnit ? unit / oldUnit : 1
        const x = Math.max(toy.config.width * unit / 2 + 4, Math.min(width - toy.config.width * unit / 2 - 4, toy.body.position.x * (oldWidth ? width / oldWidth : 1)))
        const y = Math.max(toy.config.height * unit / 2 + 8, Math.min(height - toy.config.height * unit / 2 - 8, toy.body.position.y + height - oldHeight))
        if (Math.abs(ratio - 1) > .001) Body.scale(toy.body, ratio, ratio)
        Body.setPosition(toy.body, { x, y })
        Body.setVelocity(toy.body, { x: toy.body.velocity.x * ratio, y: toy.body.velocity.y * ratio })
        if (toy.node) { toy.node.style.width = `${toy.config.width * unit}px`; toy.node.style.height = `${toy.config.height * unit}px` }
        toy.scale = unit
      }
      draw()
    }
    for (const [index, config] of footerToys.entries()) {
      const scale = Math.min(.72, width / 720 * .72)
      const x = Math.max(config.width * scale / 2 + 4, Math.min(width - config.width * scale / 2 - 4, config.x * width / 720))
      const y = Math.max(config.height * scale / 2 + 8, height - config.floorLift * scale - config.height * scale / 2)
      const shape = config.shape === 'circle'
        ? Bodies.circle(x, y, Math.max(config.width, config.height) * scale / 2, { label: config.id, density: config.density, friction: config.friction, frictionAir: config.air, restitution: config.restitution, sleepThreshold: 40 })
        : config.shape === 'trapezoid'
          ? Bodies.trapezoid(x, y, config.width * scale, config.height * scale, .34, { label: config.id, density: config.density, friction: config.friction, frictionAir: config.air, restitution: config.restitution, sleepThreshold: 40 })
          : Bodies.rectangle(x, y, config.width * scale, config.height * scale, { label: config.id, density: config.density, friction: config.friction, frictionAir: config.air, restitution: config.restitution, sleepThreshold: 40 })
      const node = stage.querySelector<HTMLButtonElement>(`[data-pile-item="${config.id}"]`)
      toysRef.current.push({ config, body: shape, node, scale, baseZ: 2 + index })
      Composite.add(engine.world, shape)
    }
    bounds()

    function react(toy: FooterToy) {
      const reaction = toyReactions[toy.id]
      if (!reaction) return
      const current = reactionRef.current
      const now = performance.now()
      if (now - current.time < reaction.cooldownMs || current.priority > reaction.priority) return
      current.text = reaction.dialogue; current.priority = reaction.priority; current.time = now
      window.clearTimeout(current.timer)
      setSpeech(reaction.dialogue); setExpression(reaction.expression)
      window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { message: reaction.dialogue, expression: reaction.expression, priority: reaction.priority } }))
      current.timer = window.setTimeout(() => { setSpeech(''); setExpression('neutral'); current.priority = 0 }, reaction.durationMs)
    }
    function collisions(event: IEventCollision<Matter.Engine>) {
      if (!character) return
      for (const pair of event.pairs) {
        const hit = pair.bodyA === character ? pair.bodyB : pair.bodyB === character ? pair.bodyA : null
        if (!hit) continue
        const toy = toysRef.current.find(item => item.body === hit)
        if (toy) react(toy.config)
      }
    }
    Events.on(engine, 'collisionStart', collisions)

    function shouldRun() {
      if (disposed || !visibleRef.current || document.hidden) return false
      return Boolean(dragRef.current || toysRef.current.some(toy => !toy.body.isSleeping && (Math.abs(toy.body.velocity.x) + Math.abs(toy.body.velocity.y) + Math.abs(toy.body.angularVelocity) > .012)))
    }
    function tick(time: number) {
      frameRef.current = 0
      if (!shouldRun()) { draw(); return }
      const elapsed = Math.min(64, Math.max(0, time - (lastFrameRef.current || time)))
      lastFrameRef.current = time; accumulatorRef.current += elapsed
      let steps = 0
      while (accumulatorRef.current >= fixedDelta && steps < 4) { Engine.update(engine, fixedDelta); accumulatorRef.current -= fixedDelta; steps++ }
      draw()
      frameRef.current = requestAnimationFrame(tick)
    }
    function wake() {
      if (!frameRef.current && visibleRef.current && !document.hidden) { lastFrameRef.current = 0; frameRef.current = requestAnimationFrame(tick) }
    }
    wakeRef.current = wake
    const observer = new IntersectionObserver(([entry]) => { visibleRef.current = entry.isIntersecting; if (entry.isIntersecting) wake(); else if (frameRef.current) { cancelAnimationFrame(frameRef.current); frameRef.current = 0 } }, { rootMargin: '120px' })
    const resize = new ResizeObserver(() => { bounds(); wake() })
    const visibility = () => { if (document.hidden && frameRef.current) { cancelAnimationFrame(frameRef.current); frameRef.current = 0 } else if (!document.hidden) wake() }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedRef.current = reduced.matches
    const reducedChange = () => { reducedRef.current = reduced.matches; if (reduced.matches) { for (const toy of toysRef.current) { Body.setVelocity(toy.body, { x: 0, y: 0 }); Body.setAngularVelocity(toy.body, 0) } draw() } }
    observer.observe(stage); resize.observe(stage); document.addEventListener('visibilitychange', visibility); reduced.addEventListener('change', reducedChange)
    draw()
    return () => { disposed = true; wakeRef.current = () => {}; observer.disconnect(); resize.disconnect(); document.removeEventListener('visibilitychange', visibility); reduced.removeEventListener('change', reducedChange); Events.off(engine, 'collisionStart', collisions); if (frameRef.current) cancelAnimationFrame(frameRef.current); window.clearTimeout(reactionRef.current.timer); Engine.clear(engine); Composite.clear(engine.world, false); toysRef.current = []; engineRef.current = null }
  }, [])

  function point(event: PointerEvent<HTMLButtonElement>) {
    const rect = stageRef.current?.getBoundingClientRect()
    return rect ? { x: event.clientX - rect.left, y: event.clientY - rect.top } : { x: event.clientX, y: event.clientY }
  }
  function begin(event: PointerEvent<HTMLButtonElement>, id: string) {
    if (event.button !== 0 || dragRef.current) return
    const item = toysRef.current.find(toy => toy.config.id === id)
    if (!item) return
    event.preventDefault(); const p = point(event); const body = item.body
    Body.setVelocity(body, { x: 0, y: 0 }); Body.setAngularVelocity(body, 0); item.node?.setPointerCapture(event.pointerId)
    dragRef.current = { id, pointerId: event.pointerId, offsetX: body.position.x - p.x, offsetY: body.position.y - p.y, x: p.x, y: p.y, lastX: p.x, lastY: p.y, lastTime: performance.now(), vx: 0, vy: 0, moved: 0 }
    Body.setStatic(body, true); Sleeping.set(body, false); if (item.node) item.node.style.zIndex = '30'
    root.current?.classList.add('is-interacting'); wakeRef.current()
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current; if (!drag || drag.pointerId !== event.pointerId) return
    const item = toysRef.current.find(toy => toy.config.id === drag.id); if (!item) return
    const p = point(event); const now = performance.now(); const dt = Math.max(1, now - drag.lastTime)
    const dx = p.x - drag.lastX; const dy = p.y - drag.lastY
    drag.vx = drag.vx * .35 + dx / dt * .65; drag.vy = drag.vy * .35 + dy / dt * .65
    drag.moved += Math.hypot(dx, dy); drag.x = p.x; drag.y = p.y; drag.lastX = p.x; drag.lastY = p.y; drag.lastTime = now
    Body.setPosition(item.body, { x: p.x + drag.offsetX, y: p.y + drag.offsetY }); Body.setVelocity(item.body, { x: 0, y: 0 }); Body.setAngle(item.body, item.body.angle + dx * .0008)
    const character = characterRef.current
    character?.style.setProperty('--look-x', `${Math.max(-1, Math.min(1, (p.x - (stageRef.current?.clientWidth ?? 0) * .7) / 160)) * 1.1}px`)
    character?.style.setProperty('--look-y', `${Math.max(-1, Math.min(1, (p.y - (stageRef.current?.clientHeight ?? 0) * .45) / 160)) * .6}px`)
    const itemNode = item.node; if (itemNode) itemNode.style.transform = `translate3d(${item.body.position.x - item.config.width * item.scale / 2}px, ${item.body.position.y - item.config.height * item.scale / 2}px, 0) rotate(${item.body.angle}rad)`
  }
  function end(event: PointerEvent<HTMLButtonElement>, id: string, cancelled = false) {
    const drag = dragRef.current; if (!drag || drag.id !== id || drag.pointerId !== event.pointerId) return
    const item = toysRef.current.find(toy => toy.config.id === id); dragRef.current = null
    if (item) {
      Body.setStatic(item.body, false); Sleeping.set(item.body, false)
      const factor = reducedRef.current || cancelled ? 0 : 16.667
      Body.setVelocity(item.body, { x: Math.max(-42, Math.min(42, drag.vx * factor)), y: Math.max(-42, Math.min(42, drag.vy * factor)) })
      Body.setAngularVelocity(item.body, reducedRef.current ? 0 : Math.max(-.22, Math.min(.22, drag.vx * .018)))
      if (item.node) item.node.style.zIndex = String(item.baseZ)
      if (drag.moved > 16 && !cancelled) wakeScene()
      else reactItem(id)
    }
    root.current?.classList.remove('is-interacting')
    const character = characterRef.current; character?.style.setProperty('--look-x', '0px'); character?.style.setProperty('--look-y', '0px')
  }
  function wakeScene() {
    wakeRef.current()
  }
  function reactItem(id: string) {
    const config = footerToys.find(item => item.id === id)
    if (!config) return
    const item = toysRef.current.find(toy => toy.config.id === id)
    if (!item) return
    const stage = stageRef.current
    const portraitRect = characterRef.current?.getBoundingClientRect()
    const stageRect = stage?.getBoundingClientRect()
    if (portraitRect && stageRect) {
      const character = { x: portraitRect.left + portraitRect.width / 2 - stageRect.left, y: portraitRect.top + portraitRect.height / 2 - stageRect.top }
      if (Math.hypot(item.body.position.x - character.x, item.body.position.y - character.y) > 240) return
    }
    const reaction = toyReactions[id]; if (!reaction) return
    const state = reactionRef.current; const now = performance.now()
    if (now - state.time < reaction.cooldownMs || state.priority > reaction.priority) return
    state.text = reaction.dialogue; state.priority = reaction.priority; state.time = now
    window.clearTimeout(state.timer); setSpeech(reaction.dialogue); setExpression(reaction.expression)
    window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { message: reaction.dialogue, expression: reaction.expression, priority: reaction.priority } }))
    state.timer = window.setTimeout(() => { setSpeech(''); setExpression('neutral'); state.priority = 0 }, reaction.durationMs)
  }
  function tidy() {
    const stage = stageRef.current; if (!stage) return
    triggerHaptic('poof'); root.current?.classList.remove('is-interacting'); dragRef.current = null
    const duration = reducedRef.current ? 0 : .55
    tidyTweensRef.current.forEach(tween => tween.kill())
    tidyTweensRef.current = []
    toysRef.current.forEach((toy, index) => {
      const config = toy.config; const width = stage.clientWidth; const x = Math.max(config.width * toy.scale / 2 + 4, Math.min(width - config.width * toy.scale / 2 - 4, config.x * width / 720))
      const y = stage.clientHeight - config.floorLift * toy.scale - config.height * toy.scale / 2
      const tween = { x: toy.body.position.x, y: toy.body.position.y, angle: toy.body.angle }
      gsap.killTweensOf(tween)
      Body.setStatic(toy.body, true)
      const reset = gsap.to(tween, { x, y, angle: 0, duration, delay: duration ? index * .018 : 0, ease: 'power2.out', onUpdate: () => { Body.setPosition(toy.body, { x: tween.x, y: tween.y }); Body.setAngle(toy.body, tween.angle); Body.setVelocity(toy.body, { x: 0, y: 0 }); Body.setAngularVelocity(toy.body, 0); toy.node?.classList.add('is-resetting'); drawScene() }, onComplete: () => { Body.setStatic(toy.body, false); toy.node?.classList.remove('is-resetting'); toy.node && (toy.node.style.zIndex = String(toy.baseZ)); wakeScene() } })
      tidyTweensRef.current.push(reset)
    })
    setStatus('Pile tidied up.'); setTidyCount(n => n + 1)
  }
  function onKey(event: KeyboardEvent<HTMLButtonElement>, id: string) {
    const item = toysRef.current.find(toy => toy.config.id === id); if (!item) return
    if (event.key === 'Home') { event.preventDefault(); tidy(); return }
    const delta: Record<string, { x: number; y: number }> = { ArrowLeft: { x: -step, y: 0 }, ArrowRight: { x: step, y: 0 }, ArrowUp: { x: 0, y: -step }, ArrowDown: { x: 0, y: step } }
    if (!delta[event.key]) return
    event.preventDefault(); Body.translate(item.body, delta[event.key]); Body.setVelocity(item.body, { x: 0, y: 0 }); Body.setAngularVelocity(item.body, 0); drawScene(); setStatus(`${item.config.label} moved.`)
  }
  function drawScene() { for (const item of toysRef.current) if (item.node) item.node.style.transform = `translate3d(${item.body.position.x - item.config.width * item.scale / 2}px, ${item.body.position.y - item.config.height * item.scale / 2}px, 0) rotate(${item.body.angle}rad)` }

  return <section className="draggable-pile" ref={root} aria-labelledby="pile-title">
    <div className="pile-closing"><h2 data-reveal>done for the day? go do something fun :)</h2><Link to="/human">read the human side <span aria-hidden="true">→</span></Link></div>
    <div className="pile-heading" data-reveal><h3 id="pile-title">my “maybe I’ll use this someday” pile</h3><div className="pile-actions"><span>drag it, throw it, </span><button type="button" data-haptic="poof" onClick={tidy}>tidy up</button></div></div>
    <div className="pile-stage" ref={stageRef} data-reveal>
      <div className={`pile-character${expression !== 'neutral' ? ` is-${expression}` : ''}`} ref={characterRef} data-expression={expression} role="img" aria-label="Original illustrated character reacting to the things in the pile">
        <div className="pile-character-art"><img className="character-base character-light" src="/avatar/me.webp" alt="" /><img className="character-base character-dark" src="/avatar/me-dark.svg" alt="" /><img className="character-brow character-light" src="/avatar/brow-l.webp" alt="" /><img className="character-brow character-dark" src="/avatar/brow-l-dark.svg" alt="" /><img className="character-brow character-light" src="/avatar/brow-r.webp" alt="" /><img className="character-brow character-dark" src="/avatar/brow-r-dark.svg" alt="" /><div className="avatar-face-overlay" dangerouslySetInnerHTML={{ __html: faceOverlay.replaceAll('me1-', 'footer-me-') }} /></div>
      </div>
      {speech && <span className="pile-speech" role="status" aria-live="polite">{speech}</span>}
      {footerToys.map((toy, index) => <button key={toy.id} ref={node => { const current = toysRef.current.find(value => value.config.id === toy.id); if (current) current.node = node }} type="button" className="pile-object" data-pile-item={toy.id} aria-label={`${toy.label}. Drag to throw, use arrow keys to move, or Home to tidy the pile.`} style={{ '--toy-z': String(2 + index), width: `${toy.width * Math.min(.72, (stageRef.current?.clientWidth ?? 720) / 720 * .72)}px`, height: `${toy.height * Math.min(.72, (stageRef.current?.clientWidth ?? 720) / 720 * .72)}px` } as CSSProperties} onPointerDown={event => begin(event, toy.id)} onPointerMove={move} onPointerUp={event => end(event, toy.id)} onPointerCancel={event => end(event, toy.id, true)} onKeyDown={event => onKey(event, toy.id)}><span className="pile-object-art" dangerouslySetInnerHTML={{ __html: art[toy.id] }} /></button>)}
    </div>
    <span className="visually-hidden" aria-live="polite">{status}{tidyCount ? ` ${tidyCount}` : ''}</span>
  </section>
}
