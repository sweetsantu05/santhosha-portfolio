import { useState } from 'react'
import { useSound } from './SoundProvider'

export function ThemeControl() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    document.documentElement.style.colorScheme = next
    try { localStorage.setItem('santhosha-theme', next) } catch { /* Theme still works for this visit. */ }
    setTheme(next)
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
  return <button className="site-control haptics-control" type="button" onClick={toggle} aria-label={`${enabled ? 'Disable' : 'Enable'} haptics`} aria-pressed={enabled} title="Haptics">
    <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="6" y="3" width="8" height="14" rx="1.5"/><path d="M3.5 6v8m13-8v8M8.5 14h3"/></svg>
  </button>
}

export default function AudioControls() {
  const sound = useSound()
  const [error, setError] = useState(false)
  const status = !sound.available ? 'Sound is unavailable until the locally licensed audio file is added' : error ? 'Audio could not be loaded' : sound.playing ? 'Pause music' : 'Play music'
  async function togglePlay() {
    if (sound.playing) sound.pause()
    else if (!await sound.play()) setError(true)
  }
  return <div className="audio-controls" title={status}>
    <button className="site-control" type="button" disabled={!sound.available} onClick={togglePlay} aria-label={status} aria-pressed={sound.playing}>
      {sound.playing ? 'Ⅱ' : '♫'}
    </button>
    {sound.available && <>
      <button className="site-control" type="button" onClick={sound.toggleMute} aria-label={sound.muted ? 'Unmute music' : 'Mute music'} aria-pressed={sound.muted}>{sound.muted ? '◖' : '◗'}</button>
      <label className="volume-control"><span className="visually-hidden">Music volume</span><input type="range" min="0" max="1" step=".05" value={sound.volume} onChange={(event) => sound.setVolume(Number(event.currentTarget.value))} /></label>
    </>}
  </div>
}
