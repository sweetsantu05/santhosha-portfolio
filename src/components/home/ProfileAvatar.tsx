import { useCallback, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, motionAllowed } from '../../animations/gsap'
import './ProfileAvatar.css'

export default function ProfileAvatar() {
  const rootRef = useRef<HTMLButtonElement>(null)
  const headRef = useRef<SVGGElement>(null)
  const eyesRef = useRef<SVGGElement>(null)
  useGSAP(() => {
    const node = rootRef.current
    const eyes = eyesRef.current
    if (!node || !eyes || !motionAllowed()) return
    const blink = gsap.to(eyes, { scaleY: .08, transformOrigin: '50% 54%', duration: .09, ease: 'power2.inOut', yoyo: true, repeat: -1, repeatDelay: 4.5 + Math.random() * 2.5, delay: 2, paused: true })
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) blink.restart()
      else { blink.pause(0); gsap.set(eyes, { scaleY: 1 }) }
    }, { threshold: .15 })
    observer.observe(node)
    return () => { observer.disconnect(); blink.kill() }
  }, { scope: rootRef })

  const track = useCallback((event: React.PointerEvent<HTMLButtonElement>) => {
    if (!motionAllowed() || !rootRef.current || !headRef.current || !eyesRef.current) return
    const bounds = rootRef.current.getBoundingClientRect()
    const x = gsap.utils.clamp(-1, 1, ((event.clientX - bounds.left) / bounds.width - .5) * 2)
    const y = gsap.utils.clamp(-1, 1, ((event.clientY - bounds.top) / bounds.height - .5) * 2)
    gsap.to(eyesRef.current, { x: x * 1.35, y: y * 1.05, duration: .32, ease: 'power2.out', overwrite: true })
    gsap.to(headRef.current, { rotation: x * 1.7, x: x * 1.2, y: y * .7, transformOrigin: '50% 68%', duration: .55, ease: 'power2.out', overwrite: true })
  }, [])

  const settle = useCallback(() => {
    if (!motionAllowed() || !headRef.current || !eyesRef.current) return
    gsap.to(eyesRef.current, { x: 0, y: 0, duration: .45, ease: 'power2.out', overwrite: true })
    gsap.to(headRef.current, { x: 0, y: 0, rotation: 0, duration: .65, ease: 'elastic.out(1,.6)', overwrite: true })
  }, [])

  const react = useCallback(() => {
    if (!motionAllowed() || !headRef.current || !eyesRef.current) return
    gsap.timeline()
      .to(headRef.current, { rotation: 4, y: -2, duration: .16, ease: 'power2.out' })
      .to(headRef.current, { rotation: -2, y: 1, duration: .18, ease: 'power2.inOut' })
      .to(headRef.current, { rotation: 0, y: 0, duration: .45, ease: 'elastic.out(1,.5)' })
  }, [])

  return <button ref={rootRef} type="button" className="profile-avatar" aria-label="Illustrated profile character. Click for a small reaction." onPointerMove={track} onPointerLeave={settle} onPointerDown={track} onClick={react} onFocus={react}>
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="avatar-paper" x2="0" y2="1"><stop stopColor="#fbf8ee"/><stop offset="1" stopColor="#e9e2d2"/></linearGradient>
        <linearGradient id="avatar-skin" x2=".8" y2="1"><stop stopColor="#f1d2b4"/><stop offset="1" stopColor="#d9aa89"/></linearGradient>
        <pattern id="avatar-grain" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".35" fill="#826d58" opacity=".2"/><circle cx="4" cy="3" r=".25" fill="#826d58" opacity=".16"/></pattern>
      </defs>
      <rect x=".5" y=".5" width="119" height="119" fill="url(#avatar-paper)" stroke="#d7d1c5"/>
      <circle cx="60" cy="60" r="45" fill="none" stroke="#c9b89f" strokeWidth=".8" opacity=".55"/>
      <g ref={headRef} className="avatar-head" stroke="#3b342e" strokeLinecap="round" strokeLinejoin="round">
        <path d="M35 96c2-9 9-14 20-17h12c13 3 20 9 22 17v24H35Z" fill="#667b78" strokeWidth="1.5"/>
        <path d="M50 75v12c5 7 15 7 20 0V72" fill="url(#avatar-skin)" strokeWidth="1.4"/>
        <path d="M35 49c0-21 11-34 26-34 18 0 29 13 28 35l-3 20c-3 14-14 24-25 24S39 82 36 69Z" fill="url(#avatar-skin)" strokeWidth="1.7"/>
        <path d="M34 52c-5-15 0-33 13-40 5-3 9-4 13-3 6-5 17-3 22 2 12 3 18 17 15 30l-2 13-4-2-3-17c-8 2-17-2-22-8-6 8-16 13-29 13l-1 14-3 1Z" fill="#37332f" strokeWidth="1.7"/>
        <path d="M40 51c-7-3-10 3-8 10 1 5 4 8 8 7m47-17c7-3 10 3 8 10-1 5-4 8-8 7" fill="url(#avatar-skin)" strokeWidth="1.3"/>
        <path d="M43 53c4-2 9-2 13 .2m13 0c4-2 9-2 13 0" fill="none" strokeWidth="1.4"/>
        <g ref={eyesRef} className="avatar-eyes">
          <ellipse cx="49" cy="59" rx="4.5" ry="3.2" fill="#fffdf8" strokeWidth=".7"/>
          <ellipse cx="76" cy="59" rx="4.5" ry="3.2" fill="#fffdf8" strokeWidth=".7"/>
          <circle cx="50" cy="59.2" r="1.65" fill="#342f29" stroke="none"/><circle cx="75" cy="59.2" r="1.65" fill="#342f29" stroke="none"/>
          <circle cx="50.5" cy="58.6" r=".5" fill="#fff" stroke="none"/><circle cx="75.5" cy="58.6" r=".5" fill="#fff" stroke="none"/>
        </g>
        <path d="M63 60c-1 5-3 9-2 11 1 1 3 1 4 0m-10 7c4 3 9 3 13 0" fill="none" strokeWidth="1.1"/>
        <path d="M42 47c4-3 10-4 15-2m13 0c5-2 10-1 14 2" fill="none" strokeWidth="2"/>
        <path d="M39 35c5-9 12-13 19-14m5 1c11 1 18 7 22 15" fill="none" stroke="#837665" strokeWidth="1.2" opacity=".7"/>
        <path d="M44 68c3 2 5 2 8 1m21 0c3 1 5 1 8-1" fill="none" stroke="#b87569" strokeWidth="1.3" opacity=".6"/>
        <path d="M44 98c5-4 10-6 16-6s12 2 17 6" fill="none" stroke="#f1e6d8" strokeWidth="1.3" opacity=".75"/>
      </g>
      <rect x="1" y="1" width="118" height="118" fill="url(#avatar-grain)" pointerEvents="none"/>
    </svg>
  </button>
}
