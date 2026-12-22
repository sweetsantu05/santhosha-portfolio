import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { HumanPainting } from '../../data/humanGallery'

export function MagnifierLens({ initial, onClose }: { initial: { x: number; y: number }; onClose: () => void }) {
  const lensRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const lens = lensRef.current, content = contentRef.current
    const source = document.querySelector<HTMLElement>('.site-shell')
    if (!lens || !content || !source) return
    const activeLens = lens, activeSource = source
    const clone = source.cloneNode(true) as HTMLElement
    clone.setAttribute('aria-hidden', 'true'); clone.setAttribute('inert', '')
    clone.querySelectorAll<HTMLElement>('[id]').forEach(node => node.removeAttribute('id'))
    clone.querySelectorAll<HTMLElement>('a,button,input,textarea,select,[tabindex]').forEach(node => { node.tabIndex = -1 })
    Object.assign(clone.style, { position: 'absolute', inset: '0 auto auto 0', width: `${source.getBoundingClientRect().width}px`, maxWidth: 'none', margin: '0', transformOrigin: '0 0', pointerEvents: 'none' })
    content.replaceChildren(clone)
    const radius = 125, zoom = 2.6
    let x = initial.x, y = initial.y, raf = 0
    const pilePairs: Array<[HTMLElement, HTMLElement]> = []
    const refreshPilePairs = () => {
      pilePairs.length = 0
      for (const original of source.querySelectorAll<HTMLElement>('[data-pile-item]')) {
        const id = original.dataset.pileItem
        const mirror = id && clone.querySelector<HTMLElement>(`[data-pile-item="${CSS.escape(id)}"]`)
        if (mirror) pilePairs.push([original, mirror])
      }
    }
    const schedule = () => { if (!raf) raf = requestAnimationFrame(frame) }
    const move = (event: PointerEvent) => { if (event.isPrimary) { x = event.clientX; y = event.clientY; schedule() } }
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') closeRef.current() }
    function frame() {
      raf = 0
      const bounds = activeSource.getBoundingClientRect()
      activeLens.style.left = `${x - radius}px`; activeLens.style.top = `${y - radius}px`
      const sampleX = x - bounds.left, sampleY = y - bounds.top
      clone.style.transform = `translate3d(${radius - sampleX * zoom}px,${radius - sampleY * zoom}px,0) scale(${zoom})`
      for (const [original, mirror] of pilePairs) mirror.style.transform = original.style.transform
    }
    const refresh = (records?: MutationRecord[]) => {
      if (!records || records.some(record => record.type === 'childList')) refreshPilePairs()
      schedule()
    }
    refreshPilePairs()
    const pileObserver = source.querySelector('.pile-stage') ? new MutationObserver(refresh) : null
    pileObserver?.observe(source.querySelector('.pile-stage')!, { attributes: true, attributeFilter: ['style'], childList: true, subtree: true })
    const scroll = () => schedule()
    const resize = () => { refreshPilePairs(); schedule() }
    window.addEventListener('pointermove', move, { passive: true }); window.addEventListener('keydown', key)
    window.addEventListener('scroll', scroll, { passive: true }); window.addEventListener('resize', resize, { passive: true })
    schedule()
    return () => { cancelAnimationFrame(raf); pileObserver?.disconnect(); window.removeEventListener('pointermove', move); window.removeEventListener('keydown', key); window.removeEventListener('scroll', scroll); window.removeEventListener('resize', resize); content.replaceChildren() }
  }, [])

  return createPortal(<div ref={lensRef} className="magnifier-lens" aria-hidden="true"><div className="magnifier-clip"><div ref={contentRef} className="magnifier-content"/></div><span className="magnifier-glass-shine"/><span className="magnifier-handle"/><span className="magnifier-zoom">2.6×</span><button type="button" className="magnifier-close" aria-label="Close magnified view" onClick={onClose}>×</button></div>, document.body)
}

export function PhotoViewer({ photo, onClose }: { photo: { id: string; painting: HumanPainting }; onClose: () => void }) {
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') closeRef.current() }
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'; window.addEventListener('keydown', key)
    return () => { document.body.style.overflow = oldOverflow; window.removeEventListener('keydown', key) }
  }, [])
  return createPortal(<div className="photo-viewer" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><section className="photo-viewer-card" role="dialog" aria-modal="true" aria-label={`Photograph ${photo.painting.title ?? photo.painting.id}`}><button className="photo-viewer-close" type="button" onClick={onClose} aria-label="Close photograph">×</button><img src={photo.painting.full} alt={photo.painting.alt} /><div className="photo-viewer-actions"><span>{photo.painting.title ?? 'original artwork'}</span><a href={photo.painting.full} download={`santhosha-artwork-${photo.painting.id}.jpg`}>save image ↗</a></div></section></div>, document.body)
}
