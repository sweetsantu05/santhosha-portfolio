import { useRef, type ReactNode } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, motionAllowed } from '../../animations/gsap'

type Props = { title: string; description: string; caption?: string; className?: string; children: ReactNode }

export default function TechnicalDiagram({ title, description, caption, className = '', children }: Props) {
  const root = useRef<HTMLElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    const node = surface.current
    if (!node || !motionAllowed()) return
    gsap.set(node, { transformPerspective: 900, transformOrigin: '50% 50%' })
    const tiltX = gsap.quickTo(node, 'rotationX', { duration: .3, ease: 'power2.out' })
    const tiltY = gsap.quickTo(node, 'rotationY', { duration: .3, ease: 'power2.out' })
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const rect = node.getBoundingClientRect()
      tiltX(-((event.clientY - rect.top) / rect.height - .5) * 2.2)
      tiltY(((event.clientX - rect.left) / rect.width - .5) * 2.2)
    }
    const reset = () => { tiltX(0); tiltY(0) }
    node.addEventListener('pointermove', move, { passive: true })
    node.addEventListener('pointerleave', reset)
    return () => { node.removeEventListener('pointermove', move); node.removeEventListener('pointerleave', reset); gsap.killTweensOf(node) }
  }, { scope: root })
  return <figure className={`technical-diagram ${className}`} ref={root}>
    <div className="diagram-surface" ref={surface} role="img" aria-label={`${title}. ${description}`}>
      {children}
    </div>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
}
