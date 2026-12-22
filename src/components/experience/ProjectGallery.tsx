import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { useSoundActions } from '../audio/SoundProvider'
import './ProjectGallery.css'

const screens = [
  ['overview', 'workspace overview'], ['projects', 'project list'], ['board', 'issue board'], ['issue', 'issue detail and comments'], ['collaboration', 'team discussion'], ['knowledge', 'knowledge documents'],
] as const
type Selection = { src: string; label: string; origin: HTMLButtonElement; ratio: number }
function ScreenshotViewer({ selection, onClose }: { selection: Selection; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null), image = useRef<HTMLImageElement>(null), closing = useRef(false)
  const { playInteraction } = useSoundActions()
  const closeRef = useRef(onClose), sound = useRef(playInteraction)
  closeRef.current = onClose; sound.current = playInteraction
  useEffect(() => {
    const modal = dialog.current!, img = image.current!, origin = selection.origin
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const oldOverflow = document.documentElement.style.overflow
    const start = origin.querySelector('img')!.getBoundingClientRect()
    modal.showModal(); document.documentElement.style.overflow = 'hidden'
    const end = img.getBoundingClientRect()
    const transform = `translate(${start.left - end.left}px,${start.top - end.top}px) scale(${start.width / end.width},${start.height / end.height})`
    const animation = img.animate([{ transform }, { transform: 'none' }], { duration: reduced ? 1 : 700, easing: 'linear(0, .15 10%, .6 25%, .94 45%, 1.025 65%, 1)', fill: 'both' })
    origin.style.opacity = '0'; sound.current('open', start.left + start.width / 2)
    return () => { animation.cancel(); origin.style.opacity = ''; document.documentElement.style.overflow = oldOverflow; modal.close(); origin.focus({ preventScroll: true }) }
  }, [selection])
  const close = () => {
    if (closing.current) return
    closing.current = true; sound.current('close')
    const img = image.current!, destination = selection.origin.querySelector('img')!.getBoundingClientRect(), rect = img.getBoundingClientRect()
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    img.animate([{ transform: 'none' }, { transform: `translate(${destination.left - rect.left}px,${destination.top - rect.top}px) scale(${destination.width / rect.width},${destination.height / rect.height})`, opacity: .1 }], { duration: reduced ? 1 : 480, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).onfinish = () => {
      // Close the top-layer modal before React removes it, then restore the tile
      // after the browser has finished its own native dialog focus restoration.
      dialog.current?.close(); closeRef.current()
      requestAnimationFrame(() => { if (selection.origin.isConnected) selection.origin.focus({ preventScroll: true }) })
    }
  }
  return createPortal(<dialog ref={dialog} className="project-lightbox" aria-label={selection.label} onCancel={e => { e.preventDefault(); close() }} onClick={close} data-interaction-audio="owned">
    <button type="button" className="project-lightbox-close" aria-label="Close project screenshot" onClick={e => { e.stopPropagation(); close() }}>×</button>
    <img ref={image} src={selection.src} alt={selection.label} style={{ aspectRatio: selection.ratio }} draggable={false} />
  </dialog>, document.body)
}
export default function ProjectGallery() {
  const [collection, setCollection] = useState<'mobile' | 'desktop'>('mobile'), [selection, setSelection] = useState<Selection | null>(null)
  const strip = useRef<HTMLDivElement>(null), drag = useRef<{ x: number; scroll: number; distance: number } | null>(null), suppressClick = useRef(false), id = useId()
  const start = (e: PointerEvent<HTMLDivElement>) => {
    suppressClick.current = false
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { x: e.clientX, scroll: e.currentTarget.scrollLeft, distance: 0 }
  }
  useEffect(() => {
    const move = (e: globalThis.PointerEvent) => {
      const current = drag.current, el = strip.current
      if (!current || !el) return
      const dx = e.clientX - current.x
      current.distance = Math.max(current.distance, Math.abs(dx))
      if (current.distance > 5) { suppressClick.current = true; el.classList.add('is-dragging'); el.scrollLeft = current.scroll - dx; e.preventDefault() }
    }
    const end = () => { drag.current = null; strip.current?.classList.remove('is-dragging') }
    window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end); window.addEventListener('blur', end)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); window.removeEventListener('blur', end) }
  }, [])
  return <section className="project-gallery" aria-labelledby={id}>
    <div className="project-gallery-heading"><h4 id={id}>inside the developer platform</h4><div className="project-gallery-collections" aria-label="Screenshot collection">{(['mobile', 'desktop'] as const).map(size => <button type="button" key={size} aria-pressed={collection === size} onClick={() => { setCollection(size); if (strip.current) strip.current.scrollLeft = 0 }}>{size === 'mobile' ? 'mobile web' : size}</button>)}</div></div>
    <div ref={strip} className={`project-screens project-screens-${collection}`} onPointerDown={start} onDragStart={e => e.preventDefault()} role="region" aria-label={`${collection} project screenshots. Drag or scroll horizontally.`} onClickCapture={e => { if (suppressClick.current) { e.preventDefault(); e.stopPropagation(); suppressClick.current = false } }} onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); strip.current?.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 180, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }) } }}>
      {screens.map(([name, label]) => <button key={collection + name} type="button" className="project-shot" aria-label={`Enlarge ${collection} ${label}`} data-interaction-audio="owned" onClick={e => setSelection({ src: `/projects/devcollab/${collection}/${name}.jpg`, label: `DevCollab — ${label} (${collection === 'mobile' ? 'responsive mobile web' : 'desktop'})`, origin: e.currentTarget, ratio: collection === 'mobile' ? 390 / 844 : 1440 / 900 })}><img src={`/projects/devcollab/${collection}/${name}.jpg`} alt={`DevCollab ${label}, populated with synthetic Studio Labs data`} loading="lazy" decoding="async" draggable={false} width={collection === 'mobile' ? 390 : 1440} height={collection === 'mobile' ? 844 : 900} /></button>)}
    </div>
    <p className="project-gallery-caption">real app screens · synthetic Studio Labs workspace · responsive web</p>
    {selection && <ScreenshotViewer selection={selection} onClose={() => setSelection(null)} />}
  </section>
}
