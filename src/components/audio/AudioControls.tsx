import { useRef, useState } from 'react'
import { useSoundActions, useSoundState } from './SoundProvider'

export function ThemeControl() {
  const sound = useSoundActions()
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  const themeRef = useRef(theme)
  function toggleTheme() {
    sound.playInteraction('toggle')
    const previous = themeRef.current
    const next = previous === 'dark' ? 'light' : 'dark'
    themeRef.current = next
    const root = document.documentElement
    const commit = () => { root.dataset.theme = next; root.style.colorScheme = next }
    const rect = document.querySelector('.theme-control')?.getBoundingClientRect()
    if (rect) { root.style.setProperty('--theme-x', `${rect.left + rect.width / 2}px`); root.style.setProperty('--theme-y', `${rect.top + rect.height / 2}px`) }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduced && 'startViewTransition' in document) {
      try { (document as Document & { startViewTransition: (callback: () => void) => { finished: Promise<void> } }).startViewTransition(commit) }
      catch { commit() }
    } else commit()
    try { localStorage.setItem('santhosha-theme', next) } catch { /* Theme still works for this visit. */ }
    setTheme(next)
    window.dispatchEvent(new CustomEvent('portfolio:theme-change', { detail: { from: previous, to: next } }))
  }
  return <button className="site-control theme-control" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} appearance`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} appearance`}>
    <svg viewBox="0 0 20 20" aria-hidden="true">{theme === 'dark' ? <><circle cx="10" cy="10" r="3.3"/><path d="M10 1.5v2m0 13v2m8.5-8.5h-2m-13 0h-2m14.5-6-1.4 1.4m-9.2 9.2L4 16m12 0-1.4-1.4M4 4l1.4 1.4"/></> : <><path d="M16.8 12.6A7.1 7.1 0 0 1 7.4 3.2 7.1 7.1 0 1 0 16.8 12.6Z"/></>}</svg>
  </button>
}

export function HapticsControl() {
  const supported = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'
  const [enabled, setEnabled] = useState(() => {
    try { return localStorage.getItem('santhosha-haptics') === 'on' } catch { return false }
  })
  if (!supported) return null
  function toggle() {
    const next = !enabled
    setEnabled(next)
    try { localStorage.setItem('santhosha-haptics', next ? 'on' : 'off') } catch { /* Keep the preference for this session. */ }
    if (next) navigator.vibrate?.(12)
  }
  return <button className="site-control haptics-control" type="button" onClick={toggle} aria-label={`${enabled ? 'haptics on' : 'haptics off'}`} aria-pressed={enabled} title="Toggle haptic feedback">
    <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="6" y="3" width="8" height="14" rx="1.5"/><path d="M3.5 6v8m13-8v8M8.5 14h3"/></svg><span className="control-label">haptics {enabled ? 'on' : 'off'}</span>
  </button>
}

export default function AudioControls() {
  const { muted } = useSoundState()
  const { toggleMute } = useSoundActions()
  const label = muted ? 'sound off, turn it on' : 'sound on, turn it off'
  return <div className="audio-controls" title={label}>
    <button className="site-control sound-toggle" type="button" onClick={toggleMute} aria-label={label} aria-pressed={!muted}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8v4h3l4 3V5L6 8H3Z"/><path d={muted ? 'm13 8 4 4m0-4-4 4' : 'M13 7a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10'} /></svg>
    </button>
  </div>
}
