import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, motionAllowed } from '../../animations/gsap'
import faceOverlay from '../home/face-overlay.svg?raw'
import './EntranceOverlay.css'
import { CharacterSpeechBubble } from '../home/CharacterSpeechBubble'

type EntranceExpression = 'happy' | 'neutral' | 'curious' | 'surprised' | 'closed-eye-smile'
type EntranceGreeting = { id: string; text: string; expression: EntranceExpression }

// “hi :)” is the greeting observed on the live reference. The other lines are
// original to this site and use expressions already supported by its avatar art.
const greetings: EntranceGreeting[] = [
  { id: 'reference-hi', text: 'hi :)', expression: 'happy' },
  { id: 'site-good-to-see-you', text: 'good to see you.', expression: 'happy' },
  { id: 'site-back-again', text: 'back again?', expression: 'curious' },
  { id: 'site-oh-hello', text: 'oh, hello.', expression: 'surprised' },
  { id: 'site-welcome-back', text: 'hey there.', expression: 'closed-eye-smile' },
]
const greetingStorageKey = 'portfolio:entrance-greeting'

function chooseGreeting(): EntranceGreeting {
  let previousId = ''
  try { previousId = sessionStorage.getItem(greetingStorageKey) ?? '' } catch { /* Storage can be unavailable. */ }
  const previousIndex = greetings.findIndex(({ id }) => id === previousId)
  if (previousIndex >= 0) return greetings[(previousIndex + 1) % greetings.length]
  return greetings[Math.floor(Math.random() * greetings.length)] ?? greetings[0]
}

export default function EntranceOverlay({ onComplete }: { onComplete: () => void }) {
  const portraitRef = useRef<HTMLDivElement>(null)
  const [greeting] = useState(chooseGreeting)

  useLayoutEffect(() => {
    try { sessionStorage.setItem(greetingStorageKey, greeting.id) } catch { /* Greeting selection still works without storage. */ }

    const portrait = portraitRef.current
    const target = document.querySelector<HTMLElement>('[data-profile-avatar]')
    const app = document.querySelector<HTMLElement>('.app-content')
    const backdrop = document.querySelector<HTMLElement>('.entrance-backdrop')
    const bubble = document.querySelector<HTMLElement>('.entrance-greeting')
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (navigation?.type === 'reload' || navigation?.type === 'back_forward') {
      try { const saved = Number(sessionStorage.getItem('portfolio:scroll:/')); if (saved > 0) window.scrollTo({ top: saved, behavior: 'instant' }) } catch { /* native restoration */ }
    }
    const visibleTarget = () => { const box = target?.getBoundingClientRect(); return Boolean(box && box.bottom > 0 && box.top < innerHeight) }
    if (!portrait || !target || !app || !backdrop || !motionAllowed() || !visibleTarget()) {
      document.documentElement.dataset.entrance = 'done'
      gsap.set('.app-content', { clearProps: 'filter,opacity,visibility' })
      onComplete()
      return
    }

    const viewport = window.visualViewport
    const size = Math.min(200, viewport?.height ?? innerHeight)
    // Fixed-position 50% is based on the layout viewport (which excludes the
    // scrollbar), unlike innerWidth on desktop Chrome.
    const flight = { progress: 0 }
    const renderFlight = () => {
      const box = target.getBoundingClientRect(), p = flight.progress
      gsap.set(portrait, {
        x: p * (box.left + box.width / 2 - document.documentElement.clientWidth / 2),
        y: p * (box.top + box.height / 2 - document.documentElement.clientHeight / 2),
        width: size + p * (box.width - size), height: size + p * (box.height - size),
        borderRadius: size * .18 + p * (parseFloat(getComputedStyle(target).borderRadius) - size * .18),
      })
    }
    const lids = portrait.querySelectorAll('.me-eyelid')
    const pupils = portrait.querySelectorAll('.me-pupil')
    const brows = portrait.querySelectorAll<HTMLElement>('.entrance-avatar-brow-right')

    gsap.set(portrait, { width: size, height: size, x: 0, y: 0, opacity: 1, scale: 1, borderRadius: size * .18 })
    gsap.set(portrait, { attr: { 'data-expression': greeting.expression } })
    gsap.set(lids, { opacity: greeting.expression === 'closed-eye-smile' ? 1 : 0 })
    gsap.set(pupils, { scaleY: greeting.expression === 'closed-eye-smile' ? .08 : 1, transformOrigin: '50% 50%' })
    gsap.set(brows, { y: 0 })
    if (greeting.expression === 'curious') gsap.set(brows, { y: -1 })
    target.style.opacity = '0'

    const timeline = gsap.timeline({ onComplete: () => {
      target.style.removeProperty('opacity')
      gsap.set(app, { clearProps: 'filter,opacity,visibility' })
      document.documentElement.dataset.entrance = 'done'
      onComplete()
    } })

    timeline.fromTo(bubble, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .26, ease: 'power2.out' }, 0)
      .to({}, { duration: .52 })

    if (greeting.expression !== 'closed-eye-smile') {
      timeline.to(lids, { opacity: 1, duration: .075 }, '<')
        .to(pupils, { scaleY: .08, duration: .075 }, '<')
        .to(lids, { opacity: 0, duration: .085 })
        .to(pupils, { scaleY: 1, duration: .085 }, '<')
    } else timeline.to({}, { duration: .16 })

    timeline.call(() => {
      document.documentElement.dataset.entrance = 'active'
      gsap.set(app, { visibility: 'visible', opacity: 0, filter: 'blur(7px)' })
      target.dataset.expression = greeting.expression
    })
      .to(backdrop, { opacity: 0, duration: .92, ease: 'power1.inOut' }, '+=0.02')
      .fromTo(app, { opacity: 0, filter: 'blur(7px)' }, { opacity: 1, filter: 'blur(0px)', duration: .76, ease: 'power2.out' }, '<')
      .to(bubble, { autoAlpha: 0, y: -5, duration: .18, ease: 'power1.out' }, '<')
      .to(flight, { progress: 1, duration: 1.18, ease: 'power3.inOut', onUpdate: renderFlight }, '<')
      .call(renderFlight)
      .to(target, { opacity: 1, duration: .18, ease: 'power1.out' }, '>')
      .to(portrait, { opacity: 0, duration: .18, ease: 'power1.out' }, '<')

    const onGeometryChange = () => {
      if (!visibleTarget()) timeline.progress(1)
      else if (flight.progress > 0) renderFlight()
    }
    window.addEventListener('scroll', onGeometryChange, { passive: true })
    window.addEventListener('resize', onGeometryChange)
    return () => {
      window.removeEventListener('scroll', onGeometryChange)
      window.removeEventListener('resize', onGeometryChange)
      target.style.removeProperty('opacity')
      timeline.kill()
      gsap.killTweensOf([portrait, target, app, backdrop, bubble, ...lids, ...pupils, ...brows])
    }
  }, [greeting, onComplete])

  return <div className="entrance-overlay" aria-hidden="true">
    <div className="entrance-backdrop" />
    <div ref={portraitRef} className="entrance-portrait">
      <div className="entrance-avatar-art">
        <img className="entrance-avatar-base entrance-light-layer" src="/avatar/me.webp" alt="" />
        <img className="entrance-avatar-base entrance-dark-layer" src="/avatar/me-dark.svg" alt="" />
        <img className="entrance-avatar-brow entrance-avatar-brow-left entrance-light-layer" src="/avatar/brow-l.webp" alt="" />
        <img className="entrance-avatar-brow entrance-avatar-brow-left entrance-dark-layer" src="/avatar/brow-l-dark.svg" alt="" />
        <img className="entrance-avatar-brow entrance-avatar-brow-right entrance-light-layer" src="/avatar/brow-r.webp" alt="" />
        <img className="entrance-avatar-brow entrance-avatar-brow-right entrance-dark-layer" src="/avatar/brow-r-dark.svg" alt="" />
        <div className="entrance-face-overlay" dangerouslySetInnerHTML={{ __html: faceOverlay.replaceAll('me1-', 'entrance-me-') }} />
      </div>
    </div>
    <div className="entrance-speech-anchor"><CharacterSpeechBubble placement="entrance" className="entrance-greeting" state={{ text: greeting.text, fullText: greeting.text, phase: 'hold' }} /></div>
  </div>
}
