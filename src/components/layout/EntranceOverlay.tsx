import { useEffect, useRef } from 'react'
import { gsap, motionAllowed } from '../../animations/gsap'
import faceOverlay from '../home/face-overlay.svg?raw'
import './EntranceOverlay.css'

export default function EntranceOverlay({ onComplete }: { onComplete: () => void }) {
  const portraitRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const portrait = portraitRef.current
    const target = document.querySelector<HTMLElement>('[data-profile-avatar]')
    if (!portrait || !target || !motionAllowed()) {
      document.documentElement.dataset.entrance = 'done'
      gsap.set('.app-content', { clearProps: 'filter,opacity' })
      onComplete()
      return
    }
    const size = Math.min(200, window.visualViewport?.height ?? innerHeight)
    gsap.set(portrait, { width: size, height: size, x: 0, y: 0, opacity: 1, scale: 1, borderRadius: size * .18 })
    const timeline = gsap.timeline()
    const greeting = portrait.parentElement?.querySelector<HTMLElement>('.entrance-greeting')
    const lids = portrait.querySelectorAll('.me-eyelid')
    const pupils = portrait.querySelectorAll('.me-pupil')
    gsap.set(lids, { opacity: 0 })
    gsap.set(portrait, { attr: { 'data-expression': 'happy' } })
    if (greeting) timeline.fromTo(greeting, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .28, ease: 'power2.out' }, 0)
    timeline.to(portrait, { duration: .95 })
    timeline.to(lids, { opacity: 1, duration: .08 }).to(pupils, { scaleY: .08, duration: .08 }, '<')
      .to(lids, { opacity: 0, duration: .1 }).to(pupils, { scaleY: 1, duration: .1 }, '<')
    timeline.call(() => {
      document.documentElement.dataset.entrance = 'active'
      const box = target.getBoundingClientRect()
      target.style.opacity = '0'
      gsap.to('.app-content', { opacity: 1, filter: 'blur(0px)', duration: .42, ease: 'power2.out' })
      const x = box.left + box.width / 2 - innerWidth / 2, y = box.top + box.height / 2 - innerHeight / 2, width = box.width, height = box.height
      if (greeting) gsap.to(greeting, { autoAlpha: 0, y: -5, duration: .22, ease: 'power1.out' })
      gsap.to(portrait, { x, y, width, height, borderRadius: getComputedStyle(target).borderRadius, duration: .95, ease: 'power3.inOut', onComplete: () => {
        target.dataset.expression = 'happy'
        gsap.to(target, { opacity: 1, duration: .2, ease: 'power1.out' })
        gsap.to(portrait, { opacity: 0, duration: .2, onComplete: () => {
          document.documentElement.dataset.entrance = 'done'
          target.style.removeProperty('opacity')
          gsap.set('.app-content', { clearProps: 'filter,opacity' })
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
    <span className="entrance-greeting">hi :)</span>
  </div>
}
