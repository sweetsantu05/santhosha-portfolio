import faceOverlay from './face-overlay.svg?raw'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, motionAllowed } from '../../animations/gsap'
import { useSound } from '../audio/SoundProvider'
import './ProfileAvatar.css'

type Expression = 'neutral' | 'happy' | 'curious' | 'surprised' | 'sleepy'

export default function ProfileAvatar({ variant = 'home' }: { variant?: 'home' | 'editorial' }) {
  const rootRef = useRef<HTMLButtonElement>(null)
  const artRef = useRef<HTMLDivElement>(null)
  const expressionRef = useRef<Expression>('neutral')
  const lastClickRef = useRef(0)
  const pokeCountRef = useRef(0)
  const speechRef = useRef('')
  const speechTimerRef = useRef<gsap.core.Tween | null>(null)
  const [speech, setSpeech] = useState('')
  const sound = useSound()

  const speak = useCallback((message: string | null) => {
    speechTimerRef.current?.kill()
    speechTimerRef.current = null
    speechRef.current = message ?? ''
    setSpeech(speechRef.current)
    if (message) {
      speechTimerRef.current = gsap.delayedCall(2.2, () => {
        if (speechRef.current === message) {
          speechRef.current = ''
          setSpeech('')
        }
      })
    }
  }, [])

  const transition = useCallback((next: Expression, message?: string | null) => {
    const root = rootRef.current
    const art = artRef.current
    if (!root || !art) return
    const changed = expressionRef.current !== next
    expressionRef.current = next
    root.dataset.expression = next
    if (message !== undefined) speak(message)
    if (!changed || !motionAllowed()) return

    const brows = root.querySelectorAll('.avatar-brow')
    gsap.to(brows, { y: next === 'surprised' ? -1.3 : next === 'sleepy' ? 1.2 : next === 'curious' ? -.6 : 0, duration: .24, ease: 'power2.out', overwrite: true })
    const pupils = root.querySelectorAll('.me-pupil')
    gsap.to(pupils, { scaleY: next === 'sleepy' ? .67 : 1, transformOrigin: '50% 50%', duration: .26, overwrite: true })
    const lids = root.querySelectorAll('.me-eyelid')
    gsap.to(lids, { opacity: next === 'sleepy' ? 1 : 0, duration: .18, overwrite: true })
  }, [speak])

  useEffect(() => {
    const onAvatarSpeech = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: string; expression?: Expression }>).detail
      transition(detail.expression ?? 'happy', detail.message ?? null)
    }
    window.addEventListener('portfolio:avatar-speech', onAvatarSpeech)
    const onSleep = () => transition('sleepy')
    const onWake = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: string }>).detail
      const root = rootRef.current
      const pupils = root?.querySelectorAll('.me-pupil')
      const lids = root?.querySelectorAll('.me-eyelid')
      if (pupils?.length && lids?.length) {
        gsap.set(lids, { opacity: 1 }); gsap.set(pupils, { scaleY: .02 })
        gsap.timeline({ onComplete: () => transition('curious', detail?.message ?? "you're back. i didn't go anywhere.") })
          .to({}, { duration: .24 }).to(lids, { opacity: 0, duration: .16 }).to(pupils, { scaleY: 1, duration: .22 }, '<')
      } else transition('curious', detail?.message ?? "you're back. i didn't go anywhere.")
    }
    window.addEventListener('portfolio:avatar-sleep', onSleep)
    window.addEventListener('portfolio:avatar-wake', onWake)
    return () => { window.removeEventListener('portfolio:avatar-speech', onAvatarSpeech); window.removeEventListener('portfolio:avatar-sleep', onSleep); window.removeEventListener('portfolio:avatar-wake', onWake) }
  }, [transition])

  useEffect(() => {
    const onThemeChange = (event: Event) => {
      if (expressionRef.current === 'sleepy') return
      const next = (event as CustomEvent<{ to?: 'light' | 'dark' }>).detail?.to
      transition(next === 'dark' ? 'surprised' : 'curious', next === 'dark' ? 'who turned off the lights?' : 'oh, that is better.')
    }
    window.addEventListener('portfolio:theme-change', onThemeChange)
    return () => window.removeEventListener('portfolio:theme-change', onThemeChange)
  }, [transition])

  useGSAP(() => {
    const root = rootRef.current
    const art = artRef.current
    const pupils = root?.querySelectorAll<SVGGraphicsElement>('.me-pupil')
    if (!root || !art || !pupils?.length || !motionAllowed()) return

    const pupilX = [...pupils].map(pupil => gsap.quickTo(pupil, 'x', { duration: .2, ease: 'power3.out' }))
    const pupilY = [...pupils].map(pupil => gsap.quickTo(pupil, 'y', { duration: .2, ease: 'power3.out' }))
    const blink = gsap.timeline({ repeat: -1, repeatDelay: 5.5 + Math.random() * 2.5, onRepeat: () => { root.dataset.blinking = 'true'; gsap.delayedCall(.18, () => { delete root.dataset.blinking }) } })
      .to(pupils, { scaleY: .08, duration: .075, onStart: () => { root.dataset.blinking = 'true' } })
      .to(pupils, { scaleY: 1, duration: .09, onComplete: () => { delete root.dataset.blinking } })
    const idle = gsap.delayedCall(20, () => {
      if (expressionRef.current !== 'sleepy') transition('sleepy', 'sorry, long day.')
    }).pause()
    let inView = false
    let pointerAttached = false

    const pointAtCursor = (event: globalThis.PointerEvent) => {
      if (!inView || document.visibilityState === 'hidden') return
      const rect = root.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = event.clientX - cx
      const dy = event.clientY - cy
      const distance = Math.hypot(dx, dy) || 1
      const ux = dx / distance
      const uy = dy / distance
      pupilX.forEach(move => move(ux * 1.05))
      pupilY.forEach(move => move(uy * .72))
      if (idle.isActive()) idle.restart(true)

      const close = distance < Math.max(rect.width, rect.height) * 1.2
      if (expressionRef.current === 'sleepy') return
      else if (close && expressionRef.current !== 'curious') transition('curious', 'curious?')
      else if (!close && expressionRef.current === 'curious') transition('neutral', null)
    }

    const attachPointer = () => {
      if (pointerAttached) return
      pointerAttached = true
      document.addEventListener('pointermove', pointAtCursor, { passive: true })
    }
    const detachPointer = () => {
      if (!pointerAttached) return
      pointerAttached = false
      document.removeEventListener('pointermove', pointAtCursor)
      pupilX.forEach(move => move(0)); pupilY.forEach(move => move(0))
    }
    const suspend = () => {
      detachPointer()
      blink.pause()
      idle.pause()
      delete root.dataset.blinking
    }
    const resume = () => {
      if (!inView || document.visibilityState === 'hidden') return
      attachPointer()
      blink.restart()
      idle.restart(true)
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (inView) resume()
      else suspend()
    }, { threshold: .15 })
    const onVisibility = () => document.visibilityState === 'hidden' ? suspend() : resume()
    observer.observe(root)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      detachPointer()
      blink.kill()
      idle.kill()
      speechTimerRef.current?.kill()
      gsap.killTweensOf([root, art, ...pupils].filter(Boolean))
    }
  }, { scope: rootRef, dependencies: [transition] })

  const onClick = useCallback(() => {
    const now = performance.now()
    const rapid = now - lastClickRef.current < 700
    lastClickRef.current = now
    const count = ++pokeCountRef.current
    sound.playAvatarCue()
    if (count % 8 === 0) { transition('happy', `you've poked me ${count} times. we're friends now.`); return }
    if (expressionRef.current === 'sleepy') { transition('curious', "i wasn't sleeping. i was thinking."); return }
    if (rapid) transition('surprised', 'oh, hi.')
    else {
      const responses = ['hi :)', "i'm right here.", "that’s enough.", 'seriously?', 'stop it.', "you can’t see me", '...', '...']
      transition(count > 8 ? 'curious' : count > 4 ? 'sleepy' : 'happy', responses[(count - 1) % responses.length])
    }
  }, [sound, transition])

  return <>
    <button ref={rootRef} type="button" className={`profile-avatar profile-avatar-${variant}`} data-profile-avatar data-expression="neutral" data-reveal aria-label="Illustrated profile character. Move the pointer to look around; click to say hello." onClick={onClick} onPointerEnter={() => transition('curious', expressionRef.current === 'sleepy' ? "hey, i can't see." : 'curious?')} onFocus={event => { if (event.nativeEvent.isTrusted) transition('curious', 'yes?') }} onBlur={() => transition('neutral', null)}>
      <div className="avatar-art" ref={artRef} aria-hidden="true">
        <img className="avatar-base avatar-light-layer" src="/avatar/me.webp" alt="" draggable={false} />
        <img className="avatar-base avatar-dark-layer" src="/avatar/me-dark.svg" alt="" draggable={false} />
        <img className="avatar-brow avatar-brow-left avatar-light-layer" src="/avatar/brow-l.webp" alt="" draggable={false} />
        <img className="avatar-brow avatar-brow-left avatar-dark-layer" src="/avatar/brow-l-dark.svg" alt="" draggable={false} />
        <img className="avatar-brow avatar-brow-right avatar-light-layer" src="/avatar/brow-r.webp" alt="" draggable={false} />
        <img className="avatar-brow avatar-brow-right avatar-dark-layer" src="/avatar/brow-r-dark.svg" alt="" draggable={false} />
        <div className="avatar-face-overlay" dangerouslySetInnerHTML={{ __html: faceOverlay }} />
      </div>
      <span className="avatar-sleep-z" aria-hidden="true">z<span>z</span></span>
    </button>
    {speech && <span className="avatar-speech" role="status" aria-live="polite">{speech}</span>}
  </>
}
