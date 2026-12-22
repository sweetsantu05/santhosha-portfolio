import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type KeyboardEvent, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import * as Matter from 'matter-js'
import { Bodies, Body, Composite, Constraint, Engine, Events, Sleeping, type IEventCollision } from 'matter-js'
import { gsap } from '../../animations/gsap'
import { footerToys, type FooterToy } from '../../data/footerToys'
import { featuredPaintings, type HumanPainting } from '../../data/humanGallery'
import { MagnifierLens, PhotoViewer } from './SceneOverlays'
import { safeDragFraction } from './dragCollision'
import { characterReactionRegistry, reactionForToy, selectReaction, isPrimaryVisibleCharacter, type CharacterExpression } from '../../data/characterReactions'
import { triggerHaptic } from '../../utils/haptics'
import { useSoundActions, useSoundState } from '../audio/SoundProvider'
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
import { useCharacterSpeech, CharacterSpeechBubble } from '../home/useCharacterSpeech'
import './DraggablePile.css'

const svgById: Record<string, string> = { book, cassette, camera, nokia, watch, duck, chai, hourglass, feather, flute, nautilus, magnifier, tripod }
const fixedDelta = 1000 / 120
const maxSubsteps = 8
const maxVelocity = 28
const pointerSpeedLimit = .72
const toSvg = (source: string) => source.replace(/width="\d+" height="\d+"/, 'width="100%" height="100%"')
type LiveToy = { config: FooterToy; body: Matter.Body; node: HTMLButtonElement | null; scale: number; baseZ: number }
type DragState = { id: string; pointerId: number; constraint: Matter.Constraint; x: number; y: number; lastX: number; lastY: number; lastTime: number; vx: number; vy: number; moved: number }
type Reaction = { message?: string | null; expression?: 'neutral' | 'happy' | 'curious' | 'surprised' | 'sleepy' | 'ticklish' | 'annoyed' | 'concerned' | 'confused' | 'musical'; priority?: number; durationMs?: number; kind?: 'pickup' | 'impact' | 'sleep' | 'wake'; impact?: number; direction?: number; target?: string; reactionId?: string; expressionSound?: string }
type CameraPhoto = { id: string; painting: HumanPainting; developed: boolean }
type CameraMount = { constraint: Matter.Constraint; cameraGroup: number; tripodGroup: number; anchorA: Matter.Vector; anchorB: Matter.Vector }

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
  const toyByBodyRef = useRef(new Map<number, LiveToy>())
  const preStepRef = useRef(new WeakMap<Matter.Body, Matter.Vector>())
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
  const cameraMountRef = useRef<CameraMount | null>(null)
  const cameraSnapRef = useRef<gsap.core.Tween | null>(null)
  const cameraMountBusyRef = useRef(false)
  const detachCameraMountRef = useRef<(feedback?: boolean) => void>(() => {})
  const photoTimersRef = useRef(new Map<string, number>())
  const shutterTimersRef = useRef<number[]>([])
  const lastShutterAtRef = useRef(0)
  const lastPhotoViewAtRef = useRef(0)
  const photoDialogueIndexRef = useRef(0)
  const reactionRef = useRef({ priority: 0, time: 0, timer: 0 as number | ReturnType<typeof setTimeout> })
  const recentLinesRef = useRef<string[]>([])
  const pokeStateRef = useRef({ count: 0, times: [] as number[] })
  const overheadRef = useRef(false)
  const characterRef = useRef<HTMLDivElement>(null)
  const characterCollidersRef = useRef<Matter.Body[]>([])
  const tapeCanvasRef = useRef<HTMLCanvasElement>(null)
  const tapePointsRef = useRef<Array<{ x: number; y: number; px: number; py: number }>>([])
  const tapeActiveRef = useRef(false)
  const sound = useSoundActions(), { playing } = useSoundState()
  const soundRef = useRef({ ...sound, playing })
  soundRef.current = { ...sound, playing }
  const speech = useCharacterSpeech(characterRef)
  const speechRef = useRef(speech); speechRef.current = speech
  const setSpeech = (text: string, holdMs = 1900) => {
    if (text) speechRef.current.start({ text, holdMs, onFinish: () => { setExpression('neutral'); reactionRef.current.priority = 0; if (characterRef.current) { delete characterRef.current.dataset.blush; delete characterRef.current.dataset.mouth; delete characterRef.current.dataset.brow } } })
    else speechRef.current.cancel()
  }
  const [expression, setExpression] = useState<CharacterExpression>(() => document.documentElement.dataset.avatarSleep === 'true' ? 'sleepy' : 'neutral')
  const [status, setStatus] = useState('')
  const [tidyCount, setTidyCount] = useState(0)
  const [photos, setPhotos] = useState<CameraPhoto[]>([])
  const [openPhoto, setOpenPhoto] = useState<CameraPhoto | null>(null)
  const [magnifierAt, setMagnifierAt] = useState<{ x: number; y: number } | null>(null)
  const [cameraFlash, setCameraFlash] = useState(false)
  const photoIndexRef = useRef(0)
  const lastDragMovedRef = useRef(true)
  const art = useMemo(() => Object.fromEntries(Object.entries(svgById).map(([id, svg]) => [id, toSvg(svg)])), [])

  useEffect(() => {
    const onThemeChange = (event: Event) => {
      if (!isPrimaryVisibleCharacter(characterRef.current?.closest<HTMLElement>('[data-character-instance]') ?? null)) return
      const detail = (event as CustomEvent<{ to?: 'light' | 'dark'; message?: string }>).detail ?? {}
      const reaction = selectReaction(detail.to === 'dark' ? 'reference-dark' : 'reference-light', 'footer', recentLinesRef.current)
      if (reaction) recentLinesRef.current = [...recentLinesRef.current, reaction.id].slice(-12)
      const line = detail.message ?? reaction?.text ?? (detail.to === 'dark' ? 'who turned off the lights?' : 'ah, daylight.')
      const themeExpression = reaction?.expression ?? (detail.to === 'dark' ? 'surprised' : 'curious')
      window.clearTimeout(reactionRef.current.timer)
      setSpeech(line)
      setExpression(themeExpression)
      if (reaction?.expressionSound === 'happy' || reaction?.expressionSound === 'surprised' || reaction?.expressionSound === 'sleepy' || reaction?.expressionSound === 'ticklish' || reaction?.expressionSound === 'wake') soundRef.current.playExpressionCue(reaction.expressionSound)
      reactionRef.current.priority = 5
      reactionRef.current.time = performance.now()
    }
    const onReaction = (event: Event) => {
      const incoming = (event as CustomEvent<Reaction>).detail ?? {}
      const catalog = characterReactionRegistry.find(reaction => reaction.id === incoming.reactionId)
      const detail: Reaction = { ...(catalog ? { message: catalog.text, expression: catalog.expression as Reaction['expression'], priority: catalog.priority, durationMs: catalog.durationMs } : {}), ...incoming }
      if (detail.target === 'profile') return
      if (detail.target === 'visible' && !isPrimaryVisibleCharacter(characterRef.current?.closest<HTMLElement>('[data-character-instance]') ?? null)) return
      if (event.type === 'portfolio:avatar-sleep') { gsap.killTweensOf(characterRef.current?.querySelectorAll('.me-pupil,.me-eyelid') ?? []); setSpeech(''); setExpression('sleepy'); return }
      if (event.type === 'portfolio:avatar-wake') detail.kind = 'wake'
      if (detail.kind === 'sleep') { setExpression('sleepy'); soundRef.current.playExpressionCue('sleepy'); return }
      if (detail.kind === 'wake') {
        soundRef.current.playExpressionCue('wake')
        const art = characterRef.current?.querySelector<HTMLElement>('.pile-character-art')
        if (!art) return
        setExpression('sleepy')
        const pupils = art.querySelectorAll('.me-pupil')
        const lids = art.querySelectorAll('.me-eyelid')
        gsap.killTweensOf([art, ...(pupils ? [...pupils] : []), ...(lids ? [...lids] : [])])
        gsap.set(lids, { opacity: 1 }); gsap.set(pupils, { scaleY: .02 })
        gsap.timeline({ onComplete: () => { const line = detail.message ?? "you're back. i didn't go anywhere."; setSpeech(line); setExpression('curious') } })
          .to({}, { duration: .24 })
          .to(lids, { opacity: 0, duration: .16, ease: 'power2.out' })
          .to(pupils, { scaleY: 1, duration: .22, ease: 'back.out(2)' }, '<')
          .fromTo(art, { rotation: -2, y: 2 }, { rotation: 0, y: 0, duration: .36, ease: 'power2.out' }, '<')
        return
      }
      const state = reactionRef.current
      if (event.type !== 'portfolio:character-preview' && (detail.priority ?? 1) < state.priority && performance.now() - state.time < 900) return
      window.clearTimeout(state.timer)
      setSpeech(detail.message ?? '', detail.durationMs)
      setExpression(detail.expression ?? 'neutral')
      const registered = characterReactionRegistry.find(reaction => reaction.id === detail.reactionId)
      if (characterRef.current && registered) { characterRef.current.dataset.blush = String(registered.blush); characterRef.current.dataset.mouth = registered.mouthShape; characterRef.current.dataset.brow = registered.eyebrowState; characterRef.current.dataset.reactionId = registered.id }
      if (registered?.expressionSound && registered.expressionSound !== 'none') soundRef.current.playExpressionCue(registered.expressionSound)
      state.priority = detail.priority ?? 1; state.time = performance.now()
      if (detail.kind === 'impact') shakeCharacter(detail.impact ?? 1, detail.direction ?? 1)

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
    if (import.meta.env.DEV) window.addEventListener('portfolio:character-preview', onReaction)
    window.addEventListener('portfolio:avatar-sleep', onReaction)
    window.addEventListener('portfolio:avatar-wake', onReaction)
    window.addEventListener('portfolio:theme-change', onThemeChange)
    if (document.documentElement.dataset.avatarSleep === 'true') onReaction(new Event('portfolio:avatar-sleep'))
    return () => {
      window.removeEventListener('portfolio:avatar-speech', onReaction)
      window.removeEventListener('portfolio:character-preview', onReaction)
      window.removeEventListener('portfolio:avatar-sleep', onReaction)
      window.removeEventListener('portfolio:avatar-wake', onReaction)
      window.removeEventListener('portfolio:theme-change', onThemeChange)
      window.clearTimeout(reactionRef.current.timer)
    }
  }, [])

  useLayoutEffect(() => {
    const stage = stageRef.current, engine = engineRef.current
    if (!stage || !engine) return
    const keep = new Set(photos.map(photo => photo.id))
    for (const existing of [...toysRef.current]) {
      if (!existing.config.id.startsWith('photo-') || keep.has(existing.config.id)) continue
      Composite.remove(engine.world, existing.body)
      for (const part of existing.body.parts) toyByBodyRef.current.delete(part.id)
      existing.node?.remove()
      toysRef.current = toysRef.current.filter(toy => toy !== existing)
    }
    const scale = Math.min(.72, stage.clientWidth / 720 * .72)
    for (const photo of photos) {
      if (toysRef.current.some(toy => toy.config.id === photo.id)) continue
      const config: FooterToy = { id: photo.id, label: photo.painting.title ?? 'photograph', material: 'paper', width: 66, height: 78, chamfer: 2, shape: 'rect', density: .00045, friction: .84, air: .032, restitution: .035, x: stage.clientWidth * .28 / Math.max(.001, stage.clientWidth / 720), floorLift: 30 }
      const camera = toysRef.current.find(toy => toy.config.id === 'camera')
      const photoHalfWidth = config.width * scale / 2
      const cameraLeft = camera ? Matter.Vector.rotate({ x: -(camera.config.width * camera.scale * .54 + photoHalfWidth * .45), y: 0 }, camera.body.angle) : null
      const x = camera && cameraLeft ? clamp(camera.body.position.x + cameraLeft.x, photoHalfWidth + 2, stage.clientWidth - photoHalfWidth - 2) : stage.clientWidth * .3
      const y = camera && cameraLeft ? clamp(camera.body.position.y + cameraLeft.y, 12, stage.clientHeight - config.height * scale / 2 - 2) : stage.clientHeight - 90
      const body = createToyBody(config, x, y, scale)
      const node = stage.querySelector<HTMLButtonElement>(`[data-pile-item="${photo.id}"]`)
      if (!node) continue
      const kick = camera ? Matter.Vector.rotate({ x: -3.25, y: -.35 }, camera.body.angle) : { x: -2.2, y: -1.4 }
      Body.setVelocity(body, { x: kick.x + (camera?.body.velocity.x ?? 0) * .3, y: kick.y + (camera?.body.velocity.y ?? 0) * .3 })
      if (camera) Body.setAngle(body, camera.body.angle + .04)
      const toy: LiveToy = { config, body, node, scale, baseZ: 20 + photoIndexRef.current }
      for (const part of body.parts) { toyByBodyRef.current.set(part.id, toy); preStepRef.current.set(part, { x: 0, y: 0 }) }
      toysRef.current.push(toy); Composite.add(engine.world, body)
    }
    wakeRef.current()
  }, [photos])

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
    let cameraMountSuppressed = false
    const preStep = new WeakMap<Matter.Body, Matter.Vector>()
    preStepRef.current = preStep

    function drawTape() {
      const canvas = tapeCanvasRef.current, ctx = canvas?.getContext('2d')
      const cassetteBody = toysRef.current.find(toy => toy.config.id === 'cassette')?.body
      if (!canvas || !ctx || !cassetteBody || !tapeActiveRef.current) return
      const points = tapePointsRef.current
      const anchor = { x: cassetteBody.position.x - 42 * unit, y: cassetteBody.position.y + 10 * unit }
      if (!points.length) for (let i = 0; i < 38; i++) points.push({ x: anchor.x - i * 3 * unit, y: anchor.y + i * 1.2 * unit, px: anchor.x - i * 3 * unit, py: anchor.y + i * 1.2 * unit })
      points[0].x = anchor.x; points[0].y = anchor.y
      for (let i = 1; i < points.length; i++) {
        const p = points[i], oldX = p.x, oldY = p.y
        p.x += (p.x - p.px) * .985; p.y += (p.y - p.py) * .985 + .22
        p.px = oldX; p.py = oldY
      }
      for (let pass = 0; pass < 5; pass++) {
        points[0].x = anchor.x; points[0].y = anchor.y
        for (let i = 1; i < points.length; i++) {
          const a = points[i - 1], b = points[i], dx = b.x - a.x, dy = b.y - a.y, distance = Math.hypot(dx, dy) || 1
          const correction = (distance - 6.5 * unit) / distance
          if (i > 1) { a.x += dx * correction * .5; a.y += dy * correction * .5 }
          b.x -= dx * correction * .5; b.y = Math.min(height - 2, b.y - dy * correction * .5)
        }
      }
      const dpr = window.devicePixelRatio || 1
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) { canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); canvas.style.width = `${width}px`; canvas.style.height = `${height}px` }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, width, height)
      ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y)
      for (let i = 1; i < points.length - 1; i++) ctx.quadraticCurveTo(points[i].x, points[i].y, (points[i].x + points[i + 1].x) / 2, (points[i].y + points[i + 1].y) / 2)
      const last = points[points.length - 1]; ctx.lineTo(last.x, last.y)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#a77554'; ctx.lineWidth = 3.1 * unit; ctx.globalAlpha = .84; ctx.stroke()
      ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y - 1.2 * unit)
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y - 1.2 * unit)
      ctx.strokeStyle = '#d5aa87'; ctx.lineWidth = .7 * unit; ctx.globalAlpha = .88; ctx.stroke(); ctx.globalAlpha = 1
    }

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
      drawTape()
    }
    function removeBoundaries() {
      if (floor) Composite.remove(engine.world, floor)
      if (leftWall) Composite.remove(engine.world, leftWall)
      if (rightWall) Composite.remove(engine.world, rightWall)
      characterBodies.forEach(body => Composite.remove(engine.world, body))
    }
    function detachCameraMount(feedback = true) {
      cameraMountSuppressed = feedback
      cameraSnapRef.current?.kill(); cameraSnapRef.current = null; cameraMountBusyRef.current = false
      const mount = cameraMountRef.current
      if (!mount) return
      Composite.remove(engine.world, mount.constraint)
      const cameraToy = toysRef.current.find(toy => toy.config.id === 'camera')
      const tripodToy = toysRef.current.find(toy => toy.config.id === 'tripod')
      if (cameraToy) { cameraToy.body.collisionFilter.group = mount.cameraGroup; cameraToy.node?.classList.remove('camera-mounted','camera-mounting') }
      if (tripodToy) tripodToy.body.collisionFilter.group = mount.tripodGroup
      scene.dataset.cameraMounted = 'false'
      cameraMountRef.current = null
      if (feedback && cameraToy) {
        soundRef.current.playInteraction('close', cameraToy.body.position.x, .55)
        window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { message: 'easy does it. free again.', expression: 'curious', priority: 3, durationMs: 1800, kind: 'pickup', target: 'footer' } }))
      }
    }
    detachCameraMountRef.current = detachCameraMount
    function tryCameraTripodMount() {
      const cameraToy = toysRef.current.find(toy => toy.config.id === 'camera')
      const tripodToy = toysRef.current.find(toy => toy.config.id === 'tripod')
      if (!cameraToy || !tripodToy || cameraMountBusyRef.current) return
      const normalizeAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))
      const tripodTopLocal = { x: 0, y: -(tripodToy.config.height * tripodToy.scale * .48) }
      const cameraBaseLocal = { x: 0, y: cameraToy.config.height * cameraToy.scale * .46 }
      if (cameraMountSuppressed) {
        const top = Matter.Vector.add(tripodToy.body.position, Matter.Vector.rotate(tripodTopLocal, tripodToy.body.angle))
        const base = Matter.Vector.add(cameraToy.body.position, Matter.Vector.rotate(cameraBaseLocal, cameraToy.body.angle))
        if (Matter.Vector.magnitude(Matter.Vector.sub(base, top)) <= Math.max(42, 52 * unit)) return
        cameraMountSuppressed = false
      }
      if (cameraMountRef.current) {
        const mount = cameraMountRef.current
        const cameraAnchor = Matter.Vector.add(cameraToy.body.position, Matter.Vector.rotate(mount.anchorB, cameraToy.body.angle))
        const tripodAnchor = Matter.Vector.add(tripodToy.body.position, Matter.Vector.rotate(mount.anchorA, tripodToy.body.angle))
        if (Matter.Vector.magnitude(Matter.Vector.sub(cameraAnchor, tripodAnchor)) > Math.max(32, 48 * unit)) detachCameraMount(true)
        return
      }
      if (dragRef.current?.id === 'camera' || dragRef.current?.id === 'tripod' || cameraToy.body.isStatic || tripodToy.body.isStatic) return
      if (Math.abs(normalizeAngle(cameraToy.body.angle)) > .42 || Math.abs(normalizeAngle(tripodToy.body.angle)) > .34) return
      const tripodTop = Matter.Vector.add(tripodToy.body.position, Matter.Vector.rotate(tripodTopLocal, tripodToy.body.angle))
      const cameraBase = Matter.Vector.add(cameraToy.body.position, Matter.Vector.rotate(cameraBaseLocal, cameraToy.body.angle))
      if (Matter.Vector.magnitude(Matter.Vector.sub(cameraBase, tripodTop)) > Math.max(14, 20 * unit)) return
      cameraMountBusyRef.current = true
      cameraToy.node?.classList.add('camera-mounting')
      const start = { x: cameraToy.body.position.x, y: cameraToy.body.position.y, angle: cameraToy.body.angle, progress: 0 }
      const snap = () => {
        const top = Matter.Vector.add(tripodToy.body.position, Matter.Vector.rotate(tripodTopLocal, tripodToy.body.angle))
        const angle = normalizeAngle(tripodToy.body.angle)
        const target = Matter.Vector.sub(top, Matter.Vector.rotate(cameraBaseLocal, angle))
        Body.setPosition(cameraToy.body, { x: start.x + (target.x - start.x) * start.progress, y: start.y + (target.y - start.y) * start.progress })
        Body.setAngle(cameraToy.body, start.angle + normalizeAngle(angle - start.angle) * start.progress)
        Body.setVelocity(cameraToy.body, { x: tripodToy.body.velocity.x, y: tripodToy.body.velocity.y })
      }
      cameraSnapRef.current = gsap.to(start, { progress: 1, duration: reducedRef.current ? 0 : .22, ease: 'power2.out', onUpdate: snap, onComplete: () => {
        cameraSnapRef.current = null; cameraMountBusyRef.current = false
        if (disposed || !engineRef.current) { cameraToy.node?.classList.remove('camera-mounting'); return }
        const anchorA = { ...tripodTopLocal }, anchorB = { ...cameraBaseLocal }
        const constraint = Constraint.create({ bodyA: tripodToy.body, pointA: anchorA, bodyB: cameraToy.body, pointB: anchorB, length: 0, stiffness: .92, damping: .18, label: 'camera-tripod-mount' })
        const cameraGroup = cameraToy.body.collisionFilter.group ?? 0, tripodGroup = tripodToy.body.collisionFilter.group ?? 0
        const noCollisionGroup = Body.nextGroup(true)
        cameraToy.body.collisionFilter.group = noCollisionGroup; tripodToy.body.collisionFilter.group = noCollisionGroup
        cameraMountRef.current = { constraint, cameraGroup, tripodGroup, anchorA, anchorB }
        scene.dataset.cameraMounted = 'true'
        Composite.add(engine.world, constraint)
        cameraToy.node?.classList.remove('camera-mounting'); cameraToy.node?.classList.add('camera-mounted')
        soundRef.current.playInteraction('connect', cameraToy.body.position.x, .65)
        window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { message: 'steady. that fits just right.', expression: 'happy', priority: 4, durationMs: 2100, kind: 'pickup', target: 'footer' } }))
        wakeRef.current()
      } })
    }
    function installBoundaries() {
      const wall = Math.max(32, 46 * unit)
      floor = Bodies.rectangle(width / 2, height + wall / 2 - 1, width + wall * 2, wall, { isStatic: true, label: 'scene-floor', friction: .92, restitution: .035, slop: .01 })
      leftWall = Bodies.rectangle(-wall / 2 + 1, height / 2, wall, height * 3, { isStatic: true, label: 'scene-left', friction: .7, restitution: .12, slop: .01 })
      rightWall = Bodies.rectangle(width + wall / 2 - 1, height / 2, wall, height * 3, { isStatic: true, label: 'scene-right', friction: .7, restitution: .12, slop: .01 })
      // Public pile.js uses these three shapes in the rendered character's coordinates.
      const stageBox = scene.getBoundingClientRect(), box = characterRef.current!.getBoundingClientRect()
      const scaleX = scene.clientWidth / Math.max(1, stageBox.width), scaleY = scene.clientHeight / Math.max(1, stageBox.height)
      const characterWidth = box.width * scaleX, characterHeight = box.height * scaleY
      const left = (box.left - stageBox.left) * scaleX, top = (box.top - stageBox.top) * scaleY
      const options = { isStatic: true, friction: .4, restitution: .45, slop: .01 }
      const head = Bodies.circle(left + characterWidth * .5, top + characterHeight * .31, characterWidth * .23, { ...options, label: 'character-head' })
      const torso = Bodies.rectangle(left + characterWidth * .49, top + characterHeight * .49, characterWidth * .3, characterHeight * .26, { ...options, label: 'character-torso', chamfer: { radius: characterWidth * .09 } })
      const shoulder = Bodies.fromVertices(left + characterWidth * .5, top + characterHeight * .84, [[{ x: -.2 * characterWidth, y: -.17 * characterHeight },{ x: .22 * characterWidth, y: -.17 * characterHeight },{ x: .43 * characterWidth, y: .17 * characterHeight },{ x: -.43 * characterWidth, y: .17 * characterHeight }]], { ...options, label: 'character-shoulders' })
      scene.dataset.colliderHeadX = head.position.x.toFixed(2); scene.dataset.colliderHeadY = head.position.y.toFixed(2); scene.dataset.colliderHeadRadius = String(characterWidth * .23)
      characterBodies = [head, torso, shoulder]
      characterCollidersRef.current = characterBodies
      Composite.add(engine.world, [floor, leftWall, rightWall, ...characterBodies])
    }
    function bounds() {
      const nextWidth = scene.clientWidth, nextHeight = scene.clientHeight
      if (!nextWidth || !nextHeight) return
      const oldWidth = width, oldHeight = height, oldUnit = unit
      width = nextWidth; height = nextHeight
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
      if (cameraMountRef.current && Math.abs(ratio - 1) > .001) {
        cameraMountRef.current.anchorA = Matter.Vector.mult(cameraMountRef.current.anchorA, ratio)
        cameraMountRef.current.anchorB = Matter.Vector.mult(cameraMountRef.current.anchorB, ratio)
        cameraMountRef.current.constraint.pointA = cameraMountRef.current.anchorA
        cameraMountRef.current.constraint.pointB = cameraMountRef.current.anchorB
      }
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
      Body.setAngle(body, config.id === 'tripod' ? (Math.random() < .5 ? -1 : 1) * (1.4 + .25 * Math.random()) : (Math.random() - .5) * 1.4)
      const node = scene.querySelector<HTMLButtonElement>(`[data-pile-item="${config.id}"]`)
      const toy = { config, body, node, scale: unit, baseZ: 2 + index }
      for (const part of body.parts) { toyByBodyRef.current.set(part.id, toy); preStep.set(part, { x: 0, y: 0 }) }
      toysRef.current.push(toy)
      Composite.add(engine.world, body)
      return toy
    })
    draw()

    function emitReaction(toy: FooterToy, kind: 'pickup' | 'impact', impact = 0, direction = 1) {
      const reaction = reactionForToy(toy.id) ?? (kind === 'impact' && impact > 6 ? selectReaction('reference-hard', 'footer', recentLinesRef.current) : null)
      if (!reaction) return
      recentLinesRef.current = [...recentLinesRef.current, reaction.id].slice(-12)
      const state = reactionRef.current
      const now = performance.now()
      if (now - state.time < reaction.cooldownMs || state.priority > reaction.priority) return
      state.priority = reaction.priority; state.time = now
      window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { message: reaction.text, expression: reaction.expression, priority: reaction.priority, durationMs: reaction.durationMs, kind, impact, direction, target: 'footer', reactionId: reaction.id } }))
    }
    function recoverOutOfBounds() {
      for (const toy of toysRef.current) {
        const body = toy.body
        if (body.isStatic) continue
        const bounds = body.bounds
        let x = body.position.x, y = body.position.y, vx = body.velocity.x, vy = body.velocity.y
        const halfW = (bounds.max.x - bounds.min.x) / 2, halfH = (bounds.max.y - bounds.min.y) / 2
        let changed = false
        if (bounds.min.x < -2) { x += -bounds.min.x + 2; vx = Math.abs(vx) * .38; changed = true }
        if (bounds.max.x > width + 2) { x -= bounds.max.x - width + 2; vx = -Math.abs(vx) * .38; changed = true }
        if (bounds.min.y < -Math.max(140, height * .45) && body.velocity.y < 0) { y = halfH + 2; vy = Math.abs(vy) * .24; changed = true }
        if (bounds.max.y > height + 3) { y -= bounds.max.y - height + 3; vy = -Math.abs(vy) * .22; changed = true }
        if (changed) { Body.setPosition(body, { x: clamp(x, halfW + 2, width - halfW - 2), y: clamp(y, halfH + 1, height - halfH - 1) }); Body.setVelocity(body, { x: vx, y: vy }); Sleeping.set(body, false) }
        if (body.speed > maxVelocity) Body.setVelocity(body, { x: body.velocity.x * maxVelocity / body.speed, y: body.velocity.y * maxVelocity / body.speed })
      }
    }
    Events.on(engine, 'beforeUpdate', () => {
      for (const toy of toysRef.current) {
        const velocity = preStep.get(toy.body)
        if (velocity) { velocity.x = toy.body.velocity.x; velocity.y = toy.body.velocity.y }
      }
    })
    const pairLastImpact = new Map<string, number>()
    Events.on(engine, 'collisionStart', (event: IEventCollision<Matter.Engine>) => {
      for (const pair of event.pairs) {
        const toyA = toyByBodyRef.current.get(pair.bodyA.id) ?? toyByBodyRef.current.get(pair.bodyA.parent.id)
        const toyB = toyByBodyRef.current.get(pair.bodyB.id) ?? toyByBodyRef.current.get(pair.bodyB.parent.id)
        const charBody = [pair.bodyA, pair.bodyB].find(body => body.label.startsWith('character-'))
        const toy = toyA ?? toyB
        if (!toy) continue
        const velocityA = preStep.get(toyA?.body ?? toy.body) ?? toy.body.velocity
        const velocityB = toyB ? (preStep.get(toyB.body) ?? toyB.body.velocity) : { x: 0, y: 0 }
        const impact = Math.hypot(velocityA.x - velocityB.x, velocityA.y - velocityB.y)
        if (impact < 1.5) {
          if (charBody?.label.includes('head') && !overheadRef.current) { overheadRef.current = true; reactToCollection('onHead') }
          continue
        }
        const other = toyA && toyB ? toyB : null
        const key = [toy.config.id, other?.config.id ?? (charBody ? 'character' : pair.bodyA.label === 'scene-floor' || pair.bodyB.label === 'scene-floor' ? 'floor' : 'scene')].sort().join(':')
        const now = performance.now()
        if (now - (pairLastImpact.get(key) ?? 0) < 180) continue
        pairLastImpact.set(key, now)
        soundRef.current.playToyEffect(charBody ? 'character' : 'impact', toy.config.id, impact / 6)
        if (charBody) {
          const direction = toy.body.position.x < charBody.position.x ? 1 : -1
          emitReaction(toy.config, 'impact', impact, direction)
        }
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
      while (accumulatorRef.current >= fixedDelta && steps < maxSubsteps) { Engine.update(engine, fixedDelta); recoverOutOfBounds(); tryCameraTripodMount(); accumulatorRef.current -= fixedDelta; steps++ }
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
          // Spawn when released, rather than stacking all waiting static bodies
          // above the stage where boundary recovery used to pile them together.
          Body.setPosition(toy.body, { x: toy.body.position.x, y: -toy.config.height * toy.scale * .6 - 20 })
          Body.setStatic(toy.body, false); Sleeping.set(toy.body, false)
          Body.setVelocity(toy.body, { x: (index % 2 ? -1 : 1) * .25, y: 0 })
          dropTimersRef.current = dropTimersRef.current.filter(item => item !== timer)
          wake()
        }, index * 92)
        dropTimersRef.current.push(timer)
      })
      wake()
    }
    function setUpCameraMountQa() {
      if (!import.meta.env.DEV) return
      const cameraToy = toysRef.current.find(toy => toy.config.id === 'camera')
      const tripodToy = toysRef.current.find(toy => toy.config.id === 'tripod')
      if (!cameraToy || !tripodToy || cameraMountRef.current) return
      const tripodTop = { x: 0, y: -(tripodToy.config.height * tripodToy.scale * .48) }
      const cameraBase = { x: 0, y: cameraToy.config.height * cameraToy.scale * .46 }
      const tripodPosition = { x: width * .32, y: height - tripodToy.config.height * tripodToy.scale * .5 }
      Body.setStatic(tripodToy.body, false); Body.setStatic(cameraToy.body, false)
      Body.setAngle(tripodToy.body, 0); Body.setAngle(cameraToy.body, 0)
      Body.setPosition(tripodToy.body, tripodPosition)
      Body.setPosition(cameraToy.body, { x: tripodPosition.x, y: tripodPosition.y + tripodTop.y - cameraBase.y })
      Body.setVelocity(tripodToy.body, { x: 0, y: 0 }); Body.setVelocity(cameraToy.body, { x: 0, y: 0 })
      tryCameraTripodMount()
    }
    if (import.meta.env.DEV) window.addEventListener('portfolio:phase9-test-mount', setUpCameraMountQa)
    function setUpPhoneImpactQa() {
      if (!import.meta.env.DEV) return
      scene.dataset.phase9TestImpact = 'started'
      const phone = toysRef.current.find(toy => toy.config.id === 'nokia')
      const head = characterBodies.find(body => body.label === 'character-head')
      if (!phone || !head) return
      toysRef.current.filter(toy => toy !== phone && !toy.config.id.startsWith('photo-')).forEach((toy, index, others) => {
        Body.setStatic(toy.body, true)
        Body.setAngle(toy.body, 0)
        Body.setPosition(toy.body, { x: clamp((index + .5) * width / others.length, 8, width - 8), y: height - (toy.config.height * toy.scale) / 2 - 2 })
      })
      Body.setStatic(phone.body, false)
      Body.setAngle(phone.body, 0)
      const radius = head.circleRadius ?? 40
      const phoneHalfWidth = (phone.body.bounds.max.x - phone.body.bounds.min.x) / 2
      const upperOffset = -Math.min(8, radius * .12)
      const contactX = Math.sqrt(Math.max(1, radius * radius - upperOffset * upperOffset))
      Body.setPosition(phone.body, { x: head.position.x - contactX - phoneHalfWidth - 2, y: head.position.y + upperOffset })
      Body.setVelocity(phone.body, { x: 19, y: 0 })
      Body.setAngularVelocity(phone.body, 0)
      Sleeping.set(phone.body, false)
      wake()
    }
    if (import.meta.env.DEV) window.addEventListener('portfolio:phase9-test-impact', setUpPhoneImpactQa)
    function onVisibility() {
      if (document.hidden) {
        if (frameRef.current) cancelAnimationFrame(frameRef.current)
        frameRef.current = 0
        const active = dragRef.current
        if (active) {
          Composite.remove(engine.world, active.constraint)
          cancelActiveDrag()
        }
      } else wake()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting
      if (entry.isIntersecting) { startDrop(); wake() }
      else if (frameRef.current) { cancelAnimationFrame(frameRef.current); frameRef.current = 0 }
    }, { rootMargin: '0px' })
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
      window.removeEventListener('portfolio:phase9-test-mount', setUpCameraMountQa)
      window.removeEventListener('portfolio:phase9-test-impact', setUpPhoneImpactQa)
      cameraSnapRef.current?.kill(); cameraSnapRef.current = null; detachCameraMount(false)
      dropTimersRef.current.forEach(window.clearTimeout); tidyTweensRef.current.forEach(tween => tween.kill())
      photoTimersRef.current.forEach(window.clearTimeout); photoTimersRef.current.clear(); shutterTimersRef.current.forEach(window.clearTimeout); shutterTimersRef.current = []
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
      window.clearTimeout(reactionRef.current.timer)
      Engine.clear(engine); Composite.clear(engine.world, false); toysRef.current = []; toyByBodyRef.current.clear(); preStepRef.current = new WeakMap(); engineRef.current = null
    }
  }, [])

  function point(event: PointerEvent<HTMLButtonElement>) {
    const rect = stageRef.current?.getBoundingClientRect()
    const stage = stageRef.current
    return rect && stage ? { x: (event.clientX - rect.left) * stage.clientWidth / Math.max(1, rect.width), y: (event.clientY - rect.top) * stage.clientHeight / Math.max(1, rect.height) } : { x: event.clientX, y: event.clientY }
  }
  function begin(event: PointerEvent<HTMLButtonElement>, id: string) {
    if ((event.button !== 0 && event.pointerType === 'mouse') || dragRef.current) return
    if (id === 'camera' || id === 'tripod') detachCameraMountRef.current()
    const item = toysRef.current.find(toy => toy.config.id === id)
    if (!item || item.body.isStatic) return
    event.preventDefault()
    soundRef.current.playInteraction('tick', event.clientX)
    soundRef.current.playToyEffect('pickup', id)
    const p = point(event), body = item.body
    const localX = p.x - body.position.x, localY = p.y - body.position.y
    const constraint = Constraint.create({ bodyB: body, pointA: { x: p.x, y: p.y }, pointB: { x: localX, y: localY }, length: 0, stiffness: .16, damping: .08 })
    dragRef.current = { id, pointerId: event.pointerId, constraint, x: p.x, y: p.y, lastX: p.x, lastY: p.y, lastTime: performance.now(), vx: 0, vy: 0, moved: 0 }
    Composite.add(engineRef.current!.world, constraint)
    item.node?.setPointerCapture(event.pointerId)
    if (item.node) { item.node.style.zIndex = '30'; item.node.classList.add('is-dragging') }
    Sleeping.set(body, false); root.current?.classList.add('is-interacting'); wakeRef.current()
  }
  function cancelActiveDrag() {
    const drag = dragRef.current
    if (!drag) return
    dragRef.current = null
    Composite.remove(engineRef.current!.world, drag.constraint)
    const item = toysRef.current.find(toy => toy.config.id === drag.id)
    if (item) {
      Body.setVelocity(item.body, { x: 0, y: 0 }); Body.setAngularVelocity(item.body, 0)
      if (item.node) { item.node.classList.remove('is-dragging'); item.node.style.zIndex = String(item.baseZ); try { item.node.releasePointerCapture(drag.pointerId) } catch { /* capture already ended */ } }
    }
    soundRef.current.setMovementGain(1); root.current?.classList.remove('is-interacting')
    characterRef.current?.style.setProperty('--look-x', '0px'); characterRef.current?.style.setProperty('--look-y', '0px')
    lastDragMovedRef.current = true; wakeRef.current()
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const item = toysRef.current.find(toy => toy.config.id === drag.id)
    const stage = stageRef.current
    if (!item || !stage) return
    const p = point(event), dx = p.x - drag.lastX, dy = p.y - drag.lastY, now = performance.now(), dt = Math.max(1, now - drag.lastTime)
    const step = Math.hypot(dx, dy), maxStep = Math.max(6, dt * pointerSpeedLimit), scale = step > maxStep ? maxStep / step : 1
    if (drag.id === 'cassette' && drag.moved + step > 28 && step > 18) { tapeActiveRef.current = true; if (tapeCanvasRef.current) tapeCanvasRef.current.dataset.active = 'true' }
    if (step > 3) soundRef.current.playToyEffect('drag', drag.id)
    const nextX = clamp(drag.x + dx * scale, (item.body.bounds.max.x - item.body.bounds.min.x) / 2 + 2, stage.clientWidth - (item.body.bounds.max.x - item.body.bounds.min.x) / 2 - 2)
    const nextY = clamp(drag.y + dy * scale, (item.body.bounds.max.y - item.body.bounds.min.y) / 2 + 2, stage.clientHeight - (item.body.bounds.max.y - item.body.bounds.min.y) / 2 - 2)
    drag.vx = drag.vx * .35 + (nextX - drag.x) / dt * .65
    drag.vy = drag.vy * .35 + (nextY - drag.y) / dt * .65
    if (drag.id === 'cassette' && soundRef.current.playing) soundRef.current.setMovementGain(clamp(1 - Math.hypot(drag.vx, drag.vy) * 1.35, .48, 1))
    drag.moved += step; drag.x = nextX; drag.y = nextY; drag.lastX = p.x; drag.lastY = p.y; drag.lastTime = now
    const anchor = drag.constraint.pointB
    const desired = { x: nextX - anchor.x, y: nextY - anchor.y }
    const fraction = safeDragFraction(item.body, desired, characterCollidersRef.current)
    drag.constraint.pointA = {
      x: item.body.position.x + (desired.x - item.body.position.x) * fraction + anchor.x,
      y: item.body.position.y + (desired.y - item.body.position.y) * fraction + anchor.y,
    }
    const character = characterRef.current
    const head = character?.getBoundingClientRect()
    if (head && event.clientX >= head.left && event.clientX <= head.right && event.clientY < head.top + head.height * .2 && event.clientY > head.top - head.height) {
      if (!overheadRef.current) { overheadRef.current = true; reactToCollection('above') }
    } else if (overheadRef.current) { overheadRef.current = false; reactToCollection('offHead') }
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
    lastDragMovedRef.current = drag.moved >= 12
    if (item) {
      if (id === 'cassette') soundRef.current.setMovementGain(1)
      // Release the spring's measured momentum; injecting pointer velocity can
      // launch a blocked object into the obstacle it is pressed against.
      Body.setVelocity(item.body, { x: cancelled ? 0 : clamp(item.body.velocity.x, -maxVelocity, maxVelocity), y: cancelled ? 0 : clamp(item.body.velocity.y, -maxVelocity, maxVelocity) })
      Body.setAngularVelocity(item.body, cancelled ? 0 : clamp(item.body.angularVelocity, -.28, .28))
      Sleeping.set(item.body, false)
      if (!cancelled && drag.moved >= 12 && id.startsWith('photo-')) { const photo = photos.find(value => value.id === id); if (photo) reactToPhoto('drop', photo) }
      if (item.node) { item.node.style.zIndex = String(item.baseZ); item.node.classList.remove('is-dragging'); try { item.node.releasePointerCapture(event.pointerId) } catch { /* Pointer capture may already be released by the browser. */ } }
      if (!cancelled && drag.moved < 12) {
        if (id !== 'flute' && !id.startsWith('photo-')) emitPickup(id)
        if (id === 'camera') takePhoto(item)
        if (id === 'flute') playFlute(event.clientX)
        if (id === 'cassette') { if (soundRef.current.playing) soundRef.current.pause(); else void soundRef.current.play() }
        if (id.startsWith('photo-')) { const photo = photos.find(value => value.id === id); if (photo) { setOpenPhoto(photo); reactToPhoto('view', photo) } }
        if (id === 'magnifier') openMagnifier({ clientX: event.clientX, clientY: event.clientY })
        if (id === 'hourglass') { Body.setAngle(item.body, item.body.angle + Math.PI); Body.setAngularVelocity(item.body, 0); soundRef.current.playInteraction('flip', item.body.position.x, .7); wakeRef.current() }
      }
    }
    root.current?.classList.remove('is-interacting')
    characterRef.current?.style.setProperty('--look-x', '0px'); characterRef.current?.style.setProperty('--look-y', '0px')
    wakeRef.current()
  }
  function emitPickup(id: string) {
    const config = footerToys.find(item => item.id === id)
    const reaction = config && reactionForToy(config.id)
    if (reaction) window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { message: reaction.text, expression: reaction.expression, priority: reaction.priority, durationMs: reaction.durationMs, kind: 'pickup', target: 'footer', reactionId: reaction.id } }))
  }

  function takePhoto(camera?: LiveToy) {
    const now = performance.now()
    if (now - lastShutterAtRef.current < 600) return
    lastShutterAtRef.current = now
    const painting = featuredPaintings[photoIndexRef.current % featuredPaintings.length]
    const id = `photo-${Date.now()}-${photoIndexRef.current++}`
    const next = [...photos, { id, painting, developed: false }].slice(-8)
    setPhotos(next)
    const evicted = photos.slice(0, Math.max(0, photos.length + 1 - 8))
    evicted.forEach(photo => { const timer = photoTimersRef.current.get(photo.id); if (timer) window.clearTimeout(timer); photoTimersRef.current.delete(photo.id) })
    const developTimer = window.setTimeout(() => {
      photoTimersRef.current.delete(id)
      setPhotos(current => current.map(photo => photo.id === id ? { ...photo, developed: true } : photo))
      setStatus(`Photograph developed: ${painting.title ?? 'painting'}. Click the print to view or save it.`)
    }, reducedRef.current ? 0 : 1450)
    photoTimersRef.current.set(id, developTimer)
    const cameraNode = camera?.node
    if (cameraNode) cameraNode.style.zIndex = '30'
    cameraNode?.classList.remove('camera-shutter')
    void cameraNode?.offsetWidth
    cameraNode?.classList.add('camera-shutter')
    const shutterTimer = window.setTimeout(() => { cameraNode?.classList.remove('camera-shutter'); shutterTimersRef.current = shutterTimersRef.current.filter(timer => timer !== shutterTimer) }, 280)
    shutterTimersRef.current.push(shutterTimer)
    setCameraFlash(true)
    const flashTimer = window.setTimeout(() => { setCameraFlash(false); shutterTimersRef.current = shutterTimersRef.current.filter(timer => timer !== flashTimer) }, reducedRef.current ? 0 : 110)
    shutterTimersRef.current.push(flashTimer)
    soundRef.current.playInteraction('camera', camera?.body.position.x, .9)
    setStatus('Photograph taken. Developing…')
    reactToPhoto('take', { id, painting, developed: false })
  }

  function reactToPhoto(action: 'take' | 'view' | 'drop', photo: CameraPhoto) {
    const now = performance.now()
    if (now - lastPhotoViewAtRef.current < 900) return
    lastPhotoViewAtRef.current = now
    const choices: Array<[string, Reaction['expression']]> = action === 'take'
      ? [['hold still. this one needs a second.', 'curious'], ['look at you, professional photographer.', 'happy'], ['wait, let me fix my hair.', 'surprised']]
      : action === 'view'
        ? [['that one is going into the memories folder.', 'happy'], ['okay, that actually turned out pretty well.', 'curious'], [`${photo.painting.title ?? 'that moment'} came out nicely.`, 'happy']]
        : [['careful, the print is still fresh.', 'concerned'], ['easy with that one. it has memories.', 'curious']]
    const [message, expression] = choices[photoDialogueIndexRef.current++ % choices.length]
    window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { message, expression, priority: 3, durationMs: 1900, kind: 'pickup', target: 'footer' } }))
  }

  function playFlute(clientX: number) {
    const fluteToy = toysRef.current.find(item => item.config.id === 'flute')
    const x = fluteToy ? (clientX - (stageRef.current?.getBoundingClientRect().left ?? 0) - fluteToy.body.position.x) / (fluteToy.config.width * fluteToy.scale) : 0
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5]
    const first = Math.max(0, Math.min(scale.length - 1, Math.floor((x + .5) * scale.length)))
    soundRef.current.playFluteSequence([scale[first], scale[(first + 2) % scale.length], scale[(first + 4) % scale.length]])
    const reaction = reactionForToy('flute')
    if (reaction) window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { message: reaction.text, expression: reaction.expression, priority: reaction.priority, durationMs: reaction.durationMs, kind: 'pickup', target: 'footer', reactionId: reaction.id } }))
  }

  function openMagnifier(event: { clientX: number; clientY: number }) {
    if (magnifierAt) { setMagnifierAt(null); return }
    setMagnifierAt({ x: event.clientX, y: event.clientY })
    soundRef.current.playToyEffect('pickup', 'magnifier', .55)
  }

  function pokeCharacter() {
    soundRef.current.playInteraction('boop')
    const now = performance.now(), state = pokeStateRef.current
    state.count++
    state.times = [...state.times.filter(time => now - time < 2500), now]
    // The reference distinguishes ordinary pokes, repeated rapid pokes and milestones.
    const trigger = state.times.length >= 6 ? 'reference-ignoring'
      : state.count % 8 === 0 ? 'reference-lots'
      : state.count >= 10 && state.count % 4 === 2 ? 'reference-flirt'
      : state.times.length >= 3 ? 'reference-annoyed' : 'reference-poke'
    const reaction = selectReaction(trigger, 'footer', recentLinesRef.current)
    if (!reaction) return
    recentLinesRef.current = [...recentLinesRef.current, reaction.id].slice(-12)
    if (characterRef.current) characterRef.current.dataset.pokeCount = String(state.count)
    window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: {
      message: reaction.text.replaceAll('{{count}}', String(state.count)), expression: reaction.expression,
      priority: reaction.priority, durationMs: reaction.durationMs, kind: 'pickup', target: 'footer', reactionId: reaction.id,
    } }))
  }
  function reactToCollection(collection: string) {
    const reaction = selectReaction(`reference-${collection}`, 'footer', recentLinesRef.current)
    if (!reaction) return
    recentLinesRef.current = [...recentLinesRef.current, reaction.id].slice(-12)
    window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { target: 'footer', reactionId: reaction.id } }))
  }
  function onCharacterKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); pokeCharacter() }
  }
  function tidy() {
    reactToCollection('tidy')
    const stage = stageRef.current
    if (!stage) return
    detachCameraMountRef.current(false)
    cameraSnapRef.current?.kill(); cameraSnapRef.current = null; cameraMountBusyRef.current = false
    photoTimersRef.current.forEach(window.clearTimeout); photoTimersRef.current.clear()
    shutterTimersRef.current.forEach(window.clearTimeout); shutterTimersRef.current = []
    setCameraFlash(false)
    setMagnifierAt(null); setOpenPhoto(null)
    setPhotos([])
    soundRef.current.pause(); soundRef.current.stopFluteSequence(); soundRef.current.setMovementGain(1)
    triggerHaptic('poof')
    soundRef.current.playToyEffect('tidy')
    root.current?.classList.remove('is-interacting')
    cancelActiveDrag()
    dropTimersRef.current.forEach(window.clearTimeout); dropTimersRef.current = []
    tidyTweensRef.current.forEach(tween => tween.kill()); tidyTweensRef.current = []
    const margin = 10, gap = 7, rows: Array<{ items: Array<{ toy: LiveToy; width: number; height: number }>; height: number; width: number }> = []
    let row = { items: [] as Array<{ toy: LiveToy; width: number; height: number }>, height: 0, width: 0 }
    for (const toy of toysRef.current.filter(item => !item.config.id.startsWith('photo-'))) {
      const width = toy.body.bounds.max.x - toy.body.bounds.min.x, height = toy.body.bounds.max.y - toy.body.bounds.min.y
      if (row.items.length && row.width + gap + width > stage.clientWidth - margin * 2) { rows.push(row); row = { items: [], height: 0, width: 0 } }
      row.items.push({ toy, width, height }); row.width += (row.items.length > 1 ? gap : 0) + width; row.height = Math.max(row.height, height)
    }
    if (row.items.length) rows.push(row)
    const packedHeight = rows.reduce((sum, current) => sum + current.height, 0)
    const rowGap = rows.length > 1 ? clamp((stage.clientHeight - margin * 2 - packedHeight) / (rows.length - 1), 1, gap) : 0
    const rowTargets: Array<{ toy: LiveToy; x: number; y: number }> = []
    let rowBottom = stage.clientHeight - margin
    for (const current of rows) {
      let cursorX = margin
      for (const item of current.items) {
        rowTargets.push({ toy: item.toy, x: cursorX + item.width / 2, y: rowBottom - current.height / 2 })
        cursorX += item.width + gap
      }
      rowBottom -= current.height + rowGap
    }
    for (const toy of toysRef.current) { Body.setStatic(toy.body, true); Sleeping.set(toy.body, false); Body.setVelocity(toy.body, { x: 0, y: 0 }); Body.setAngularVelocity(toy.body, 0) }
    tapeActiveRef.current = false; tapePointsRef.current = []; tapeCanvasRef.current?.removeAttribute('data-active')
    const tapeContext = tapeCanvasRef.current?.getContext('2d')
    if (tapeContext && tapeCanvasRef.current) tapeContext.clearRect(0, 0, tapeCanvasRef.current.width, tapeCanvasRef.current.height)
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

  const flashCamera = toysRef.current.find(item => item.config.id === 'camera')
  const stageWidth = Math.max(1, stageRef.current?.clientWidth ?? 100)
  const stageHeight = Math.max(1, stageRef.current?.clientHeight ?? 100)
  const cameraFlashStyle = {
    '--flash-x': `${(flashCamera?.body.position.x ?? stageWidth * .4) / stageWidth * 100}%`,
    '--flash-y': `${(flashCamera?.body.position.y ?? stageHeight * .45) / stageHeight * 100}%`,
  } as CSSProperties

  return <section className="draggable-pile" ref={root} aria-labelledby="pile-title">
    <div className="pile-closing"><h2 data-reveal>done for the day? go do something fun :)</h2><Link to="/human">read the human side <span aria-hidden="true">→</span></Link></div>
    <div className="pile-heading" data-reveal><h3 id="pile-title">my “maybe I’ll use this someday” pile</h3><div className="pile-actions"><span>drag it, throw it, </span><button type="button" data-haptic="poof" onClick={tidy}>tidy up</button></div></div>
    <div className="pile-stage" ref={stageRef} data-reveal>
      {cameraFlash && <span className="camera-flash" aria-hidden="true" style={cameraFlashStyle} />}
      <div className="pile-character-wrap" data-character-instance="footer"><div className={`pile-character${expression !== 'neutral' ? ` is-${expression}` : ''}`} ref={characterRef} data-expression={expression} role="button" tabIndex={0} aria-label="Tap the illustrated character to get a reaction" onClick={pokeCharacter} onKeyDown={onCharacterKeyDown}>
        <div className="pile-character-art"><img className="character-base character-light" src="/avatar/me.webp" alt="" /><img className="character-base character-dark" src="/avatar/me-dark.svg" alt="" /><img className="character-brow character-light" src="/avatar/brow-l.webp" alt="" /><img className="character-brow character-dark" src="/avatar/brow-l-dark.svg" alt="" /><img className="character-brow character-light" src="/avatar/brow-r.webp" alt="" /><img className="character-brow character-dark" src="/avatar/brow-r-dark.svg" alt="" /><div className="avatar-face-overlay" dangerouslySetInnerHTML={{ __html: faceOverlay.replaceAll('me1-', 'footer-me-') }} /></div>
      </div>
      <CharacterSpeechBubble state={speech.state} className="pile-speech" placement="footer" /></div>
      {footerToys.map((toy, index) => <button key={toy.id} ref={node => { const current = toysRef.current.find(value => value.config.id === toy.id); if (current) current.node = node }} type="button" className={`pile-object${toy.id === 'cassette' && playing ? ' cassette-playing' : ''}`} data-pile-item={toy.id} aria-label={`${toy.label}. ${toy.id === 'magnifier' ? 'Tap to magnify the page. ' : ''}${toy.id === 'camera' ? 'Tap to take a photograph. ' : ''}${toy.id === 'flute' ? 'Tap to play a short note sequence. ' : ''}${toy.id === 'cassette' ? 'Tap to play or pause the cassette. ' : toy.id === 'hourglass' ? 'Tap to turn it over. ' : ''}Drag to throw, use arrow keys to move, or Home to tidy the pile.`} style={{ '--toy-z': String(2 + index), width: `${toy.width * Math.min(.72, (stageRef.current?.clientWidth ?? 720) / 720 * .72)}px`, height: `${toy.height * Math.min(.72, (stageRef.current?.clientWidth ?? 720) / 720 * .72)}px` } as CSSProperties} onPointerDown={event => begin(event, toy.id)} onPointerMove={move} onPointerUp={event => end(event, toy.id)} onPointerCancel={event => end(event, toy.id, true)} onLostPointerCapture={cancelActiveDrag} onDoubleClick={toy.id === 'magnifier' ? openMagnifier : undefined} onClick={event => { if (event.detail !== 0) return; if (toy.id === 'camera') takePhoto(toysRef.current.find(item => item.config.id === 'camera')); if (toy.id === 'flute') playFlute(event.clientX || innerWidth / 2); if (toy.id === 'cassette') { if (soundRef.current.playing) sound.pause(); else void sound.play() }; if (toy.id === 'magnifier') openMagnifier({ clientX: innerWidth / 2, clientY: innerHeight / 2 }); if (toy.id === 'hourglass') { const item = toysRef.current.find(value => value.config.id === 'hourglass'); if (item) { Body.setAngle(item.body, item.body.angle + Math.PI); Body.setAngularVelocity(item.body, 0); soundRef.current.playInteraction('flip', item.body.position.x, .7); wakeRef.current() } } }} onKeyDown={event => { if ((event.key === 'Enter' || event.key === ' ') && toy.id === 'magnifier') { event.preventDefault(); openMagnifier({ clientX: innerWidth / 2, clientY: innerHeight / 2 }); return }; onKey(event, toy.id) }}><span className="pile-object-art" dangerouslySetInnerHTML={{ __html: art[toy.id] }} /></button>)}
      {photos.map((photo, index) => <button key={photo.id} ref={node => { const current = toysRef.current.find(value => value.config.id === photo.id); if (current) current.node = node }} type="button" className={`pile-object pile-photo${photo.developed ? '' : ' is-developing'}`} data-pile-item={photo.id} aria-label={`Photograph: ${photo.painting.title ?? 'original artwork'}. Drag to move or activate to view and save.`} style={{ '--toy-z': String(22 + index), width: `${66 * Math.min(.72, (stageRef.current?.clientWidth ?? 720) / 720 * .72)}px`, height: `${78 * Math.min(.72, (stageRef.current?.clientWidth ?? 720) / 720 * .72)}px` } as CSSProperties} onPointerDown={event => begin(event, photo.id)} onPointerMove={move} onPointerUp={event => end(event, photo.id)} onPointerCancel={event => end(event, photo.id, true)} onLostPointerCapture={cancelActiveDrag} onClick={event => { if (event.detail === 0 || !lastDragMovedRef.current) { setOpenPhoto(photo); lastPhotoViewAtRef.current = performance.now() } }}><span className="pol-frame"><img src={photo.painting.thumbnail} alt="" draggable="false"/><span>{photo.painting.title ?? 'photo'}</span></span></button>)}
      <canvas ref={tapeCanvasRef} className="cassette-tape-canvas" aria-hidden="true" />
      {magnifierAt && <MagnifierLens initial={magnifierAt} onClose={() => setMagnifierAt(null)} />}
    </div>
    <span className="visually-hidden" aria-live="polite">{status}{tidyCount ? ` ${tidyCount}` : ''}</span>
    {openPhoto && <PhotoViewer photo={openPhoto} onClose={() => setOpenPhoto(null)} />}
  </section>
}

function restingPosition(toy: LiveToy, width: number, height: number) {
  return { x: clamp(toy.config.x * width / 720, 8, width - 8), y: clamp(height - toy.config.floorLift * toy.scale - toy.config.height * toy.scale / 2, 8, height - 8) }
}
