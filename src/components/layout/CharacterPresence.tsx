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
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now()
        if (document.title !== 'i noticed you left.') routeTitle.current = document.title
        document.title = 'i noticed you left.'
        window.dispatchEvent(new Event('portfolio:avatar-sleep'))
        return
      }
      if (document.title === 'i noticed you left.') document.title = routeTitle.current
      const awayFor = Date.now() - hiddenAt
      if (hiddenAt) window.dispatchEvent(new CustomEvent('portfolio:avatar-wake', { detail: { message: "you're back. i didn't go anywhere.", awayFor } }))
      hiddenAt = 0
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])
  return null
}
