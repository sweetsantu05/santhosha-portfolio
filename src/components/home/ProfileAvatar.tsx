import { useCallback, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, motionAllowed } from '../../animations/gsap'
import { useSound } from '../audio/SoundProvider'
import './ProfileAvatar.css'

type Expression = 'neutral' | 'happy' | 'curious' | 'surprised' | 'sleepy' | 'blinking'

let entrancePlayed = false

export default function ProfileAvatar() {
  const rootRef = useRef<HTMLButtonElement>(null)
  const headRef = useRef<SVGGElement>(null)
  const hairRef = useRef<SVGGElement>(null)
  const eyesRef = useRef<SVGGElement>(null)
  const leftEyeRef = useRef<SVGGElement>(null)
  const rightEyeRef = useRef<SVGGElement>(null)
  const leftPupilRef = useRef<SVGGElement>(null)
  const rightPupilRef = useRef<SVGGElement>(null)
  const browsRef = useRef<SVGGElement>(null)
  const lidsRef = useRef<SVGGElement>(null)
  const expressionRef = useRef<Expression>('neutral')
  const lastClickRef = useRef(0)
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
    if (!root) return
    const changed = expressionRef.current !== next
    expressionRef.current = next
    root.dataset.expression = next
    if (message !== undefined) speak(message)
    if (!changed || !motionAllowed()) return

    const headPose: Record<Expression, { rotation: number; x: number; y: number }> = {
      neutral: { rotation: 0, x: 0, y: 0 },
      happy: { rotation: 0, x: 0, y: 0 },
      curious: { rotation: -1.6, x: 0, y: -1 },
      surprised: { rotation: 1.2, x: 0, y: -1 },
      sleepy: { rotation: 2, x: 0, y: 2 },
      blinking: { rotation: 0, x: 0, y: 0 },
    }
    const pose = headPose[next]
    if (headRef.current) gsap.to(headRef.current, { ...pose, transformOrigin: '50% 72%', duration: .38, ease: 'power2.out', overwrite: true })
    if (browsRef.current) gsap.to(browsRef.current, { y: next === 'surprised' ? -1.3 : next === 'sleepy' ? 1.2 : next === 'curious' ? -.6 : 0, duration: .24, ease: 'power2.out', overwrite: true })
    if (eyesRef.current) gsap.to(eyesRef.current, { scaleY: next === 'sleepy' ? .67 : 1, transformOrigin: '50% 50%', duration: .26, ease: 'power2.out', overwrite: true })
    if (lidsRef.current) gsap.to(lidsRef.current, { opacity: next === 'sleepy' ? .58 : 0, duration: .2, overwrite: true })
  }, [speak])

  useGSAP(() => {
    const root = rootRef.current
    const leftPupil = leftPupilRef.current
    const rightPupil = rightPupilRef.current
    const lids = lidsRef.current
    if (!root || !leftPupil || !rightPupil || !lids || !motionAllowed()) return

    if (!entrancePlayed) {
      gsap.fromTo(root, { opacity: .35, scale: .96, y: 5 }, { opacity: 1, scale: 1, y: 0, duration: .48, ease: 'power2.out', onComplete: () => { entrancePlayed = true } })
    }

    const pupilLX = gsap.quickTo(leftPupil, 'x', { duration: .2, ease: 'power3.out' })
    const pupilLY = gsap.quickTo(leftPupil, 'y', { duration: .2, ease: 'power3.out' })
    const pupilRX = gsap.quickTo(rightPupil, 'x', { duration: .2, ease: 'power3.out' })
    const pupilRY = gsap.quickTo(rightPupil, 'y', { duration: .2, ease: 'power3.out' })
    const headTurn = headRef.current ? gsap.quickTo(headRef.current, 'rotation', { duration: .38, ease: 'power2.out' }) : null
    const headLift = headRef.current ? gsap.quickTo(headRef.current, 'y', { duration: .38, ease: 'power2.out' }) : null
    const blink = gsap.to(lids, {
      opacity: 1, duration: .075, yoyo: true, repeat: -1, repeatDelay: 4.5 + Math.random() * 2.8,
      delay: 1.6, paused: true,
      onUpdate: () => {
        if (Number(gsap.getProperty(lids, 'opacity')) > .5) root.dataset.blinking = 'true'
        else delete root.dataset.blinking
      },
      onRepeat: () => { blink.repeatDelay(4.5 + Math.random() * 2.8) },
    })
    const idle = gsap.delayedCall(16, () => {
      if (expressionRef.current !== 'sleepy') transition('sleepy', 'still here?')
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
      pupilLX(ux * 1.05); pupilRX(ux * 1.05)
      pupilLY(uy * .72); pupilRY(uy * .72)
      headTurn?.(horizontal * 1.65)
      headLift?.(vertical * .7)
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
      pupilLX(0); pupilLY(0); pupilRX(0); pupilRY(0); headTurn?.(0); headLift?.(0)
    }
    const suspend = () => {
      detachPointer()
      blink.pause(0)
      idle.pause()
      gsap.set(lids, { opacity: 0 })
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
      gsap.killTweensOf([root, headRef.current, hairRef.current, eyesRef.current, leftEyeRef.current, rightEyeRef.current, browsRef.current, lidsRef.current, leftPupilRef.current, rightPupilRef.current].filter(Boolean))
    }
  }, { scope: rootRef, dependencies: [transition] })

  const onClick = useCallback(() => {
    const now = performance.now()
    const rapid = now - lastClickRef.current < 700
    lastClickRef.current = now
    sound.playAvatarCue()
    transition(rapid ? 'surprised' : 'happy', rapid ? 'oh, hi.' : 'hey!')
  }, [sound, transition])

  return <>
    <button ref={rootRef} type="button" className="profile-avatar" data-expression="neutral" aria-label="Illustrated profile character. Move the pointer to look around; click to say hello." onClick={onClick} onPointerEnter={() => transition('curious', 'curious?')} onFocus={() => transition('curious', 'yes?')} onBlur={() => transition('neutral', null)}>
      <svg viewBox="0 0 140 140" role="img" aria-labelledby="avatar-title avatar-description">
        <title id="avatar-title">Original black-and-white illustrated profile character</title>
        <desc id="avatar-description">A friendly young man with short swept-up dark hair, eyebrows, a moustache, and a light chin beard. His eyes follow the pointer.</desc>
        <rect className="avatar-paper" x=".5" y=".5" width="139" height="139" />
        <circle className="avatar-halo" cx="70" cy="68" r="53" />
        <g className="avatar-shoulders" stroke="#171717" strokeLinecap="round" strokeLinejoin="round">
          <path d="M28 139c2-19 9-29 24-35l11-4h15l12 4c15 6 21 17 23 35Z" fill="#fff" strokeWidth="1.6" />
          <path d="m58 99 12 14 12-14m-21 1-3 39m24-39 4 39" fill="none" strokeWidth="1.2" />
          <path d="M63 91v13l7 9 7-9V89" fill="#fff" strokeWidth="1.5" />
        </g>
        <g ref={headRef} className="avatar-head" stroke="#171717" strokeLinecap="round" strokeLinejoin="round">
          <path className="avatar-ear" d="M41 57c-9-5-13 1-10 12 2 7 6 10 12 9m55-21c9-5 13 1 10 12-2 7-6 10-12 9" fill="#fff" strokeWidth="1.5" />
          <path className="avatar-face" d="M40 47c2-18 14-29 30-29 19 0 31 13 31 33v17c0 21-13 36-31 36S39 89 39 68Z" fill="#fff" strokeWidth="1.8" />
          <g ref={eyesRef} className="avatar-eyes">
            <g ref={leftEyeRef} className="avatar-eye avatar-eye-left">
              <ellipse cx="55" cy="62" rx="8" ry="5" fill="#fff" strokeWidth="1.35" />
              <g ref={leftPupilRef} className="avatar-pupil"><ellipse cx="56" cy="62" rx="2.15" ry="3.1" fill="#171717" stroke="none" /><circle cx="56.7" cy="60.9" r=".65" fill="#fff" stroke="none" /></g>
            </g>
            <g ref={rightEyeRef} className="avatar-eye avatar-eye-right">
              <ellipse cx="85" cy="62" rx="8" ry="5" fill="#fff" strokeWidth="1.35" />
              <g ref={rightPupilRef} className="avatar-pupil"><ellipse cx="84" cy="62" rx="2.15" ry="3.1" fill="#171717" stroke="none" /><circle cx="84.7" cy="60.9" r=".65" fill="#fff" stroke="none" /></g>
            </g>
          </g>          <g ref={lidsRef} className="avatar-lids" fill="none" stroke="#171717" strokeWidth="2.5" strokeLinecap="round">
            <path d="M47 63c4-5 12-6 16-1m14 1c4-5 12-6 16-1" />
          </g>
          <g ref={browsRef} className="avatar-brows" fill="none" stroke="#171717" strokeWidth="2.8" strokeLinecap="round">
            <path className="brow-left" d="M47 52c5-4 11-4 16-1" />
            <path className="brow-right" d="M78 51c5-3 11-3 16 1" />
          </g>
          <path className="avatar-nose" d="M70 63c-.5 6-2.5 12-3 15 2 1 4 1.5 6 0" fill="none" strokeWidth="1.35" />
          <path className="avatar-moustache" d="M69 83c-4-4-8-4-12-2-4 2-6 5-11 5 2 6 7 9 13 7 4-1 7-4 10-7 3 3 6 6 10 7 6 2 11-1 13-7-5 0-7-3-11-5-4-2-8-2-12 2Z" fill="#171717" strokeWidth="1.1" />
          <path className="avatar-beard" d="M53 94c5 3 10 4 17 4s12-1 17-4c-2 8-8 14-17 15-9-1-15-7-17-15Z" fill="#171717" strokeWidth=".8" />
          <path className="mouth-neutral" d="M64 91c4 1 8 1 12 0" fill="none" strokeWidth="1.5" />
          <path className="mouth-happy" d="M63 90c4 5 10 6 15 0" fill="none" strokeWidth="1.8" />
          <ellipse className="mouth-surprised" cx="70" cy="91" rx="3.5" ry="5" fill="#171717" strokeWidth="1" />
          <g ref={hairRef} className="avatar-hair" aria-hidden="true">
          <path className="avatar-hair-shape" d="M39 55c-4-8-5-18-1-27 2-5 6-9 12-10-1-8 5-14 12-15 7-6 18-3 22 2 8-2 16 4 17 12 9 4 12 14 8 24l-4 16-4-3-2-18c-11 2-20-1-27-8-6 8-15 12-29 12l-1 17-4 1Z" fill="#111" strokeWidth="1.8" />
          <g className="avatar-hair-lines" fill="none" stroke="#fff" strokeWidth="1.1" opacity=".82">
            <path d="M48 24c2-7 7-11 14-13m1 3c-1 5-4 9-8 12m13-14c5 2 8 5 10 9m4-7c5 2 8 6 9 11" />
          </g>
          <path className="avatar-sideburn" d="M40 43v23m59-22v21" fill="none" stroke="#111" strokeWidth="4" />
          </g>
        </g>
      </svg>
    </button>
    {speech && <span className="avatar-speech" role="status" aria-live="polite">{speech}</span>}
  </>
}



