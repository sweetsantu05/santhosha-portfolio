import { useEffect, useRef, useState } from 'react'
import './ArtworkGallery.css'

export type ArtworkGalleryItem = {
  src: string
  alt: string
  title?: string
  description?: string
  credit?: string
}

export default function ArtworkGallery({ items }: { items: ArtworkGalleryItem[] }) {
  const [active, setActive] = useState<number | null>(null)
  const priorFocus = useRef<HTMLElement | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (active === null) return
    priorFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setActive(null)
      if (event.key === 'ArrowRight') setActive(index => index === null ? null : (index + 1) % items.length)
      if (event.key === 'ArrowLeft') setActive(index => index === null ? null : (index - 1 + items.length) % items.length)
      if (event.key === 'Tab') {
        const controls = [...(dialogRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])]
        const first = controls[0], last = controls.at(-1)
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = oldOverflow
      priorFocus.current?.focus()
    }
  }, [active, items.length])

  function move(delta: number) { setActive(index => index === null ? null : (index + delta + items.length) % items.length) }
  if (!items.length) return null
  return <section className="artwork-gallery" aria-label="Illustration gallery">
    <div className="artwork-gallery-prints">{items.map((item, index) => <figure key={`${item.src}-${item.title ?? item.alt}`} data-reveal data-reveal-delay={String(index * .08)}>
      <button type="button" className="artwork-print" onClick={() => setActive(index)} aria-label={`View ${item.title ?? item.alt}`}>
        <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
        {(item.title || item.description || item.credit) && <span className="artwork-print-caption"><strong>{item.title}</strong>{item.credit && <small>{item.credit}</small>}{item.description && <small>{item.description}</small>}</span>}
      </button>
    </figure>)}</div>
    {active !== null && <div className="artwork-viewer" ref={dialogRef} role="dialog" aria-modal="true" aria-label={`${items[active].title ?? 'Artwork'} viewer`} onMouseDown={event => { if (event.target === event.currentTarget) setActive(null) }}>
      <button ref={closeRef} type="button" className="artwork-viewer-close" onClick={() => setActive(null)} aria-label="Close artwork viewer">×</button>
      {items.length > 1 && <button type="button" className="artwork-viewer-nav artwork-viewer-prev" onClick={() => move(-1)} aria-label="Previous artwork">←</button>}
      <figure className="artwork-viewer-figure"><img src={items[active].src} alt={items[active].alt} /><figcaption><strong>{items[active].title}</strong><span>{items[active].credit}</span><small>{active + 1} / {items.length}</small></figcaption></figure>
      {items.length > 1 && <button type="button" className="artwork-viewer-nav artwork-viewer-next" onClick={() => move(1)} aria-label="Next artwork">→</button>}
    </div>}
  </section>
}
