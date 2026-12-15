import { useLayoutEffect, useRef } from 'react'
import type { SpeechState } from './useCharacterSpeech'
import './CharacterSpeechBubble.css'

export type SpeechPlacement = 'home' | 'about' | 'footer' | 'entrance'

/** Presentation only: the existing speech clock still owns text, sound and dismissal. */
export function CharacterSpeechBubble({ state, className = '', placement }: {
  state: SpeechState | null
  className?: string
  placement: SpeechPlacement
}) {
  const anchorRef = useRef<HTMLSpanElement>(null)
  const visible = Boolean(state)
  useLayoutEffect(() => {
    const anchor = anchorRef.current, character = anchor?.parentElement
    if (!anchor || !character) return
    const fit = () => {
      const box = character.getBoundingClientRect(), style = getComputedStyle(anchor)
      const viewport = document.documentElement.clientWidth
      const mobileEntrance = placement === 'entrance' && matchMedia('(max-width: 560px)').matches
      // Only cap the available width. CSS owns the character-relative anchor as text grows.
      const available = mobileEntrance ? viewport - 48
        : placement === 'home' || placement === 'entrance'
          ? viewport - (box.left + parseFloat(style.left)) - 8
          : box.right - parseFloat(style.right) - 8
      anchor.style.setProperty('--speech-available', `${Math.max(1, available)}px`)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(character)
    window.addEventListener('resize', fit)
    return () => { observer.disconnect(); window.removeEventListener('resize', fit) }
  }, [placement, visible])
  if (!state) return null
  return <span ref={anchorRef} className={`speech-position speech-position--${placement}`}>
    <span className={`character-speech ${className}`} data-speech-placement={placement} data-speech-phase={state.phase} data-reaction-id={state.id}>
      <span aria-hidden="true">{state.text || '\u200b'}</span>
      <span className="visually-hidden speech-announcement" role="status" aria-live="polite" aria-atomic="true">{state.fullText}</span>
    </span>
  </span>
}
