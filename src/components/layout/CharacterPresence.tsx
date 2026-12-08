import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

type Expression = 'neutral' | 'happy' | 'curious' | 'surprised' | 'sleepy'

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
    let titleTimer = 0
    let sleepTimer = 0
    const react = (expression: Expression, message?: string) => window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { expression, message: message ?? null, priority: expression === 'sleepy' ? 1 : 3 } }))
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now()
        if (document.title !== 'i noticed you left.') routeTitle.current = document.title
        titleTimer = window.setTimeout(() => { if (document.visibilityState === 'hidden') document.title = 'i noticed you left.' }, 1400)
        sleepTimer = window.setTimeout(() => { if (document.visibilityState === 'hidden') react('sleepy') }, 2400)
        return
      }
      window.clearTimeout(titleTimer); window.clearTimeout(sleepTimer)
      if (document.title === 'i noticed you left.') document.title = routeTitle.current
      const awayFor = Date.now() - hiddenAt
      if (hiddenAt && awayFor > 900) react('curious', "you're back. i didn't go anywhere.")
      hiddenAt = 0
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => { document.removeEventListener('visibilitychange', onVisibility); window.clearTimeout(titleTimer); window.clearTimeout(sleepTimer) }
  }, [])
  return null
}
