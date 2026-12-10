import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { useSound } from '../audio/SoundProvider'

export type SpeechRequest = { text: string; id?: string; holdMs?: number; intervalMs?: number; priority?: number; silent?: boolean; onFinish?: () => void }
type SpeechState = { text: string; fullText: string; phase: 'typing' | 'hold' | 'exit'; id?: string }

/** Reference me.js: 48 ms per unit, then a reading hold. One clock owns reveal and voice. */
export function useCharacterSpeech(character: RefObject<HTMLElement | null>) {
  const sound = useSound()
  const audio = useRef(sound); audio.current = sound
  const [state, setState] = useState<SpeechState | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const generation = useRef(0)
  const active = useRef(false)
  const finishRef = useRef<(() => void) | undefined>(undefined)
  const cancel = useCallback(() => {
    generation.current++
    clearTimeout(timer.current)
    active.current = false
    const finish = finishRef.current; finishRef.current = undefined
    finish?.()
    audio.current.stopCharacterSpeech()
    setState(null)
  }, [])
  const start = useCallback((request: SpeechRequest) => {
    cancel()
    if (!request.text || document.hidden) return
    const element = character.current
    const visible = () => {
      if (!element || document.hidden) return false
      const r = element.getBoundingClientRect()
      return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && r.width > 0 && getComputedStyle(element).visibility !== 'hidden'
    }
    if (!visible()) return
    finishRef.current = request.onFinish
    const token = generation.current
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    const units = [...segmenter.segment(request.text)].map(part => part.segment)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const interval = request.intervalMs ?? 48
    let index = 0
    active.current = true
    setState({ text: reduced ? request.text : '', fullText: request.text, phase: reduced ? 'hold' : 'typing', id: request.id })
    const finish = () => {
      if (token !== generation.current) return
      audio.current.stopCharacterSpeech()
      setState({ text: request.text, fullText: request.text, phase: 'hold', id: request.id })
      timer.current = setTimeout(() => {
        if (token !== generation.current) return
        setState({ text: request.text, fullText: request.text, phase: 'exit', id: request.id })
        timer.current = setTimeout(() => { if (token === generation.current) { active.current = false; setState(null); const done = finishRef.current; finishRef.current = undefined; done?.() } }, reduced ? 0 : 180)
      }, request.holdMs ?? 1900)
    }
    const tick = () => {
      if (token !== generation.current) return
      if (!visible()) { cancel(); return }
      const unit = units[index++]
      setState({ text: units.slice(0, index).join(''), fullText: request.text, phase: 'typing', id: request.id })
      if (!request.silent && !/[\s.,!?'’]/u.test(unit)) audio.current.playSpeechUnit(unit, request.text.trim().endsWith('?') && index >= units.length - 2)
      if (index < units.length) timer.current = setTimeout(tick, interval)
      else timer.current = setTimeout(finish, 80)
    }
    timer.current = setTimeout(reduced ? finish : tick, reduced ? 0 : interval)
  }, [cancel, character])
  useEffect(() => {
    const hide = () => { if (document.hidden) cancel() }
    document.addEventListener('visibilitychange', hide)
    return () => { document.removeEventListener('visibilitychange', hide); clearTimeout(timer.current); generation.current++; audio.current.stopCharacterSpeech() }
  }, [cancel])
  return { state, start, cancel, active }
}

export function CharacterSpeechBubble({ state, className }: { state: SpeechState | null; className: string }) {
  if (!state) return null
  return <span className={className} data-speech-phase={state.phase} data-reaction-id={state.id}>
    <span aria-hidden="true">{state.text || '\u200b'}</span>
    <span className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">{state.fullText}</span>
  </span>
}
