import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { caseStudies, type CaseStudy } from '../../data/caseStudies'
import CaseStudyPreview from '../case-studies/CaseStudyPreview'
import { useSoundActions } from '../audio/SoundProvider'
import './ProjectCards.css'

export function CaseStudyCards() {
  const [active, setActive] = useState<CaseStudy | null>(null)
  const [visible, setVisible] = useState(false)
  const floating = useRef<HTMLDivElement>(null), position = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 }), frame = useRef(0), hide = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const { playInteraction } = useSoundActions()
  const stop = () => { clearTimeout(hide.current); cancelAnimationFrame(frame.current); frame.current = 0; setActive(null); setVisible(false) }
  useEffect(() => {
    const hidden = () => { if (document.hidden) stop() }
    window.addEventListener('blur', stop); window.addEventListener('pagehide', stop); document.addEventListener('visibilitychange', hidden)
    return () => { clearTimeout(hide.current); cancelAnimationFrame(frame.current); window.removeEventListener('blur', stop); window.removeEventListener('pagehide', stop); document.removeEventListener('visibilitychange', hidden) }
  }, [])
  const animate = () => {
    const el = floating.current
    if (!el) { frame.current = 0; return }
    const p = position.current, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, dx = p.targetX - p.x
    p.x += reduced ? dx : .18 * dx; p.y += reduced ? p.targetY - p.y : .18 * (p.targetY - p.y)
    el.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) rotate(${reduced ? 0 : Math.max(-6, Math.min(6, dx * .08))}deg)`
    frame.current = Math.abs(p.targetX - p.x) + Math.abs(p.targetY - p.y) > .3 ? requestAnimationFrame(animate) : 0
  }
  const target = (e: PointerEvent) => {
    const width = 220, height = 156, flip = e.clientX + 22 + width > innerWidth - 12
    position.current.targetX = Math.max(12, flip ? e.clientX - width - 22 : e.clientX + 22)
    position.current.targetY = Math.min(innerHeight - height - 12, Math.max(12, e.clientY - height - 14))
    if (floating.current) floating.current.style.transformOrigin = flip ? '100% 100%' : '0 100%'
  }
  const enter = (e: PointerEvent, study: CaseStudy) => {
    if (e.pointerType !== 'mouse' || !matchMedia('(hover:hover) and (pointer:fine)').matches) return
    clearTimeout(hide.current); target(e)
    if (!active) { position.current.x = position.current.targetX; position.current.y = position.current.targetY + 16; playInteraction('pop', e.clientX) }
    setActive(study); setVisible(true); cancelAnimationFrame(frame.current); frame.current = requestAnimationFrame(animate)
  }
  return <>
    <div className="project-case-cards">{caseStudies.map(study => <Link key={study.id} className="project-case-card" to={study.path} onPointerEnter={e => enter(e, study)} onPointerMove={e => { if (!active || e.pointerType !== 'mouse') return; target(e); if (!frame.current) frame.current = requestAnimationFrame(animate) }} onPointerLeave={() => { setVisible(false); hide.current = setTimeout(stop, 450) }} onClick={stop}>
      <span className="project-case-kicker">case study</span><strong>{study.visual === 'collaboration' ? 'developer collaboration, in real time' : 'making sense of system failures'}</strong><span className="project-case-description">{study.visual === 'collaboration' ? 'workspaces, issues and conversations that keep a team’s work connected.' : 'from incoming signals to grouped incidents, investigation and resolution.'}</span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M5 15 15 5M5 5h10v10" /></svg>
    </Link>)}</div>
    {active && createPortal(<div className={`project-preview-float${visible ? '' : ' is-leaving'}`} ref={floating} aria-hidden="true" style={{ transform: `translate3d(${position.current.x}px,${position.current.y}px,0)` }}><CaseStudyPreview key={active.id} study={active} playing={visible} /></div>, document.body)}
  </>
}
export default function SelectedProjects() {
  return <div className="experience-projects"><CaseStudyCards /><Link className="experience-all-cases" to="/case-studies">all case studies <span aria-hidden="true">›</span></Link></div>
}
