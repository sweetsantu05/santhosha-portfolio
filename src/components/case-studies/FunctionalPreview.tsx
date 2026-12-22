import { useEffect, useRef, useState } from 'react'
import type { CaseStudy } from '../../data/caseStudies'
import { useSoundActions } from '../audio/SoundProvider'
import '../home/ProjectCards.css'

export default function FunctionalPreview({ study, playing = true }: { study: CaseStudy; playing?: boolean }) {
  const root = useRef<HTMLDivElement>(null), [phase, setPhase] = useState(0), { playInteraction } = useSoundActions(), sound = useRef(playInteraction)
  sound.current = playInteraction
  const incident = study.visual === 'incidents'
  useEffect(() => {
    const node = root.current!
    let timers: ReturnType<typeof setTimeout>[] = [], loop: ReturnType<typeof setInterval> | undefined, visible = false
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const stop = () => { timers.forEach(clearTimeout); timers = []; clearInterval(loop) }
    const run = () => {
      stop()
      if (document.hidden || !visible || !playing) return
      if (reduced) { setPhase(4); return }
      const cycle = () => {
        timers = []; setPhase(0)
        for (const [ms, step, event] of [[270, 1, 'msgIn'], [650, 2, 'key'], [1820, 3, 'msgOut'], [2690, 4, 'read']] as const) timers.push(setTimeout(() => { setPhase(step); if (!incident && node.closest('.project-preview-float')) { const rect = node.getBoundingClientRect(); sound.current(event, rect.left + rect.width / 2) } }, ms))
        if (!incident) for (const ms of [800, 940, 1120, 1280, 1440]) timers.push(setTimeout(() => { if (node.closest('.project-preview-float')) sound.current('key') }, ms))
      }
      cycle(); loop = setInterval(cycle, 3800)
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) run(); else stop() }, { threshold: .2 })
    observer.observe(node); document.addEventListener('visibilitychange', run)
    return () => { observer.disconnect(); stop(); document.removeEventListener('visibilitychange', run) }
  }, [incident, playing])
  return <div ref={root} className={`project-functional-preview ${incident ? 'is-incident' : 'is-collaboration'}`} data-phase={phase} role="img" aria-label={incident ? 'Illustrative demo: a DB_MAIN signal enters an in-memory queue, is grouped into a P0 incident, investigated, resolved, then closed after a root-cause note.' : 'Illustrative demo: a project issue receives a comment and moves from in progress to done. Synthetic example, not a screenshot.'}>
    <div className="functional-preview-head"><span aria-hidden="true">‹</span>{incident ? 'incident activity' : 'Developer Platform'}<small>demo</small></div>
    {incident ? <div className="functional-preview-body"><div className="incident-demo-signal"><i />DB_MAIN <span>timeout signal</span></div><div className="incident-demo-track"><span className={phase >= 1 ? 'reached' : ''}>ingest</span><i>→</i><span className={phase >= 2 ? 'reached' : ''}>group</span><i>→</i><span className={phase >= 3 ? 'reached' : ''}>incident</span></div><div className="incident-demo-result"><b>P0</b><span>{['queued', 'OPEN', 'INVESTIGATING', 'RESOLVED', 'CLOSED'][phase]}</span><small>{phase === 4 ? 'root cause recorded' : phase >= 2 ? 'same component · < 10s' : 'in-memory prototype'}</small></div></div> : <div className="functional-preview-body"><div className="collab-demo-issue"><span>DEV-1</span><b>Keep issue updates in sync</b><small>{phase >= 4 ? 'done' : 'in progress'}</small></div><div className={`collab-demo-comment ${phase >= 1 ? 'appeared' : ''}`}><b>Studio engineer</b>Ready for the reconnect check?</div><div className={`collab-demo-reply ${phase >= 3 ? 'appeared' : ''}`}>Verified after reload. <span className={phase >= 4 ? 'saved' : ''}>{phase >= 4 ? '✓✓' : '◷'}</span></div><div className="collab-demo-input">{phase === 2 ? <span className="collab-demo-typed">Verified after reload.</span> : 'Add a comment…'}</div></div>}
  </div>
}
