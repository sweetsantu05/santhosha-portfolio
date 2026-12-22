import faceOverlay from './face-overlay.svg?raw'
import { useCallback, useEffect, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, motionAllowed } from '../../animations/gsap'
import { characterReactionRegistry, reactionsFor, selectReaction, isPrimaryVisibleCharacter, type CharacterReaction, type CharacterExpression } from '../../data/characterReactions'
import { useSoundActions } from '../audio/SoundProvider'
import { useCharacterSpeech, CharacterSpeechBubble } from './useCharacterSpeech'
import './ProfileAvatar.css'

type Expression = CharacterExpression

export default function ProfileAvatar({ variant = 'home' }: { variant?: 'home' | 'editorial' }) {
  const rootRef = useRef<HTMLButtonElement>(null)
  const artRef = useRef<HTMLDivElement>(null)
  const expressionRef = useRef<Expression>('neutral')
  const lastClickRef = useRef(0)
  const wakeHandledRef = useRef(false)
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pokeCountRef = useRef(0)
  const recentReactionIdsRef = useRef<Partial<Record<CharacterReaction['trigger'], string[]>>>({})
  const reactionLockRef = useRef({ priority: 0, until: 0 })
  const speech = useCharacterSpeech(rootRef)
  const sound = useSoundActions()
  const soundRef = useRef(sound)
  soundRef.current = sound

  const speak = useCallback((message: string | null) => {
    if (message) speech.start({ text: message, onFinish: () => { if (rootRef.current) { rootRef.current.dataset.expression = 'neutral'; expressionRef.current = 'neutral' } } })
    else speech.cancel()
  }, [speech.start, speech.cancel])

  const transition = useCallback((next: Expression, message?: string | null) => {
    const root = rootRef.current
    const art = artRef.current
    if (!root || !art) return
    if (message !== undefined) speech.cancel()
    const changed = expressionRef.current !== next
    expressionRef.current = next
    root.dataset.expression = next
    if (message !== undefined) speak(message)
    if (!changed || !motionAllowed()) return

    const brows = root.querySelectorAll('.avatar-brow')
    const browY = next === 'surprised' ? -1.3 : next === 'sleepy' || next === 'annoyed' ? 1.2 : next === 'curious' || next === 'musical' ? -.6 : 0
    gsap.to(brows, { y: browY, duration: .24, ease: 'power2.out', overwrite: true })
    if (next === 'confused' || next === 'concerned') {
      gsap.to(root.querySelectorAll('.avatar-brow-left'), { y: -1.1, rotation: next === 'concerned' ? -3 : 0, duration: .24, ease: 'power2.out', overwrite: true })
      gsap.to(root.querySelectorAll('.avatar-brow-right'), { y: next === 'concerned' ? .35 : 1, rotation: 0, duration: .24, ease: 'power2.out', overwrite: true })
    }
    const pupils = root.querySelectorAll('.me-pupil')
    gsap.to(pupils, { scaleY: next === 'sleepy' ? .67 : 1, transformOrigin: '50% 50%', duration: .26, overwrite: true })
    const lids = root.querySelectorAll('.me-eyelid')
    gsap.to(lids, { opacity: next === 'sleepy' ? 1 : next === 'confused' ? .35 : 0, duration: .18, overwrite: true })
  }, [speak])

  const performReaction = useCallback((reaction: CharacterReaction, replacements?: Record<string, string>, preview = false) => {
    const passive = reaction.trigger === 'profile-hover' || reaction.trigger === 'profile-focus' || reaction.trigger === 'reference-hello'
    if (!preview && passive && (speech.active.current || (performance.now() < reactionLockRef.current.until && reaction.priority <= reactionLockRef.current.priority))) return
    if (rootRef.current) rootRef.current.dataset.reactionId = reaction.id
    const message = Object.entries(replacements ?? {}).reduce((text, [key, value]) => text.replaceAll(`{{${key}}}`, value), reaction.text)
    speech.cancel()
    transition(reaction.expression as Expression)
    if (rootRef.current) { rootRef.current.dataset.blush = String(reaction.blush); rootRef.current.dataset.mouth = reaction.mouthShape }
    speech.start({ text: message, id: reaction.id, holdMs: reaction.durationMs, silent: !reaction.speechSound,
      onFinish: () => { if (rootRef.current) { delete rootRef.current.dataset.blush; delete rootRef.current.dataset.mouth }; transition(document.documentElement.dataset.avatarSleep === 'true' ? 'sleepy' : 'neutral') },
    })

    if (reaction.expressionSound === 'happy' || reaction.expressionSound === 'surprised' || reaction.expressionSound === 'sleepy' || reaction.expressionSound === 'ticklish' || reaction.expressionSound === 'wake') soundRef.current.playExpressionCue(reaction.expressionSound)
    if (reaction.trigger === 'theme-dark' || reaction.trigger === 'theme-light') soundRef.current.playToyEffect('theme')
    const recent = recentReactionIdsRef.current[reaction.trigger] ?? []
    recentReactionIdsRef.current[reaction.trigger] = [...recent, reaction.id].slice(-8)
    if (!passive && reaction.priority >= 2) reactionLockRef.current = { priority: reaction.priority, until: performance.now() + message.length * 48 + reaction.durationMs }
  }, [transition, speech.start])

  useEffect(() => {
    const onAvatarSpeech = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: string; expression?: Expression; target?: string; reactionId?: string }>).detail
      if (detail.target === 'footer') return
      if (detail.target === 'visible' && !isPrimaryVisibleCharacter(rootRef.current)) return
      const reaction = detail.reactionId ? characterReactionRegistry.find(item => item.id === detail.reactionId) : null
      if (reaction) performReaction(reaction, { count: '8' }, event.type === 'portfolio:character-preview')
      else {
        transition(detail.expression ?? 'happy', detail.message ?? null)

      }
    }
    window.addEventListener('portfolio:avatar-speech', onAvatarSpeech)
    if (import.meta.env.DEV) window.addEventListener('portfolio:character-preview', onAvatarSpeech)
    const onSleep = () => { if (isPrimaryVisibleCharacter(rootRef.current)) { transition('sleepy', null); soundRef.current.playExpressionCue('sleepy') } }
    const onWake = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: string; target?: string; source?: string }>).detail
      if (detail?.target === 'footer' || (detail?.target === 'visible' && !isPrimaryVisibleCharacter(rootRef.current))) return
      const sameGestureClick = detail?.source === 'click' || detail?.source === 'pointerdown' || detail?.source === 'keydown'
      wakeHandledRef.current = sameGestureClick
      if (sameGestureClick) window.setTimeout(() => { wakeHandledRef.current = false }, detail?.source === 'click' ? 0 : 500)
      const root = rootRef.current
      const pupils = root?.querySelectorAll('.me-pupil')
      const lids = root?.querySelectorAll('.me-eyelid')
      if (pupils?.length && lids?.length) {
        gsap.set(lids, { opacity: 1 }); gsap.set(pupils, { scaleY: .02 })
        gsap.timeline({ onComplete: () => {
          const wake = detail?.source === 'click' || detail?.source === 'pointerdown' || detail?.source === 'keydown'
            ? reactionsFor('profile-wake-interaction', 'profile')[0]
            : selectReaction('reference-awake', 'profile', recentReactionIdsRef.current['reference-awake'] ?? [])
          if (wake) performReaction(wake)
          else transition('curious', detail?.message ?? "you're back. i didn't go anywhere.")
        } })
          .to({}, { duration: .24 }).to(lids, { opacity: 0, duration: .16 }).to(pupils, { scaleY: 1, duration: .22 }, '<')
      } else {
        const wake = detail?.source === 'click' || detail?.source === 'pointerdown' || detail?.source === 'keydown'
          ? reactionsFor('profile-wake-interaction', 'profile')[0]
          : selectReaction('reference-awake', 'profile', recentReactionIdsRef.current['reference-awake'] ?? [])
        if (wake) performReaction(wake)
        else transition('curious', detail?.message ?? "you're back. i didn't go anywhere.")
      }
    }
    window.addEventListener('portfolio:avatar-sleep', onSleep)
    window.addEventListener('portfolio:avatar-wake', onWake)
    if (document.documentElement.dataset.avatarSleep === 'true') onSleep()
    return () => { window.removeEventListener('portfolio:avatar-speech', onAvatarSpeech); window.removeEventListener('portfolio:character-preview', onAvatarSpeech); window.removeEventListener('portfolio:avatar-sleep', onSleep); window.removeEventListener('portfolio:avatar-wake', onWake) }
  }, [performReaction, transition])

  useEffect(() => {
    const onThemeChange = (event: Event) => {
      if (expressionRef.current === 'sleepy' || !isPrimaryVisibleCharacter(rootRef.current)) return
      const next = (event as CustomEvent<{ to?: 'light' | 'dark' }>).detail?.to
      const trigger = next === 'dark' ? 'reference-dark' : 'reference-light'
      const reaction = selectReaction(trigger, 'profile', recentReactionIdsRef.current[trigger] ?? [])
      if (reaction) performReaction(reaction)
    }
    window.addEventListener('portfolio:theme-change', onThemeChange)
    return () => window.removeEventListener('portfolio:theme-change', onThemeChange)
  }, [performReaction, transition])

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
      if (expressionRef.current !== 'sleepy') {
        const reaction = reactionsFor('profile-idle', 'profile')[0]
        if (reaction) performReaction(reaction)
      }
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
      else if (close && !speech.active.current && expressionRef.current !== 'curious') {
        const reaction = selectReaction('profile-hover', 'profile', recentReactionIdsRef.current['profile-hover'] ?? [])
        if (reaction) performReaction(reaction)
      }
      else if (!close && !speech.active.current && expressionRef.current === 'curious') transition('neutral', null)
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
      clearTimeout(hoverTimerRef.current)

      // The page owns the portrait's reveal/entrance tween. Killing it here can
      // strand its opacity and blur during a StrictMode remount or route return.
      gsap.killTweensOf([art, ...root.querySelectorAll('.avatar-brow,.me-pupil,.me-eyelid')])
    }
  }, { scope: rootRef, dependencies: [performReaction, transition] })

  const onClick = useCallback(() => {
    if (wakeHandledRef.current) { wakeHandledRef.current = false; return }
    const now = performance.now()
    const rapid = now - lastClickRef.current < 700
    lastClickRef.current = now
    const count = ++pokeCountRef.current
    if (rootRef.current) rootRef.current.dataset.pokeCount = String(count)
    sound.playAvatarCue()
    if (count % 8 === 0) {
      const milestone = reactionsFor('profile-poke-milestone', 'profile')[0]
      if (milestone) performReaction(milestone, { count: String(count) })
      return
    }
    if (expressionRef.current === 'sleepy') {
      const wake = reactionsFor('profile-wake-interaction', 'profile')[0]
      if (wake) performReaction(wake)
      return
    }
    if (count === 1) {
      const greeting = reactionsFor('profile-poke', 'profile').find(reaction => reaction.id === 'profile.poke.hi')
      if (greeting) performReaction(greeting)
      return
    }
    const trigger = rapid && count >= 6 ? 'reference-ignoring' : rapid ? 'reference-annoyed' : count >= 10 && count % 4 === 2 ? 'reference-flirt' : 'reference-poke'
    const reaction = selectReaction(trigger, 'profile', recentReactionIdsRef.current[trigger] ?? [])
    if (reaction) performReaction(reaction)
  }, [performReaction, sound])

  return <div className={`profile-character profile-character-${variant}`}>
    <button ref={rootRef} type="button" className={`profile-avatar profile-avatar-${variant}`} data-profile-avatar data-character-instance="profile" data-expression="neutral" data-reveal aria-label="Illustrated profile character. Move the pointer to look around; click to say hello." onClick={onClick} onPointerEnter={() => {
      hoverTimerRef.current = setTimeout(() => {
        const reaction = expressionRef.current === 'sleepy' ? reactionsFor('profile-sleep-hover', 'profile')[0] : selectReaction('reference-hello', 'profile', recentReactionIdsRef.current['reference-hello'] ?? [])
        if (reaction) performReaction(reaction)
      }, 450)
    }} onPointerLeave={() => clearTimeout(hoverTimerRef.current)} onFocus={event => {
      if (!event.nativeEvent.isTrusted) return
      const reaction = reactionsFor('profile-focus', 'profile')[0]
      if (reaction) performReaction(reaction)
    }} onBlur={() => { if (!speech.active.current) transition('neutral', null) }}>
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
    <CharacterSpeechBubble state={speech.state} className="avatar-speech" placement={variant === 'editorial' ? 'about' : 'home'} />
  </div>
}
