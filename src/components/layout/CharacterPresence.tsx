import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/** A single page-level listener keeps tab return behavior scoped across route changes. */
export default function CharacterPresence() {
  const routeTitle = useRef(document.title)
  const { pathname } = useLocation()

  useEffect(() => {
    const capture = window.setTimeout(() => { if (document.title !== 'i noticed you left.') routeTitle.current = document.title }, 0)
    return () => window.clearTimeout(capture)
  }, [pathname])

  useEffect(() => {
    let hiddenAt = 0
    let waitingForInteraction = false
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now()
        if (document.title !== 'i noticed you left.') routeTitle.current = document.title
        document.title = 'i noticed you left.'
        document.documentElement.dataset.avatarSleep = 'true'
        waitingForInteraction = true
        window.dispatchEvent(new Event('portfolio:avatar-sleep'))
        return
      }
      if (document.title === 'i noticed you left.') document.title = routeTitle.current
    }
    const onInteraction = (event: Event) => {
      if (!waitingForInteraction || !event.isTrusted) return
      // Browsers may report zero movement for the first trusted pointer event after a tab switch;
      // a stationary pointer emits no pointermove at all, so trust the event rather than its delta.
      if (event.type === 'keydown' && !['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', 'Enter', ' '].includes((event as KeyboardEvent).key)) return
      waitingForInteraction = false
      delete document.documentElement.dataset.avatarSleep
      const awayFor = hiddenAt ? Date.now() - hiddenAt : 0
      const message = event.type === 'click' || event.type === 'pointerdown' || event.type === 'keydown'
        ? "i wasn't sleeping. i was thinking."
        : "you're back. i didn't go anywhere."
      window.dispatchEvent(new CustomEvent('portfolio:avatar-wake', { detail: { message, awayFor, source: event.type, target: 'visible' } }))
      hiddenAt = 0
    }
    document.addEventListener('visibilitychange', onVisibility)
    const options = { capture: true, passive: true } as const
    for (const type of ['pointermove', 'pointerdown', 'click', 'touchstart', 'wheel', 'keydown']) window.addEventListener(type, onInteraction, options)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      for (const type of ['pointermove', 'pointerdown', 'click', 'touchstart', 'wheel', 'keydown']) window.removeEventListener(type, onInteraction, options)
    }
  }, [])
  return null
}
