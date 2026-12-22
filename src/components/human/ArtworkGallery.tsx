import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { gsap, ScrollTrigger, motionAllowed } from '../../animations/gsap'
import type { HumanPainting } from '../../data/humanGallery'
import './ArtworkGallery.css'
import { useSoundActions } from '../audio/SoundProvider'

const featured = ['08','21','09','06','24','03']
const waveEase = (value: number) => 1 - Math.pow(1 - value, 3)

export default function ArtworkGallery({ items }: { items: HumanPainting[] }) {
  const sound = useSoundActions(), soundRef = useRef(sound)
  soundRef.current = sound
  const trackRef = useRef<HTMLDivElement>(null)
  const wallRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const pointerRef = useRef<{ id: number; x: number; y: number } | null>(null)
  const activeRef = useRef<number | null>(null)
  const revealedRef = useRef(new Set<number>())
  const revealQueueRef = useRef(0)
  const revealTimerRef = useRef<number | null>(null)
  const closingRef = useRef(false)
  const [expanded, setExpanded] = useState(false)
  const [active, setActive] = useState<number | null>(null)
  const [loaded, setLoaded] = useState(false)
  activeRef.current = active
  const viewerOpen = active !== null

  const queueRevealSound = useCallback(() => {
    revealQueueRef.current += 1
    if (revealTimerRef.current !== null) return
    const playNext = () => {
      if (revealQueueRef.current <= 0) { revealTimerRef.current = null; return }
      revealQueueRef.current -= 1
      soundRef.current.playInteraction('pop')
      revealTimerRef.current = window.setTimeout(playNext, 86)
    }
    playNext()
  }, [])

  useEffect(() => () => {
    if (revealTimerRef.current !== null) window.clearTimeout(revealTimerRef.current)
    revealQueueRef.current = 0
  }, [])

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const update = (progress: number) => {
        const stage = track.querySelector<HTMLElement>('.human-stack-pin')
        const prints = [...track.querySelectorAll<HTMLElement>('.human-print')]
        if (!stage) return
        const sequence = Math.max(0, Math.min(1, progress)) * (prints.length + 1.2)
        let visible = 0
        prints.forEach((print, index) => {
          const t = Math.max(0, Math.min(1, sequence - index))
          print.style.setProperty('--t', waveEase(t).toFixed(3))
          print.style.pointerEvents = t > .9 ? 'auto' : 'none'
          if (t > 0 && !revealedRef.current.has(index)) {
            revealedRef.current.add(index)
            if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) queueRevealSound()
          }
          if (t >= 1) visible++
        })
        stage.style.setProperty('--more-progress', Math.max(0, Math.min(1, sequence - prints.length)).toFixed(3))
        const more = stage.querySelector<HTMLButtonElement>('.human-gallery-toggle')
        if (more) more.style.pointerEvents = sequence > prints.length + .5 ? 'auto' : 'none'
        track.dataset.paintingsVisible = String(visible)
      }
      const st = ScrollTrigger.create({ trigger: track, start: 'top top+=56', end: 'bottom bottom', onUpdate: self => update(self.progress), onRefresh: self => update(self.progress) })
      update(st.progress)
      return () => st.kill()
    })
    media.add('(prefers-reduced-motion: reduce)', () => { track.dataset.reducedMotion = 'true'; return () => { delete track.dataset.reducedMotion } })
    return () => media.revert()
  }, [queueRevealSound])

  const close = useCallback(() => {
    if (activeRef.current === null || closingRef.current) return
    soundRef.current.playInteraction('close')
    closingRef.current = true
    const image = imageRef.current
    const rect = triggerRef.current?.getBoundingClientRect()
    const visible = Boolean(rect && rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight)
    const finish = () => { closingRef.current = false; setActive(null); setLoaded(false) }
    if (image?.naturalWidth && motionAllowed()) {
      const target = visible && rect ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height, borderRadius: 7 } : { opacity: 0, scale: .92 }
      gsap.to(image, { ...target, duration: visible ? .48 : .28, ease: 'power2.inOut', onComplete: finish })
    } else finish()
  }, [])

  useEffect(() => {
    if (!viewerOpen) return
    const shell = document.querySelector<HTMLElement>('.site-shell')
    const previousInert = shell?.inert ?? false
    const previousOverflow = document.body.style.overflow
    if (shell) shell.inert = true
    document.body.style.overflow = 'hidden'
    requestAnimationFrame(() => dialogRef.current?.querySelector<HTMLButtonElement>('.human-viewer-prev')?.focus())
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); close(); return }
      if (event.key === 'ArrowRight') { event.preventDefault(); soundRef.current.playInteraction('flick'); triggerRef.current = null; setActive(index => index === null ? null : (index + 1) % items.length); setLoaded(false); return }
      if (event.key === 'ArrowLeft') { event.preventDefault(); soundRef.current.playInteraction('flick'); triggerRef.current = null; setActive(index => index === null ? null : (index - 1 + items.length) % items.length); setLoaded(false); return }
      if (event.key === 'Tab') {
        const buttons = [...(dialogRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])]
        const first = buttons[0], last = buttons.at(-1)
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (shell) shell.inert = previousInert
      document.body.style.overflow = previousOverflow
      restoreFocusRef.current?.focus({ preventScroll: true })
    }
  }, [viewerOpen, items.length, close])

  useLayoutEffect(() => {
    if (active === null || !loaded || !imageRef.current) return
    const img = imageRef.current
    const thumb = triggerRef.current?.getBoundingClientRect()
    const aspect = items[active].width / items[active].height
    const inset = Math.min(window.innerWidth, window.innerHeight) * .06
    let width = Math.min(window.innerWidth - inset * 2, 880)
    let height = width / aspect
    const maxHeight = window.innerHeight - inset * 2 - 56
    if (height > maxHeight) { height = maxHeight; width = height * aspect }
    const target = { left: (window.innerWidth - width) / 2, top: (window.innerHeight - height) / 2 - 20, width, height }
    const from = thumb && thumb.width > 0 ? { left: thumb.left, top: thumb.top, width: thumb.width, height: thumb.height, borderRadius: 7, opacity: 1 } : { ...target, opacity: 0, scale: .94, borderRadius: 12 }
    gsap.fromTo(img, from, { ...target, borderRadius: 12, opacity: 1, scale: 1, duration: motionAllowed() ? .7 : .01, ease: 'power3.out', clearProps: 'transform' })
  }, [active, loaded, items])

  function open(index: number, source: HTMLElement) {
    closingRef.current = false
    restoreFocusRef.current = source
    triggerRef.current = source
    setLoaded(false)
    setActive(index)
  }
  function seekBy(delta: number) {
    if (closingRef.current) return
    soundRef.current.playInteraction('flick')
    triggerRef.current = null
    setLoaded(false)
    setActive(index => index === null ? null : (index + delta + items.length) % items.length)
  }
  function onViewerPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.target instanceof Element && event.target.closest('.human-viewer-controls')) return
    pointerRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
  }
  function onViewerPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const start = pointerRef.current
    pointerRef.current = null
    if (!start || start.id !== event.pointerId || Math.abs(event.clientX - start.x) < 65 || Math.abs(event.clientX - start.x) < Math.abs(event.clientY - start.y)) return
    seekBy(event.clientX < start.x ? 1 : -1)
  }

  const featuredItems = items.slice(0, featured.length)
  const additionalItems = items.slice(featured.length)
  return <section className="human-art-section" aria-labelledby="human-art-title">
    <div className="human-stack-track" ref={trackRef}>
      <div className="human-stack-pin">
        <div className="human-stack-heading"><h2 id="human-art-title">i paint too.</h2><p>long before i wrote any code.</p></div>
        {featuredItems.map((item, index) => <button className="human-print" type="button" key={item.id} data-id={item.id} aria-label={`Open ${item.title} painting`} onClick={event => open(index, event.currentTarget)} style={{ '--r': item.rotation, '--x': item.offsetX, '--y': item.offsetY } as CSSProperties}>
          <span className="human-print-image"><img src={item.full} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" draggable="false" /></span><span className="human-print-caption">{item.title}</span>
        </button>)}
        <button className="human-gallery-toggle" type="button" aria-expanded={expanded} aria-controls="human-gallery-rest" onClick={() => {
          const next = !expanded
          setExpanded(next)
          if (next) requestAnimationFrame(() => wallRef.current?.scrollIntoView({ behavior: motionAllowed() ? 'smooth' : 'auto', block: 'start' }))
        }}><span>{expanded ? 'show less' : `see the other ${additionalItems.length}`}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button>
      </div>
    </div>
    <div className="human-gallery-body" id="human-gallery-rest" ref={wallRef} hidden={!expanded}>
      <button type="button" className="human-gallery-collapse" onClick={() => setExpanded(false)}>show less</button>
      <div className="human-gallery-grid" aria-label={`The other ${additionalItems.length} paintings`}>
        {additionalItems.map((item, index) => <button className="human-gallery-tile" type="button" key={item.id} aria-label={`Open painting ${index + 7} of ${items.length}`} onClick={event => open(index + featured.length, event.currentTarget)}>
          <span className="human-gallery-frame"><img src={item.thumbnail} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" draggable="false" /></span>
        </button>)}
      </div>
    </div>
    {active !== null && createPortal(<div className="human-viewer" ref={dialogRef} role="dialog" aria-modal="true" aria-label={`Painting ${active + 1} of ${items.length}`} onMouseDown={event => { if (event.target === event.currentTarget) close() }} onPointerDown={onViewerPointerDown} onPointerUp={onViewerPointerUp}>
      <img ref={imageRef} className="human-viewer-image" src={items[active].full} alt={items[active].alt} onLoad={() => setLoaded(true)} draggable="false" />
      <div className="human-viewer-controls"><button type="button" className="human-viewer-prev" aria-label="Previous painting" onClick={() => seekBy(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg></button><span aria-live="polite">{String(active + 1).padStart(2, '0')} / {items.length}</span><button type="button" aria-label="Next painting" onClick={() => seekBy(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg></button></div>
    </div>, document.body)}
  </section>
}
