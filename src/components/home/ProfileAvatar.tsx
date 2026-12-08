import faceOverlay from './face-overlay.svg?raw'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, motionAllowed } from '../../animations/gsap'
import { useSound } from '../audio/SoundProvider'
import './ProfileAvatar.css'

type Expression = 'neutral' | 'happy' | 'curious' | 'surprised' | 'sleepy'
let entrancePlayed = false

export default function ProfileAvatar() {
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

    const poses: Record<Expression, { rotation: number; y: number }> = {
      neutral: { rotation: 0, y: 0 },
      happy: { rotation: 0, y: 0 },
      curious: { rotation: -1.6, y: -1 },
      surprised: { rotation: 1.2, y: -1 },
      sleepy: { rotation: 2, y: 2 },
    }
    gsap.to(art, { ...poses[next], transformOrigin: '50% 72%', duration: .38, ease: 'power2.out', overwrite: true })
    const brows = root.querySelectorAll('.avatar-brow')
    gsap.to(brows, { y: next === 'surprised' ? -1.3 : next === 'sleepy' ? 1.2 : next === 'curious' ? -.6 : 0, duration: .24, ease: 'power2.out', overwrite: true })
    const pupils = root.querySelectorAll('.me-pupil')
    gsap.to(pupils, { scaleY: next === 'sleepy' ? .67 : 1, transformOrigin: '50% 50%', duration: .26, overwrite: true })
  }, [speak])

  useEffect(() => {
    const onAvatarSpeech = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: string; expression?: Expression }>).detail
      transition(detail.expression ?? 'happy', detail.message ?? null)
    }
    window.addEventListener('portfolio:avatar-speech', onAvatarSpeech)
    return () => window.removeEventListener('portfolio:avatar-speech', onAvatarSpeech)
  }, [transition])

  useGSAP(() => {
    const root = rootRef.current
    const art = artRef.current
    const pupils = root?.querySelectorAll<SVGGraphicsElement>('.me-pupil')
    if (!root || !art || !pupils?.length || !motionAllowed()) return

    if (!entrancePlayed) {
      gsap.fromTo(root, { opacity: .35, scale: .96, y: 5 }, { opacity: 1, scale: 1, y: 0, duration: .48, ease: 'power2.out', onComplete: () => { entrancePlayed = true } })
    }

    const pupilX = [...pupils].map(pupil => gsap.quickTo(pupil, 'x', { duration: .2, ease: 'power3.out' }))
    const pupilY = [...pupils].map(pupil => gsap.quickTo(pupil, 'y', { duration: .2, ease: 'power3.out' }))
    const headTurn = gsap.quickTo(art, 'rotation', { duration: .38, ease: 'power2.out' })
    const headLift = gsap.quickTo(art, 'y', { duration: .38, ease: 'power2.out' })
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
      const horizontal = gsap.utils.clamp(-1, 1, dx / (rect.width * 1.35))
      const vertical = gsap.utils.clamp(-1, 1, dy / (rect.height * 1.35))
      pupilX.forEach(move => move(ux * 1.05))
      pupilY.forEach(move => move(uy * .72))
      headTurn(horizontal * 1.65)
      headLift(vertical * .7)
      if (idle.isActive()) idle.restart(true)

      const close = distance < Math.max(rect.width, rect.height) * 1.2
      if (expressionRef.current === 'sleepy') transition(close ? 'curious' : 'neutral', close ? 'curious?' : null)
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
      pupilX.forEach(move => move(0)); pupilY.forEach(move => move(0)); headTurn(0); headLift(0)
    }
    const suspend = () => {
      detachPointer()
      blink.pause(0)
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
    if (count % 8 === 0) transition('happy', `you've poked me ${count} times. we're friends now.`)
    else if (rapid) transition('surprised', 'oh, hi.')
    else {
      const responses = ['hi :)', "i'm right here.", "that’s enough.", 'seriously?', 'stop it.', "you can’t see me", '...', '...']
      transition(count > 8 ? 'curious' : count > 4 ? 'sleepy' : 'happy', responses[(count - 1) % responses.length])
    }
  }, [sound, transition])

  return <>
    <button ref={rootRef} type="button" className="profile-avatar" data-profile-avatar data-expression="neutral" data-reveal aria-label="Illustrated profile character. Move the pointer to look around; click to say hello." onClick={onClick} onPointerEnter={() => transition('curious', 'curious?')} onFocus={() => transition('curious', 'yes?')} onBlur={() => transition('neutral', null)}>
      <div className="avatar-art" ref={artRef} aria-hidden="true">
        <img className="avatar-base avatar-light-layer" src="/avatar/me.webp" alt="" draggable={false} />
        <img className="avatar-base avatar-dark-layer" src="/avatar/me-dark.svg" alt="" draggable={false} />
        <img className="avatar-brow avatar-brow-left avatar-light-layer" src="/avatar/brow-l.webp" alt="" draggable={false} />
        <img className="avatar-brow avatar-brow-left avatar-dark-layer" src="/avatar/brow-l-dark.svg" alt="" draggable={false} />
        <img className="avatar-brow avatar-brow-right avatar-light-layer" src="/avatar/brow-r.webp" alt="" draggable={false} />
        <img className="avatar-brow avatar-brow-right avatar-dark-layer" src="/avatar/brow-r-dark.svg" alt="" draggable={false} />
        <div className="avatar-face-overlay" dangerouslySetInnerHTML={{ __html: faceOverlay }} />
      </div>
    </button>
    {speech && <span className="avatar-speech" role="status" aria-live="polite">{speech}</span>}
  </>
}
