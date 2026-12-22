import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createReferenceEffects } from './referenceEffects'
import { interactionSounds } from '../../data/interactionSounds'
import { footerToys } from '../../data/footerToys'

type SoundContextValue = {
  available: boolean
  playing: boolean
  muted: boolean
  volume: number
  currentTime: number
  duration: number
  loading: boolean
  error: boolean
  play: () => Promise<boolean>
  pause: () => void
  seek: (time: number) => void
  toggleMute: () => void
  setVolume: (value: number) => void
  setMovementGain: (value: number) => void
  playFluteSequence: (frequencies: number[]) => void
  stopFluteSequence: () => void
  playSpeechUnit: (unit: string, question?: boolean) => void
  playInteraction: (event: string, x?: number, strength?: number) => void
  rufflePainting: (strength: number, x: number) => void
  connectReadingAudio: (audio: HTMLAudioElement) => AnalyserNode | null
  stopCharacterSpeech: () => void
  playExpressionCue: (expression: 'happy' | 'surprised' | 'sleepy' | 'ticklish' | 'wake') => void
  playAvatarCue: () => Promise<boolean>
  playToyEffect: (event: 'pickup' | 'drag' | 'release' | 'impact' | 'character' | 'tidy' | 'theme', toyId?: string, intensity?: number) => void
}

type SoundActions = Omit<SoundContextValue, 'playing' | 'muted' | 'volume' | 'currentTime' | 'duration' | 'loading' | 'error'>
type SoundState = Pick<SoundContextValue, 'playing' | 'muted' | 'volume' | 'loading' | 'error'>
type SoundTimeline = Pick<SoundContextValue, 'currentTime' | 'duration'>
const SoundActionsContext = createContext<SoundActions | null>(null)
const SoundStateContext = createContext<SoundState | null>(null)
const SoundTimelineContext = createContext<SoundTimeline | null>(null)
const trackUrl = '/audio/local-forecast.mp3'

function readStoredMuted() {
  try { return localStorage.getItem('santhosha-sound-muted') === 'true' } catch { return false }
}
function readStoredVolume() {
  try {
    const stored = localStorage.getItem('santhosha-sound-volume')
    const value = stored === null ? .55 : Number(stored)
    return Number.isFinite(value) && value >= 0 && value <= 1 ? value : .55
  } catch { return .55 }
}

export function SoundProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const trackGainRef = useRef<GainNode | null>(null)
  const audioCleanupRef = useRef<() => void>(() => {})
  const soundContextRef = useRef<AudioContext | null>(null)
  const resumePromiseRef = useRef<Promise<void> | null>(null)
  const pendingEffectsRef = useRef<Array<{ queuedAt: number; run: () => void }>>([])
  const effectsRef = useRef<ReturnType<typeof createReferenceEffects> | null>(null)
  const effectsGainRef = useRef<GainNode | null>(null)
  const readingNodesRef = useRef(new WeakMap<HTMLAudioElement, AnalyserNode>())
  const activeSequenceRef = useRef<OscillatorNode[]>([])
  const speechNodesRef = useRef<OscillatorNode[]>([])
  const movementGainRef = useRef(1)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(readStoredMuted)
  const mutedRef = useRef(muted)
  mutedRef.current = muted
  const [volume, setVolumeState] = useState(readStoredVolume)
  const volumeRef = useRef(volume)
  volumeRef.current = volume
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const interactionRef = useRef<(event: string, x?: number) => void>(() => {})
  const currentActionsRef = useRef<SoundActions | null>(null)

  function flushPendingEffects() {
    const pending = pendingEffectsRef.current.splice(0)
    const now = performance.now()
    for (const effect of pending) if (!mutedRef.current && now - effect.queuedAt < 900) effect.run()
  }

  function getContext() {
    if (typeof window === 'undefined') return null
    const AudioContextClass = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return null
    if (!soundContextRef.current) {
      let context: AudioContext
      try { context = new AudioContextClass({ latencyHint: 'interactive' }) }
      catch { try { context = new AudioContextClass() } catch { return null } }
      soundContextRef.current = context
      context.addEventListener('statechange', () => { if (context.state === 'running') flushPendingEffects() })
    }
    return soundContextRef.current
  }

  function resumeContext(context: AudioContext) {
    if (context.state === 'running') { flushPendingEffects(); return Promise.resolve() }
    if (resumePromiseRef.current) return resumePromiseRef.current
    const resume = context.resume().then(() => {
      if (context.state === 'running') flushPendingEffects()
    }).catch(() => {
      // Browsers may deny resume until a trusted gesture. The next gesture retries.
    }).finally(() => { if (resumePromiseRef.current === resume) resumePromiseRef.current = null })
    resumePromiseRef.current = resume
    return resume
  }

  function withAudioReady(run: () => void) {
    if (mutedRef.current) return
    const context = getContext()
    if (!context || context.state === 'closed') return
    if (context.state === 'running') { run(); return }
    pendingEffectsRef.current.push({ queuedAt: performance.now(), run })
    if (pendingEffectsRef.current.length > 20) pendingEffectsRef.current.shift()
    void resumeContext(context)
  }

  function getEffects() {
    const context = getContext()
    if (!context || mutedRef.current) return null
    if (!effectsRef.current) {
      const gain = context.createGain(), compressor = context.createDynamicsCompressor()
      compressor.threshold.value = -20; compressor.knee.value = 12; compressor.ratio.value = 5; compressor.attack.value = .002; compressor.release.value = .18
      gain.connect(compressor).connect(context.destination)
      effectsGainRef.current = gain
      effectsRef.current = createReferenceEffects(context, gain)
    }
    effectsGainRef.current!.gain.setValueAtTime(volumeRef.current, context.currentTime)
    return effectsRef.current
  }
  function playInteraction(event: string, x?: number, strength?: number) { withAudioReady(() => getEffects()?.play(event, x, strength)) }
  function rufflePainting(strength: number, x: number) { withAudioReady(() => getEffects()?.ruffle(strength, x)) }
  interactionRef.current = playInteraction
  useEffect(() => {
    let idleWarmup = 0
    let timeoutWarmup = 0
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number
      cancelIdleCallback?: (handle: number) => void
    }
    const warmEffectsDuringIdle = () => {
      if (!mutedRef.current) getEffects()
    }
    if (idleWindow.requestIdleCallback) {
      idleWarmup = idleWindow.requestIdleCallback(warmEffectsDuringIdle, { timeout: 1200 })
    } else {
      timeoutWarmup = window.setTimeout(warmEffectsDuringIdle, 600)
    }
    const unlockFromGesture = (event: Event) => {
      if (!event.isTrusted || document.hidden) return
      const context = getContext()
      if (!context) return
      // Interaction effects are synthesized locally, so there is no network
      // fetch or decode delay on the first permitted gesture.
      if (!mutedRef.current) getEffects()
      void resumeContext(context)
    }
    const recoverVisibleAudio = () => {
      if (!document.hidden && soundContextRef.current) void resumeContext(soundContextRef.current)
    }
    const click = (event: MouseEvent) => {
      const element = event.target instanceof Element ? event.target : null
      if (!element || element.closest('.sound-toggle,.theme-control,.haptics-control,.pile-object,.pile-character,[data-profile-avatar],.say-name,.human-player-button,.human-viewer-controls,[data-interaction-audio="owned"]')) return
      const rule = interactionSounds.find(rule => element.closest(rule.selector))
      if (!rule) return
      const node = element.closest(rule.selector)!
      const sound = rule.event === 'open-close' ? node.getAttribute('aria-expanded') === 'true' ? 'open' : 'close' : rule.event
      interactionRef.current(sound, event.clientX || undefined)
    }
    document.addEventListener('click', click)
    document.addEventListener('pointerdown', unlockFromGesture, true)
    document.addEventListener('touchstart', unlockFromGesture, { capture: true, passive: true })
    document.addEventListener('keydown', unlockFromGesture, true)
    document.addEventListener('visibilitychange', recoverVisibleAudio)
    return () => {
      if (idleWarmup) idleWindow.cancelIdleCallback?.(idleWarmup)
      window.clearTimeout(timeoutWarmup)
      document.removeEventListener('click', click)
      document.removeEventListener('pointerdown', unlockFromGesture, true)
      document.removeEventListener('touchstart', unlockFromGesture, true)
      document.removeEventListener('keydown', unlockFromGesture, true)
      document.removeEventListener('visibilitychange', recoverVisibleAudio)
    }
  }, [])

  const available = true

  async function play() {
    if (!available) return false
    try {
      window.dispatchEvent(new CustomEvent('portfolio:music-start', { detail: 'cassette' }))
      if (!audioRef.current) {
        audioRef.current = new Audio(trackUrl)
        audioRef.current.preload = 'auto'
        audioRef.current.loop = false
        audioRef.current.volume = volume
        audioRef.current.muted = muted
        const audio = audioRef.current
        const context = getContext()
        if (context) {
          void resumeContext(context)
          try {
            const source = context.createMediaElementSource(audio)
            const trackGain = context.createGain()
            trackGain.gain.value = volume * movementGainRef.current
            source.connect(trackGain).connect(context.destination)
            trackGainRef.current = trackGain
            audio.volume = 1
          } catch { audio.volume = volume * movementGainRef.current }
        }
        const onMetadata = () => setDuration(audio.duration || 0)
        const onTime = () => setCurrentTime(audio.currentTime || 0)
        const onWaiting = () => setLoading(true)
        const onCanPlay = () => { setLoading(false); setError(false) }
        const onPlaying = () => { setLoading(false); setPlaying(true) }
        const onEnded = () => { setPlaying(false); setCurrentTime(audio.duration || 0) }
        const onError = () => { setPlaying(false); setLoading(false); setError(true) }
        audio.addEventListener('loadedmetadata', onMetadata)
        audio.addEventListener('durationchange', onMetadata)
        audio.addEventListener('timeupdate', onTime)
        audio.addEventListener('waiting', onWaiting)
        audio.addEventListener('canplay', onCanPlay)
        audio.addEventListener('playing', onPlaying)
        audio.addEventListener('ended', onEnded)
        audio.addEventListener('error', onError)
        audioCleanupRef.current = () => {
          audio.removeEventListener('loadedmetadata', onMetadata)
          audio.removeEventListener('durationchange', onMetadata)
          audio.removeEventListener('timeupdate', onTime)
          audio.removeEventListener('waiting', onWaiting)
          audio.removeEventListener('canplay', onCanPlay)
          audio.removeEventListener('playing', onPlaying)
          audio.removeEventListener('ended', onEnded)
          audio.removeEventListener('error', onError)
        }
      }
      setError(false)
      setLoading(true)
      if (audioRef.current.duration && audioRef.current.currentTime >= audioRef.current.duration) audioRef.current.currentTime = 0
      await audioRef.current.play()
      setPlaying(true)
      return true
    } catch {
      setPlaying(false)
      setLoading(false)
      setError(true)
      return false
    }
  }
  function playToyEffect(event: 'pickup' | 'drag' | 'release' | 'impact' | 'character' | 'tidy' | 'theme', toyId = 'duck', intensity = 1) {
    const material = footerToys.find(toy => toy.id === toyId)?.material ?? 'paper'
    withAudioReady(() => {
      const effects = getEffects()
      if (!effects) return
      if (event === 'pickup') effects.pickup(toyId)
      else if (event === 'impact' || event === 'character') effects.impact(material, Math.min(1, intensity))
      else if (event === 'tidy') effects.play('poof')
      else if (event === 'theme') effects.play('toggle')
    })
    // The reference has no continuous generic dragging/release beep.
  }
  async function playAvatarCue() { playInteraction('boop'); return !muted }
  function pause() { audioRef.current?.pause(); setPlaying(false); setLoading(false) }
  function seek(time: number) {
    if (!audioRef.current || !Number.isFinite(time)) return
    audioRef.current.currentTime = Math.max(0, Math.min(audioRef.current.duration || 0, time))
    setCurrentTime(audioRef.current.currentTime)
  }
  function toggleMute() {
    const next = !muted
    mutedRef.current = next
    if (next) { stopCharacterSpeech(); stopFluteSequence() }
    if (next) pendingEffectsRef.current = []
    if (next && effectsGainRef.current && soundContextRef.current) effectsGainRef.current.gain.setValueAtTime(0, soundContextRef.current.currentTime)
    if (!next) { setTimeout(() => interactionRef.current('toggle'), 0) }
    setMuted(next)
    try { localStorage.setItem('santhosha-sound-muted', String(next)) } catch { /* The preference remains active for this visit. */ }
    if (audioRef.current) audioRef.current.muted = next
  }
  function setVolume(value: number) {
    const next = Math.max(0, Math.min(1, value))
    volumeRef.current = next
    setVolumeState(next)
    if (effectsGainRef.current && soundContextRef.current) effectsGainRef.current.gain.setTargetAtTime(muted ? 0 : next, soundContextRef.current.currentTime, .02)
    try { localStorage.setItem('santhosha-sound-volume', String(next)) } catch { /* The preference remains active for this visit. */ }
    if (trackGainRef.current && soundContextRef.current) trackGainRef.current.gain.setTargetAtTime(next * movementGainRef.current, soundContextRef.current.currentTime, .045)
    else if (audioRef.current) audioRef.current.volume = next * movementGainRef.current
  }

  function setMovementGain(value: number) {
    movementGainRef.current = Math.max(.42, Math.min(1, value))
    if (trackGainRef.current && soundContextRef.current) trackGainRef.current.gain.setTargetAtTime(volume * movementGainRef.current, soundContextRef.current.currentTime, .16)
    else if (audioRef.current) audioRef.current.volume = volume * movementGainRef.current
  }

  function stopFluteSequence() {
    for (const node of activeSequenceRef.current) { try { node.stop() } catch { /* already ended */ } }
    activeSequenceRef.current = []
  }

  function playFluteSequence(frequencies: number[]) {
    window.dispatchEvent(new CustomEvent('portfolio:music-start', { detail: 'flute' }))
    pause()
    stopFluteSequence()
    withAudioReady(() => {
      const context = getContext()
      if (!context) return
      const start = context.currentTime + .025
      frequencies.slice(0, 24).forEach((frequency, index) => {
        const oscillator = context.createOscillator(), envelope = context.createGain()
        const at = start + index * .19
        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(frequency, at)
        envelope.gain.setValueAtTime(.0001, at)
        envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, .1 * volumeRef.current), at + .035)
        envelope.gain.setValueAtTime(Math.max(.0002, .1 * volumeRef.current), at + .115)
        envelope.gain.exponentialRampToValueAtTime(.0001, at + .18)
        oscillator.connect(envelope).connect(context.destination)
        oscillator.start(at); oscillator.stop(at + .19)
        activeSequenceRef.current.push(oscillator)
      })
    })
  }

  function stopCharacterSpeech() {
    for (const node of speechNodesRef.current) { try { node.stop() } catch { /* already ended */ } }
    speechNodesRef.current = []
  }

  function connectReadingAudio(audio: HTMLAudioElement) {
    const context = getContext()
    if (!context) return null
    void resumeContext(context)
    const existing = readingNodesRef.current.get(audio)
    if (existing) return existing
    const source = context.createMediaElementSource(audio), analyser = context.createAnalyser()
    analyser.fftSize = 256; analyser.smoothingTimeConstant = .8
    source.connect(analyser).connect(context.destination)
    readingNodesRef.current.set(audio, analyser)
    return analyser
  }

  function playSpeechUnit(unit: string, question = false) {
    if (/[\s.,!?'’]/u.test(unit) || document.hidden) return
    withAudioReady(() => {
    const context = getContext(); if (!context) return
    // Public sound.js voice profile: sawtooth, deterministic pitch and paired formants.
    const code = unit.toLowerCase().codePointAt(0) ?? 97
    const formants = [[800, 1200], [400, 2000], [300, 2300], [450, 800], [330, 700]][code % 5]
    const pitch = 190 * (1 + .022 * ((7 * code) % 11 - 5)) * (question ? 1.22 : 1)
    const at = context.currentTime + .005
    const oscillator = context.createOscillator(), envelope = context.createGain()
    oscillator.type = 'sawtooth'
    oscillator.frequency.setValueAtTime(pitch * 1.07, at)
    oscillator.frequency.exponentialRampToValueAtTime(pitch, at + .04)
    envelope.gain.setValueAtTime(.0001, at)
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, .09 * volume * Math.pow(10, -.4 / 20)), at + .006)
    envelope.gain.exponentialRampToValueAtTime(.0001, at + .051)
    const filters = formants.map((frequency, index) => {
      const filter = context.createBiquadFilter()
      filter.type = 'bandpass'; filter.frequency.value = frequency; filter.Q.value = index ? 9 : 6
      oscillator.connect(filter).connect(envelope)
      return filter
    })
    envelope.connect(context.destination)
    speechNodesRef.current.push(oscillator)
    oscillator.onended = () => { oscillator.disconnect(); filters.forEach(filter => filter.disconnect()); envelope.disconnect(); speechNodesRef.current = speechNodesRef.current.filter(node => node !== oscillator) }
    oscillator.start(at); oscillator.stop(at + .08)
    })
  }

  function playExpressionCue(expression: 'happy' | 'surprised' | 'sleepy' | 'ticklish' | 'wake') {
    withAudioReady(() => {
    const context = getContext(); if (!context) return
    const notes: Record<typeof expression, number[]> = { happy: [740, 880], surprised: [820, 510], sleepy: [440, 330], ticklish: [920, 1040, 780], wake: [360, 570] }
    const start = context.currentTime + .012
    notes[expression].forEach((frequency, index) => {
      const at = start + index * .085, oscillator = context.createOscillator(), envelope = context.createGain()
      oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(frequency, at)
      envelope.gain.setValueAtTime(.0001, at); envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, .038 * volume), at + .01); envelope.gain.exponentialRampToValueAtTime(.0001, at + .075)
      oscillator.connect(envelope).connect(context.destination); oscillator.start(at); oscillator.stop(at + .08)
      speechNodesRef.current.push(oscillator)
      oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); speechNodesRef.current = speechNodesRef.current.filter(node => node !== oscillator) }
    })
    })
  }

  useEffect(() => () => { audioRef.current?.pause(); stopFluteSequence(); for (const node of speechNodesRef.current) { try { node.stop() } catch { /* already ended */ } }; if (soundContextRef.current) void soundContextRef.current.close(); audioCleanupRef.current() }, [])

  currentActionsRef.current = { available, play, pause, seek, toggleMute, setVolume, setMovementGain, playFluteSequence, stopFluteSequence, playSpeechUnit, playInteraction, rufflePainting, connectReadingAudio, stopCharacterSpeech, playExpressionCue, playAvatarCue, playToyEffect }
  const actions = useMemo<SoundActions>(() => {
    const current = () => {
      if (!currentActionsRef.current) throw new Error('Sound actions are not ready')
      return currentActionsRef.current
    }
    return {
      available: true,
      play: (...args) => current().play(...args), pause: (...args) => current().pause(...args), seek: (...args) => current().seek(...args),
      toggleMute: (...args) => current().toggleMute(...args), setVolume: (...args) => current().setVolume(...args), setMovementGain: (...args) => current().setMovementGain(...args),
      playFluteSequence: (...args) => current().playFluteSequence(...args), stopFluteSequence: (...args) => current().stopFluteSequence(...args),
      playSpeechUnit: (...args) => current().playSpeechUnit(...args), playInteraction: (...args) => current().playInteraction(...args), rufflePainting: (...args) => current().rufflePainting(...args),
      connectReadingAudio: (...args) => current().connectReadingAudio(...args), stopCharacterSpeech: (...args) => current().stopCharacterSpeech(...args),
      playExpressionCue: (...args) => current().playExpressionCue(...args), playAvatarCue: (...args) => current().playAvatarCue(...args), playToyEffect: (...args) => current().playToyEffect(...args),
    }
  }, [])
  const state = useMemo<SoundState>(() => ({ playing, muted, volume, loading, error }), [playing, muted, volume, loading, error])
  const timeline = useMemo<SoundTimeline>(() => ({ currentTime, duration }), [currentTime, duration])
  return <SoundActionsContext.Provider value={actions}><SoundStateContext.Provider value={state}><SoundTimelineContext.Provider value={timeline}>{children}</SoundTimelineContext.Provider></SoundStateContext.Provider></SoundActionsContext.Provider>
}

export function useSoundActions() {
  const value = useContext(SoundActionsContext)
  if (!value) throw new Error('useSoundActions must be used inside SoundProvider')
  return value
}

export function useSoundState() {
  const value = useContext(SoundStateContext)
  if (!value) throw new Error('useSoundState must be used inside SoundProvider')
  return value
}

export function useSoundTimeline() {
  const value = useContext(SoundTimelineContext)
  if (!value) throw new Error('useSoundTimeline must be used inside SoundProvider')
  return value
}

export function useSound() {
  const actions = useSoundActions(), state = useSoundState(), timeline = useSoundTimeline()
  return useMemo(() => ({ ...actions, ...state, ...timeline }), [actions, state, timeline])
}
