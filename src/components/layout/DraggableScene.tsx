import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type KeyboardEvent, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import * as Matter from 'matter-js'
import { Bodies, Body, Composite, Constraint, Engine, Events, Sleeping, type IEventCollision } from 'matter-js'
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
const fixedDelta = 1000 / 120
const maxSubsteps = 10
const maxVelocity = 28
const pointerSpeedLimit = .72
const toSvg = (source: string) => source.replace(/width="\d+" height="\d+"/, 'width="100%" height="100%"')
type LiveToy = { config: FooterToy; body: Matter.Body; node: HTMLButtonElement | null; scale: number; baseZ: number }
type DragState = { id: string; pointerId: number; constraint: Matter.Constraint; x: number; y: number; lastX: number; lastY: number; lastTime: number; vx: number; vy: number; moved: number }
type Reaction = { message?: string | null; expression?: 'neutral' | 'happy' | 'curious' | 'surprised' | 'sleepy' | 'ticklish'; priority?: number; durationMs?: number; kind?: 'pickup' | 'impact' | 'sleep' | 'wake'; impact?: number; direction?: number }

const dynamicOptions = (config: FooterToy) => ({ label: config.id, density: config.density, friction: config.friction, frictionStatic: Math.min(1, config.friction * 1.5), frictionAir: config.air, restitution: config.restitution, sleepThreshold: 45, slop: .015 })

function createToyBody(config: FooterToy, x: number, y: number, scale: number) {
  const width = (config.bodyWidth ?? config.width) * scale
  const height = (config.bodyHeight ?? config.height) * scale
  const options = dynamicOptions(config)
  if (config.shape === 'circle') return Bodies.circle(x, y, Math.min(width, height) / 2, options)
  if (config.shape === 'trapezoid') return Bodies.trapezoid(x, y, width, height, .34, options)
  if (config.shape === 'feather') {
    const points = [
      { x, y: y - height / 2 }, { x: x + width * .26, y: y - height * .28 }, { x: x + width / 2, y: y - height * .06 },
      { x: x + width * .38, y: y + height * .18 }, { x: x + width * .2, y: y + height * .38 }, { x, y: y + height / 2 },
      { x: x - width * .2, y: y + height * .38 }, { x: x - width * .38, y: y + height * .18 }, { x: x - width / 2, y: y - height * .06 },
      { x: x - width * .26, y: y - height * .28 },
    ]
    return Bodies.fromVertices(x, y, [points], options, true)
  }
  if (config.shape === 'duck') {
    const torso = Bodies.circle(x - width * .06, y + height * .03, height * .34, options)
    const head = Bodies.circle(x + width * .19, y - height * .25, height * .2, options)
    const bill = Bodies.trapezoid(x + width * .39, y - height * .2, width * .23, height * .12, .16, options)
    return Body.create({ label: config.id, parts: [torso, head, bill], density: config.density, friction: config.friction, frictionStatic: Math.min(1, config.friction * 1.5), frictionAir: config.air, restitution: config.restitution, slop: .015 })
  }
  if (config.shape === 'hourglass') {
    const capWidth = width * .78, capHeight = height * .38
    const top = Bodies.trapezoid(x, y - height * .28, capWidth, capHeight, .34, options)
    const neck = Bodies.rectangle(x, y, width * .2, height * .28, options)
    const bottom = Bodies.trapezoid(x, y + height * .28, capWidth, capHeight, .34, { ...options, angle: Math.PI })
    return Body.create({ label: config.id, parts: [top, neck, bottom], density: config.density, friction: config.friction, frictionStatic: Math.min(1, config.friction * 1.5), frictionAir: config.air, restitution: config.restitution, slop: .015 })
  }
  if (config.shape === 'magnifier') {
    const lens = Bodies.circle(x - width * .22, y - height * .15, height * .37, options)
    const handle = Bodies.rectangle(x + width * .24, y + height * .18, width * .58, Math.max(4 * scale, height * .14), { ...options, angle: .58 })
    return Body.create({ label: config.id, parts: [lens, handle], density: config.density, friction: config.friction, frictionStatic: Math.min(1, config.friction * 1.5), frictionAir: config.air, restitution: config.restitution, slop: .015 })
  }
  const chamfer = (config.chamfer ?? 5) * scale
  return Bodies.rectangle(x, y, Math.max(6 * scale, width), Math.max(4 * scale, height), { ...options, chamfer: { radius: Math.min(chamfer, width / 3, height / 3) } })
}

function clamp(value: number, min: number, max: number) { return Math.max(min, Math.min(max, value)) }

export default function DraggableScene() {
  const root = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<Matter.Engine | null>(null)
  const toysRef = useRef<LiveToy[]>([])
  const dragRef = useRef<DragState | null>(null)
  const frameRef = useRef(0)
  const wakeRef = useRef<() => void>(() => {})
  const lastFrameRef = useRef(0)
  const accumulatorRef = useRef(0)
  const visibleRef = useRef(false)
  const startedRef = useRef(false)
  const reducedRef = useRef(false)
  const dropTimersRef = useRef<number[]>([])
  const tidyTweensRef = useRef<gsap.core.Tween[]>([])
  const reactionRef = useRef({ priority: 0, time: 0, timer: 0 as number | ReturnType<typeof setTimeout> })
  const characterRef = useRef<HTMLDivElement>(null)
  const [speech, setSpeech] = useState('')
  const [expression, setExpression] = useState<'neutral' | 'happy' | 'curious' | 'surprised' | 'sleepy' | 'ticklish'>('neutral')
  const [status, setStatus] = useState('')
  const [tidyCount, setTidyCount] = useState(0)
  const art = useMemo(() => Object.fromEntries(Object.entries(svgById).map(([id, svg]) => [id, toSvg(svg)])), [])

  useEffect(() => {
    const onReaction = (event: Event) => {
      const detail = (event as CustomEvent<Reaction>).detail ?? {}
      if (event.type === 'portfolio:avatar-sleep') { setExpression('sleepy'); setSpeech(''); return }
      if (event.type === 'portfolio:avatar-wake') detail.kind = 'wake'
      if (detail.kind === 'sleep') { setExpression('sleepy'); return }
      if (detail.kind === 'wake') {
        const art = characterRef.current?.querySelector<HTMLElement>('.pile-character-art')
        if (!art) return
        setExpression('sleepy')
        const pupils = art.querySelectorAll('.me-pupil')
        const lids = art.querySelectorAll('.me-eyelid')
        gsap.killTweensOf([art, ...(pupils ? [...pupils] : []), ...(lids ? [...lids] : [])])
        gsap.set(lids, { opacity: 1 }); gsap.set(pupils, { scaleY: .02 })
        gsap.timeline({ onComplete: () => { setExpression('curious'); setSpeech(detail.message ?? "you're back. i didn't go anywhere."); setTimeout(() => setSpeech(''), 2600) } })
          .to({}, { duration: .24 })
          .to(lids, { opacity: 0, duration: .16, ease: 'power2.out' })
          .to(pupils, { scaleY: 1, duration: .22, ease: 'back.out(2)' }, '<')
          .fromTo(art, { rotation: -2, y: 2 }, { rotation: 0, y: 0, duration: .36, ease: 'power2.out' }, '<')
        return
      }
      const state = reactionRef.current
      if ((detail.priority ?? 1) < state.priority && performance.now() - state.time < 900) return
      window.clearTimeout(state.timer)
      setSpeech(detail.message ?? '')
      setExpression(detail.expression ?? 'neutral')
      state.priority = detail.priority ?? 1; state.time = performance.now()
      if (detail.kind === 'impact') shakeCharacter(detail.impact ?? 1, detail.direction ?? 1)
      if (detail.message) state.timer = window.setTimeout(() => { setSpeech(''); setExpression('neutral'); state.priority = 0 }, detail.durationMs ?? 2600)
    }
    function shakeCharacter(impact: number, direction: number) {
      const art = characterRef.current?.querySelector<HTMLElement>('.pile-character-art')
      if (!art || reducedRef.current) return
      const magnitude = clamp(impact * .11, 1.2, 5.5)
      gsap.killTweensOf(art)
      gsap.timeline().to(art, { x: -direction * magnitude, rotation: -direction * magnitude * .16, duration: .075, ease: 'power2.out' })
        .to(art, { x: direction * magnitude * .65, rotation: direction * magnitude * .1, duration: .09, ease: 'power2.inOut' })
        .to(art, { x: -direction * magnitude * .25, rotation: -direction * magnitude * .04, duration: .1, ease: 'power2.inOut' })
        .to(art, { x: 0, rotation: 0, duration: .16, ease: 'power2.out' })
    }
    window.addEventListener('portfolio:avatar-speech', onReaction)
    window.addEventListener('portfolio:avatar-sleep', onReaction)
    window.addEventListener('portfolio:avatar-wake', onReaction)
    return () => {
      window.removeEventListener('portfolio:avatar-speech', onReaction)
      window.removeEventListener('portfolio:avatar-sleep', onReaction)
      window.removeEventListener('portfolio:avatar-wake', onReaction)
      window.clearTimeout(reactionRef.current.timer)
    }
  }, [])

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const scene = stage
    const engine = Engine.create({ enableSleeping: true, positionIterations: 12, velocityIterations: 10, constraintIterations: 5 })
    engine.gravity.x = 0
    engine.gravity.y = 1.08
    engine.gravity.scale = .001
    engineRef.current = engine
    let unit = Math.min(.72, stage.clientWidth / 720 * .72)
    let width = stage.clientWidth
    let height = stage.clientHeight
    let floor: Matter.Body | null = null
    let leftWall: Matter.Body | null = null
    let rightWall: Matter.Body | null = null
    let characterBodies: Matter.Body[] = []
    let disposed = false
    const preStep = new WeakMap<Matter.Body, Matter.Vector>()

    function draw() {
      for (const toy of toysRef.current) {
        const el = toy.node
        if (!el) continue
        const x = toy.body.position.x - toy.config.width * toy.scale / 2
        const y = toy.body.position.y - toy.config.height * toy.scale / 2
        el.style.transform = `translate3d(${x.toFixed(3)}px, ${y.toFixed(3)}px, 0) rotate(${toy.body.angle.toFixed(5)}rad)`
        el.dataset.physicsX = toy.body.position.x.toFixed(2)
        el.dataset.physicsY = toy.body.position.y.toFixed(2)
        el.dataset.physicsAngle = toy.body.angle.toFixed(4)
        el.dataset.physicsSleeping = String(toy.body.isSleeping)
      }
    }
    function removeBoundaries() {
      if (floor) Composite.remove(engine.world, floor)
      if (leftWall) Composite.remove(engine.world, leftWall)
      if (rightWall) Composite.remove(engine.world, rightWall)
      characterBodies.forEach(body => Composite.remove(engine.world, body))
    }
    function installBoundaries() {
      const wall = Math.max(32, 46 * unit)
      floor = Bodies.rectangle(width / 2, height + wall / 2 - 1, width + wall * 2, wall, { isStatic: true, label: 'scene-floor', friction: .92, restitution: .035, slop: .01 })
      leftWall = Bodies.rectangle(-wall / 2 + 1, height / 2, wall, height * 3, { isStatic: true, label: 'scene-left', friction: .7, restitution: .12, slop: .01 })
      rightWall = Bodies.rectangle(width + wall / 2 - 1, height / 2, wall, height * 3, { isStatic: true, label: 'scene-right', friction: .7, restitution: .12, slop: .01 })
      const characterWidth = Math.min(230, width * .33)
      const cx = width - characterWidth * .5 - 24 * unit
      const cy = height - characterWidth * .5 - 16 * unit
      const head = Bodies.circle(cx, cy - characterWidth * .12, characterWidth * .2, { isStatic: true, label: 'character-head', friction: .82, restitution: .02, slop: .01 })
      const torso = Bodies.trapezoid(cx, cy + characterWidth * .24, characterWidth * .32, characterWidth * .35, .32, { isStatic: true, label: 'character-torso', friction: .82, restitution: .025, slop: .01 })
      const shoulder = Bodies.rectangle(cx, cy + characterWidth * .04, characterWidth * .52, characterWidth * .12, { isStatic: true, label: 'character-shoulders', chamfer: { radius: characterWidth * .05 }, friction: .82, restitution: .025, slop: .01 })
      characterBodies = [head, torso, shoulder]
      Composite.add(engine.world, [floor, leftWall, rightWall, ...characterBodies])
    }
    function bounds() {
      const oldWidth = width, oldHeight = height, oldUnit = unit
      width = scene.clientWidth; height = scene.clientHeight
      if (!width || !height) return
      unit = Math.min(.72, width / 720 * .72)
      removeBoundaries(); installBoundaries()
      const ratioX = oldWidth ? width / oldWidth : 1
      const ratio = oldUnit ? unit / oldUnit : 1
      for (const toy of toysRef.current) {
        if (Math.abs(ratio - 1) > .001) Body.scale(toy.body, ratio, ratio)
        const halfW = toy.body.bounds.max.x - toy.body.bounds.min.x
        const halfH = toy.body.bounds.max.y - toy.body.bounds.min.y
        const x = clamp(toy.body.position.x * ratioX, halfW / 2 + 4, width - halfW / 2 - 4)
        const y = Math.min(toy.body.position.y + height - oldHeight, height - halfH / 2 - 4)
        Body.setPosition(toy.body, { x, y })
        Body.setVelocity(toy.body, { x: toy.body.velocity.x * ratio, y: toy.body.velocity.y * ratio })
        if (toy.node) { toy.node.style.width = `${toy.config.width * unit}px`; toy.node.style.height = `${toy.config.height * unit}px` }
        toy.scale = unit
      }
      const drag = dragRef.current
      if (drag) { drag.x = clamp(drag.x * ratioX, 8, width - 8); drag.y = clamp(drag.y + height - oldHeight, 8, height - 8); drag.constraint.pointA = { x: drag.x, y: drag.y } }
      draw()
    }

    installBoundaries()
    const poses = footerToys.map((config, index) => {
      const bodyWidth = (config.bodyWidth ?? config.width) * unit
      const bodyHeight = (config.bodyHeight ?? config.height) * unit
      const x = clamp(config.x * width / 720, bodyWidth / 2 + 5, width - bodyWidth / 2 - 5)
      const above = footerToys.slice(0, index).reduce((sum, item) => sum + item.height * unit * .78 + 18, 0)
      const y = -bodyHeight / 2 - 32 - above
      const body = createToyBody(config, x, y, unit)
      Body.setStatic(body, true)
      Body.setAngle(body, index % 2 ? -.035 : .035)
      const node = scene.querySelector<HTMLButtonElement>(`[data-pile-item="${config.id}"]`)
      const toy = { config, body, node, scale: unit, baseZ: 2 + index }
      toysRef.current.push(toy)
      Composite.add(engine.world, body)
      return toy
    })
    draw()

    function emitReaction(toy: FooterToy, kind: 'pickup' | 'impact', impact = 0, direction = 1) {
      const reaction = toyReactions[toy.id]
      if (!reaction) return
      const state = reactionRef.current
      const now = performance.now()
      if (now - state.time < reaction.cooldownMs || state.priority > reaction.priority) return
      state.priority = reaction.priority; state.time = now
      window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { message: reaction.dialogue, expression: reaction.expression, priority: reaction.priority, durationMs: reaction.durationMs, kind, impact, direction } }))
    }
    function recoverOutOfBounds() {
      for (const toy of toysRef.current) {
        const body = toy.body
        const bounds = body.bounds
        let x = body.position.x, y = body.position.y, vx = body.velocity.x, vy = body.velocity.y
        const halfW = (bounds.max.x - bounds.min.x) / 2, halfH = (bounds.max.y - bounds.min.y) / 2
        let changed = false
        if (bounds.min.x < -2) { x += -bounds.min.x + 2; vx = Math.abs(vx) * .38; changed = true }
        if (bounds.max.x > width + 2) { x -= bounds.max.x - width + 2; vx = -Math.abs(vx) * .38; changed = true }
        if (bounds.min.y < -Math.max(140, height * .45)) { y = halfH + 2; vy = Math.abs(vy) * .24; changed = true }
        if (bounds.max.y > height + 3) { y -= bounds.max.y - height + 3; vy = -Math.abs(vy) * .22; changed = true }
        if (changed) { Body.setPosition(body, { x: clamp(x, halfW + 2, width - halfW - 2), y: clamp(y, halfH + 1, height - halfH - 1) }); Body.setVelocity(body, { x: vx, y: vy }); Sleeping.set(body, false) }
        if (body.speed > maxVelocity) Body.setVelocity(body, { x: body.velocity.x * maxVelocity / body.speed, y: body.velocity.y * maxVelocity / body.speed })
      }
    }
    Events.on(engine, 'beforeUpdate', () => { for (const toy of toysRef.current) preStep.set(toy.body, { ...toy.body.velocity }) })
    Events.on(engine, 'collisionStart', (event: IEventCollision<Matter.Engine>) => {
      for (const pair of event.pairs) {
        const charBody = [pair.bodyA, pair.bodyB].find(body => body.label.startsWith('character-'))
        if (!charBody) continue
        const hit = pair.bodyA === charBody ? pair.bodyB : pair.bodyA
        const toy = toysRef.current.find(item => item.body === hit || hit.parent === item.body)
        if (!toy) continue
        const velocity = preStep.get(toy.body) ?? toy.body.velocity
        const impact = Math.hypot(velocity.x, velocity.y)
        if (impact < 1.5) continue
        const direction = toy.body.position.x < charBody.position.x ? 1 : -1
        emitReaction(toy.config, 'impact', impact, direction)
      }
    })

    function shouldRun() {
      return !disposed && visibleRef.current && !document.hidden && (Boolean(dragRef.current) || dropTimersRef.current.length > 0 || tidyTweensRef.current.some(tween => tween.isActive()) || toysRef.current.some(toy => !toy.body.isSleeping && (toy.body.speed > .012 || Math.abs(toy.body.angularVelocity) > .012)))
    }
    function tick(time: number) {
      frameRef.current = 0
      if (!shouldRun()) { draw(); return }
      const elapsed = Math.min(80, Math.max(0, time - (lastFrameRef.current || time)))
      lastFrameRef.current = time
      accumulatorRef.current = Math.min(accumulatorRef.current + elapsed, fixedDelta * maxSubsteps)
      let steps = 0
      while (accumulatorRef.current >= fixedDelta && steps < maxSubsteps) { Engine.update(engine, fixedDelta); recoverOutOfBounds(); accumulatorRef.current -= fixedDelta; steps++ }
      draw()
      frameRef.current = requestAnimationFrame(tick)
    }
    function wake() {
      if (!frameRef.current && visibleRef.current && !document.hidden) { lastFrameRef.current = 0; frameRef.current = requestAnimationFrame(tick) }
    }
    wakeRef.current = wake
    function startDrop() {
      if (startedRef.current) return
      startedRef.current = true
      scene.dataset.dropStarted = 'true'
      if (reducedRef.current) {
        for (const toy of toysRef.current) { Body.setStatic(toy.body, false); Body.setPosition(toy.body, restingPosition(toy, width, height)); Body.setAngle(toy.body, 0); Body.setVelocity(toy.body, { x: 0, y: 0 }) }
        draw(); return
      }
      poses.forEach((toy, index) => {
        const timer = window.setTimeout(() => {
          Body.setStatic(toy.body, false); Sleeping.set(toy.body, false)
          Body.setVelocity(toy.body, { x: (index % 2 ? -1 : 1) * .25, y: 0 })
          dropTimersRef.current = dropTimersRef.current.filter(item => item !== timer)
          wake()
        }, index * 92)
        dropTimersRef.current.push(timer)
      })
      wake()
    }
    function onVisibility() {
      if (document.hidden) {
        if (frameRef.current) cancelAnimationFrame(frameRef.current)
        frameRef.current = 0
        const active = dragRef.current
        if (active) {
          Composite.remove(engine.world, active.constraint)
          Body.setVelocity(toysRef.current.find(toy => toy.config.id === active.id)!.body, { x: 0, y: 0 })
          dragRef.current = null
          root.current?.classList.remove('is-interacting')
        }
      } else wake()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting
      if (entry.isIntersecting) { startDrop(); wake() }
      else if (frameRef.current) { cancelAnimationFrame(frameRef.current); frameRef.current = 0 }
    }, { rootMargin: '180px 0px' })
    const resize = new ResizeObserver(() => { bounds(); wake() })
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedRef.current = reduced.matches
    const reducedChange = () => {
      reducedRef.current = reduced.matches
      if (reduced.matches) {
        dropTimersRef.current.forEach(window.clearTimeout); dropTimersRef.current = []
        for (const toy of toysRef.current) { Body.setVelocity(toy.body, { x: 0, y: 0 }); Body.setAngularVelocity(toy.body, 0); if (!toy.body.isStatic) Body.setStatic(toy.body, true) }
        tidyTweensRef.current.forEach(tween => tween.progress(1))
        if (!startedRef.current) startDrop()
        draw()
      } else if (startedRef.current) {
        toysRef.current.forEach(toy => { if (toy.body.isStatic) Body.setStatic(toy.body, false) })
        wake()
      }
    }
    observer.observe(stage); resize.observe(stage); document.addEventListener('visibilitychange', onVisibility); reduced.addEventListener('change', reducedChange)
    return () => {
      disposed = true; wakeRef.current = () => {}
      observer.disconnect(); resize.disconnect(); document.removeEventListener('visibilitychange', onVisibility); reduced.removeEventListener('change', reducedChange)
      dropTimersRef.current.forEach(window.clearTimeout); tidyTweensRef.current.forEach(tween => tween.kill())
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
      window.clearTimeout(reactionRef.current.timer)
      Engine.clear(engine); Composite.clear(engine.world, false); toysRef.current = []; engineRef.current = null
    }
  }, [])

  function point(event: PointerEvent<HTMLButtonElement>) {
    const rect = stageRef.current?.getBoundingClientRect()
    return rect ? { x: event.clientX - rect.left, y: event.clientY - rect.top } : { x: event.clientX, y: event.clientY }
  }
  function begin(event: PointerEvent<HTMLButtonElement>, id: string) {
    if ((event.button !== 0 && event.pointerType === 'mouse') || dragRef.current) return
    const item = toysRef.current.find(toy => toy.config.id === id)
    if (!item || item.body.isStatic) return
    event.preventDefault()
    const p = point(event), body = item.body
    const localX = p.x - body.position.x, localY = p.y - body.position.y
      const constraint = Constraint.create({ bodyB: body, pointA: { x: p.x, y: p.y }, pointB: { x: localX * Math.cos(body.angle) + localY * Math.sin(body.angle), y: -localX * Math.sin(body.angle) + localY * Math.cos(body.angle) }, length: 0, stiffness: .24, damping: .18 })
    dragRef.current = { id, pointerId: event.pointerId, constraint, x: p.x, y: p.y, lastX: p.x, lastY: p.y, lastTime: performance.now(), vx: 0, vy: 0, moved: 0 }
    Composite.add(engineRef.current!.world, constraint)
    item.node?.setPointerCapture(event.pointerId)
    if (item.node) { item.node.style.zIndex = '30'; item.node.classList.add('is-dragging') }
    Sleeping.set(body, false); root.current?.classList.add('is-interacting'); wakeRef.current()
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const item = toysRef.current.find(toy => toy.config.id === drag.id)
    const stage = stageRef.current
    if (!item || !stage) return
    const p = point(event), dx = p.x - drag.lastX, dy = p.y - drag.lastY, now = performance.now(), dt = Math.max(1, now - drag.lastTime)
    const step = Math.hypot(dx, dy), maxStep = Math.max(6, dt * pointerSpeedLimit), scale = step > maxStep ? maxStep / step : 1
    const nextX = clamp(drag.x + dx * scale, (item.body.bounds.max.x - item.body.bounds.min.x) / 2 + 2, stage.clientWidth - (item.body.bounds.max.x - item.body.bounds.min.x) / 2 - 2)
    const nextY = clamp(drag.y + dy * scale, (item.body.bounds.max.y - item.body.bounds.min.y) / 2 + 2, stage.clientHeight - (item.body.bounds.max.y - item.body.bounds.min.y) / 2 - 2)
    drag.vx = drag.vx * .35 + (nextX - drag.x) / dt * .65
    drag.vy = drag.vy * .35 + (nextY - drag.y) / dt * .65
    drag.moved += step; drag.x = nextX; drag.y = nextY; drag.lastX = p.x; drag.lastY = p.y; drag.lastTime = now
    drag.constraint.pointA = { x: nextX, y: nextY }
    const character = characterRef.current
    character?.style.setProperty('--look-x', `${clamp((nextX - stage.clientWidth * .72) / 160, -1, 1) * 1.1}px`)
    character?.style.setProperty('--look-y', `${clamp((nextY - stage.clientHeight * .45) / 160, -1, 1) * .6}px`)
    wakeRef.current()
  }
  function end(event: PointerEvent<HTMLButtonElement>, id: string, cancelled = false) {
    const drag = dragRef.current
    if (!drag || drag.id !== id || drag.pointerId !== event.pointerId) return
    const item = toysRef.current.find(toy => toy.config.id === id)
    Composite.remove(engineRef.current!.world, drag.constraint)
    dragRef.current = null
    if (item) {
      Body.setVelocity(item.body, { x: cancelled ? 0 : clamp(drag.vx * 16.667, -maxVelocity, maxVelocity), y: cancelled ? 0 : clamp(drag.vy * 16.667, -maxVelocity, maxVelocity) })
      Body.setAngularVelocity(item.body, cancelled ? 0 : clamp((drag.vx - drag.vy) * .006, -.28, .28))
      Sleeping.set(item.body, false)
      if (item.node) { item.node.style.zIndex = String(item.baseZ); item.node.classList.remove('is-dragging'); try { item.node.releasePointerCapture(event.pointerId) } catch { /* Pointer capture may already be released by the browser. */ } }
      if (drag.moved < 12) emitPickup(id)
    }
    root.current?.classList.remove('is-interacting')
    characterRef.current?.style.setProperty('--look-x', '0px'); characterRef.current?.style.setProperty('--look-y', '0px')
    wakeRef.current()
  }
  function emitPickup(id: string) {
    const config = footerToys.find(item => item.id === id)
    const reaction = config && toyReactions[config.id]
    if (reaction) window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { message: reaction.dialogue, expression: reaction.expression, priority: reaction.priority, durationMs: reaction.durationMs, kind: 'pickup' } }))
  }

  function pokeCharacter() {
    window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { message: 'that tickles.', expression: 'ticklish', priority: 4, durationMs: 1800, kind: 'pickup' } }))
  }
  function onCharacterKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); pokeCharacter() }
  }
  function tidy() {
    const stage = stageRef.current
    if (!stage) return
    triggerHaptic('poof')
    root.current?.classList.remove('is-interacting')
    const drag = dragRef.current
    if (drag) {
      Composite.remove(engineRef.current!.world, drag.constraint)
      const item = toysRef.current.find(toy => toy.config.id === drag.id)
      if (item?.node) { try { item.node.releasePointerCapture(drag.pointerId) } catch { /* already released */ }; item.node.classList.remove('is-dragging') }
      dragRef.current = null
    }
    dropTimersRef.current.forEach(window.clearTimeout); dropTimersRef.current = []
    tidyTweensRef.current.forEach(tween => tween.kill()); tidyTweensRef.current = []
    const margin = 10, gap = 8, rowTargets: Array<{ toy: LiveToy; x: number; y: number }> = []
    let cursorX = margin, rowY = stage.clientHeight - margin, rowHeight = 0
    for (const toy of toysRef.current) {
      const bodyWidth = (toy.config.bodyWidth ?? toy.config.width) * toy.scale
      const bodyHeight = (toy.config.bodyHeight ?? toy.config.height) * toy.scale
      if (cursorX + bodyWidth / 2 > stage.clientWidth - margin) { cursorX = margin; rowY -= rowHeight + gap; rowHeight = 0 }
      rowTargets.push({ toy, x: cursorX + bodyWidth / 2, y: rowY - bodyHeight / 2 })
      cursorX += bodyWidth + gap; rowHeight = Math.max(rowHeight, bodyHeight)
    }
    for (const toy of toysRef.current) { Body.setStatic(toy.body, true); Sleeping.set(toy.body, false); Body.setVelocity(toy.body, { x: 0, y: 0 }); Body.setAngularVelocity(toy.body, 0) }
    rowTargets.forEach(({ toy, x, y }, index) => {
      const state = { x: toy.body.position.x, y: toy.body.position.y, angle: toy.body.angle }
      const tween = gsap.to(state, { x: clamp(x, 4, stage.clientWidth - 4), y: clamp(y, 8, stage.clientHeight - 8), angle: 0, duration: reducedRef.current ? 0 : .48, delay: reducedRef.current ? 0 : index * .012, ease: 'power2.out', onUpdate: () => { Body.setPosition(toy.body, { x: state.x, y: state.y }); Body.setAngle(toy.body, state.angle); drawBodies() }, onComplete: () => { Body.setStatic(toy.body, false); toy.node?.classList.remove('is-resetting'); toy.node && (toy.node.style.zIndex = String(toy.baseZ)); wakeRef.current() } })
      toy.node?.classList.add('is-resetting'); tidyTweensRef.current.push(tween)
    })
    setStatus('Pile tidied up.'); setTidyCount(n => n + 1)
  }
  function drawBodies() {
    for (const toy of toysRef.current) if (toy.node) {
      toy.node.style.transform = `translate3d(${(toy.body.position.x - toy.config.width * toy.scale / 2).toFixed(3)}px, ${(toy.body.position.y - toy.config.height * toy.scale / 2).toFixed(3)}px, 0) rotate(${toy.body.angle.toFixed(5)}rad)`
      toy.node.dataset.physicsX = toy.body.position.x.toFixed(2); toy.node.dataset.physicsY = toy.body.position.y.toFixed(2)
    }
  }
  function onKey(event: KeyboardEvent<HTMLButtonElement>, id: string) {
    const toy = toysRef.current.find(item => item.config.id === id)
    if (!toy) return
    if (event.key === 'Home') { event.preventDefault(); tidy(); return }
    const delta: Record<string, { x: number; y: number }> = { ArrowLeft: { x: -18, y: 0 }, ArrowRight: { x: 18, y: 0 }, ArrowUp: { x: 0, y: -18 }, ArrowDown: { x: 0, y: 18 } }
    if (!delta[event.key]) return
    event.preventDefault()
    Body.setPosition(toy.body, { x: toy.body.position.x + delta[event.key].x, y: toy.body.position.y + delta[event.key].y })
    Body.setVelocity(toy.body, { x: 0, y: 0 }); Sleeping.set(toy.body, false); wakeRef.current(); setStatus(`${toy.config.label} moved.`)
  }

  return <section className="draggable-pile" ref={root} aria-labelledby="pile-title">
    <div className="pile-closing"><h2 data-reveal>done for the day? go do something fun :)</h2><Link to="/human">read the human side <span aria-hidden="true">→</span></Link></div>
    <div className="pile-heading" data-reveal><h3 id="pile-title">my “maybe I’ll use this someday” pile</h3><div className="pile-actions"><span>drag it, throw it, </span><button type="button" data-haptic="poof" onClick={tidy}>tidy up</button></div></div>
    <div className="pile-stage" ref={stageRef} data-reveal>
      <div className="pile-character-wrap"><div className={`pile-character${expression !== 'neutral' ? ` is-${expression}` : ''}`} ref={characterRef} data-expression={expression} role="button" tabIndex={0} aria-label="Tap the illustrated character to get a reaction" onClick={pokeCharacter} onKeyDown={onCharacterKeyDown}>
        <div className="pile-character-art"><img className="character-base character-light" src="/avatar/me.webp" alt="" /><img className="character-base character-dark" src="/avatar/me-dark.svg" alt="" /><img className="character-brow character-light" src="/avatar/brow-l.webp" alt="" /><img className="character-brow character-dark" src="/avatar/brow-l-dark.svg" alt="" /><img className="character-brow character-light" src="/avatar/brow-r.webp" alt="" /><img className="character-brow character-dark" src="/avatar/brow-r-dark.svg" alt="" /><div className="avatar-face-overlay" dangerouslySetInnerHTML={{ __html: faceOverlay.replaceAll('me1-', 'footer-me-') }} /></div>
      </div>
      {speech && <span className="pile-speech" role="status" aria-live="polite">{speech}</span>}</div>
      {footerToys.map((toy, index) => <button key={toy.id} ref={node => { const current = toysRef.current.find(value => value.config.id === toy.id); if (current) current.node = node }} type="button" className="pile-object" data-pile-item={toy.id} aria-label={`${toy.label}. Drag to throw, use arrow keys to move, or Home to tidy the pile.`} style={{ '--toy-z': String(2 + index), width: `${toy.width * Math.min(.72, (stageRef.current?.clientWidth ?? 720) / 720 * .72)}px`, height: `${toy.height * Math.min(.72, (stageRef.current?.clientWidth ?? 720) / 720 * .72)}px` } as CSSProperties} onPointerDown={event => begin(event, toy.id)} onPointerMove={move} onPointerUp={event => end(event, toy.id)} onPointerCancel={event => end(event, toy.id, true)} onKeyDown={event => onKey(event, toy.id)}><span className="pile-object-art" dangerouslySetInnerHTML={{ __html: art[toy.id] }} /></button>)}
    </div>
    <span className="visually-hidden" aria-live="polite">{status}{tidyCount ? ` ${tidyCount}` : ''}</span>
  </section>
}

function restingPosition(toy: LiveToy, width: number, height: number) {
  return { x: clamp(toy.config.x * width / 720, 8, width - 8), y: clamp(height - toy.config.floorLift * toy.scale - toy.config.height * toy.scale / 2, 8, height - 8) }
}
