import { useEffect, useRef } from 'react'
import { gsap, motionAllowed } from '../../animations/gsap'
import faceOverlay from '../home/face-overlay.svg?raw'
import './EntranceOverlay.css'

export default function EntranceOverlay({ onComplete }: { onComplete: () => void }) {
  const portraitRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const portrait = portraitRef.current
    const target = document.querySelector<HTMLElement>('[data-profile-avatar]')
    if (!portrait || !target || !motionAllowed()) { onComplete(); return }
    const size = Math.min(200, window.visualViewport?.height ?? innerHeight)
    gsap.set(portrait, { width: size, height: size, x: 0, y: 0, opacity: 1, scale: 1, borderRadius: size * .18 })
    const timeline = gsap.timeline()
    timeline.to(portrait, { duration: .82 })
    timeline.call(() => {
      document.documentElement.dataset.entrance = 'active'
      const box = target.getBoundingClientRect()
      gsap.to('.app-content', { opacity: 1, filter: 'blur(0px)', duration: .68, ease: 'power2.out' })
      const x = box.left + box.width / 2 - innerWidth / 2, y = box.top + box.height / 2 - innerHeight / 2, width = box.width, height = box.height
      gsap.to(portrait, { x, y, width, height, borderRadius: getComputedStyle(target).borderRadius, duration: .78, ease: 'power3.inOut', onComplete: () => {
        target.style.opacity = '1'
        gsap.to(portrait, { opacity: 0, duration: .14, onComplete: () => {
          document.documentElement.dataset.entrance = 'done'
          try { localStorage.setItem('santhosha-entry-complete', 'yes') } catch { /* The page remains available if storage is blocked. */ }
          onComplete()
        } })
      } })
    })
    return () => { timeline.kill(); gsap.killTweensOf(portrait); gsap.killTweensOf('.app-content') }
  }, [onComplete])

  return <div className="entrance-overlay" aria-hidden="true">
    <div ref={portraitRef} className="entrance-portrait">
      <div className="entrance-avatar-art">
        <img className="entrance-avatar-base entrance-light-layer" src="/avatar/me.webp" alt="" />
        <img className="entrance-avatar-base entrance-dark-layer" src="/avatar/me-dark.svg" alt="" />
        <img className="entrance-avatar-brow entrance-light-layer" src="/avatar/brow-l.webp" alt="" />
        <img className="entrance-avatar-brow entrance-dark-layer" src="/avatar/brow-l-dark.svg" alt="" />
        <img className="entrance-avatar-brow entrance-light-layer" src="/avatar/brow-r.webp" alt="" />
        <img className="entrance-avatar-brow entrance-dark-layer" src="/avatar/brow-r-dark.svg" alt="" />
        <div className="entrance-face-overlay" dangerouslySetInnerHTML={{ __html: faceOverlay.replaceAll('me1-', 'entrance-me-') }} />
      </div>
    </div>
  </div>
}
