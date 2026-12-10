import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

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
  stopCharacterSpeech: () => void
  playExpressionCue: (expression: 'happy' | 'surprised' | 'sleepy' | 'ticklish' | 'wake') => void
  playAvatarCue: () => Promise<boolean>
  playToyEffect: (event: 'pickup' | 'drag' | 'release' | 'impact' | 'character' | 'tidy' | 'theme', toyId?: string, intensity?: number) => void
}

const SoundContext = createContext<SoundContextValue | null>(null)
const trackUrl = '/audio/local-forecast.mp3'
const toyPitch: Record<string, number> = { book: 178, cassette: 262, camera: 392, nokia: 310, watch: 520, duck: 440, chai: 206, hourglass: 155, feather: 690, flute: 587, nautilus: 330, magnifier: 480, tripod: 230 }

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
  const activeSequenceRef = useRef<OscillatorNode[]>([])
  const speechNodesRef = useRef<OscillatorNode[]>([])
  const movementGainRef = useRef(1)
  const lastEffectAtRef = useRef(0)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(readStoredMuted)
  const [volume, setVolumeState] = useState(readStoredVolume)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  const available = true

  async function play() {
    if (!available) return false
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio(trackUrl)
        audioRef.current.preload = 'none'
        audioRef.current.loop = false
        audioRef.current.volume = volume
        audioRef.current.muted = muted
        const audio = audioRef.current
        const context = getContext()
        if (context) {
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
    if (muted || typeof window === 'undefined' || !('AudioContext' in window)) return
    const nowMs = performance.now()
    if (event === 'drag' && nowMs - lastEffectAtRef.current < 170) return
    if (event !== 'drag' && nowMs - lastEffectAtRef.current < 42) return
    lastEffectAtRef.current = nowMs
    const context = soundContextRef.current ?? (soundContextRef.current = new AudioContext())
    if (context.state === 'suspended') void context.resume()
    const base = toyPitch[toyId] ?? 300
    const strength = Math.max(.35, Math.min(2.4, intensity))
    const start = context.currentTime
    const master = context.createGain()
    master.gain.setValueAtTime(Math.min(.14, .17 * volume), start)
    master.connect(context.destination)
    const addTone = (frequency: number, duration: number, wave: OscillatorType, delay = 0, level = .5, fall = .55) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      const at = start + delay
      oscillator.type = wave
      oscillator.frequency.setValueAtTime(frequency, at)
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(50, frequency * fall), at + duration)
      gain.gain.setValueAtTime(.0001, at)
      gain.gain.exponentialRampToValueAtTime(Math.max(.0002, level * strength), at + .008)
      gain.gain.exponentialRampToValueAtTime(.0001, at + duration)
      oscillator.connect(gain).connect(master)
      oscillator.start(at)
      oscillator.stop(at + duration + .01)
    }
    if (event === 'pickup') addTone(base * 1.35, .095, toyId === 'magnifier' || toyId === 'chai' ? 'sine' : 'triangle', 0, .22, .82)
    else if (event === 'drag') addTone(base * .55, .045, 'sine', 0, .07, .78)
    else if (event === 'release') { addTone(base * 1.12, .11, 'triangle', 0, .18, .68); addTone(base * .74, .09, 'sine', .045, .08, .72) }
    else if (event === 'impact') { addTone(base * (.95 + Math.min(.5, strength * .12)), .15, toyId === 'magnifier' || toyId === 'chai' ? 'sine' : 'triangle', 0, .3, .42); addTone(base * 2.1, .045, 'square', 0, .045, .32) }
    else if (event === 'character') { addTone(520, .13, 'sine', 0, .16, .73); addTone(740, .18, 'sine', .075, .12, .8) }
    else if (event === 'tidy') { addTone(330, .12, 'sine', 0, .1, 1.15); addTone(440, .12, 'sine', .08, .11, 1.12); addTone(587, .18, 'sine', .16, .13, .9) }
    else addTone(620, .12, 'sine', 0, .11, event === 'theme' ? 1.1 : .7)
  }
  async function playAvatarCue() { playToyEffect('character'); return !muted }
  function pause() { audioRef.current?.pause(); setPlaying(false); setLoading(false) }
  function seek(time: number) {
    if (!audioRef.current || !Number.isFinite(time)) return
    audioRef.current.currentTime = Math.max(0, Math.min(audioRef.current.duration || 0, time))
    setCurrentTime(audioRef.current.currentTime)
  }
  function toggleMute() {
    const next = !muted
    if (next) stopCharacterSpeech()
    setMuted(next)
    try { localStorage.setItem('santhosha-sound-muted', String(next)) } catch { /* The preference remains active for this visit. */ }
    if (audioRef.current) audioRef.current.muted = next
  }
  function setVolume(value: number) {
    const next = Math.max(0, Math.min(1, value))
    setVolumeState(next)
    try { localStorage.setItem('santhosha-sound-volume', String(next)) } catch { /* The preference remains active for this visit. */ }
    if (trackGainRef.current && soundContextRef.current) trackGainRef.current.gain.setTargetAtTime(next * movementGainRef.current, soundContextRef.current.currentTime, .045)
    else if (audioRef.current) audioRef.current.volume = next * movementGainRef.current
  }

  function setMovementGain(value: number) {
    movementGainRef.current = Math.max(.42, Math.min(1, value))
    if (trackGainRef.current && soundContextRef.current) trackGainRef.current.gain.setTargetAtTime(volume * movementGainRef.current, soundContextRef.current.currentTime, .16)
    else if (audioRef.current) audioRef.current.volume = volume * movementGainRef.current
  }

  function getContext() {
    if (muted || typeof window === 'undefined' || !('AudioContext' in window)) return null
    const context = soundContextRef.current ?? (soundContextRef.current = new AudioContext())
    if (context.state === 'suspended') void context.resume()
    return context
  }

  function stopFluteSequence() {
    for (const node of activeSequenceRef.current) { try { node.stop() } catch { /* already ended */ } }
    activeSequenceRef.current = []
  }

  function playFluteSequence(frequencies: number[]) {
    const context = getContext()
    if (!context) return
    stopFluteSequence()
    const start = context.currentTime + .025
    frequencies.slice(0, 24).forEach((frequency, index) => {
      const oscillator = context.createOscillator(), envelope = context.createGain()
      const at = start + index * .19
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(frequency, at)
      envelope.gain.setValueAtTime(.0001, at)
      envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, .1 * volume), at + .035)
      envelope.gain.setValueAtTime(Math.max(.0002, .1 * volume), at + .115)
      envelope.gain.exponentialRampToValueAtTime(.0001, at + .18)
      oscillator.connect(envelope).connect(context.destination)
      oscillator.start(at); oscillator.stop(at + .19)
      activeSequenceRef.current.push(oscillator)
    })
  }

  function stopCharacterSpeech() {
    for (const node of speechNodesRef.current) { try { node.stop() } catch { /* already ended */ } }
    speechNodesRef.current = []
  }

  function playSpeechUnit(unit: string, question = false) {
    if (/[\s.,!?'’]/u.test(unit) || document.hidden) return
    const context = getContext()
    if (!context) return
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
  }

  function playExpressionCue(expression: 'happy' | 'surprised' | 'sleepy' | 'ticklish' | 'wake') {
    const context = getContext()
    if (!context) return
    const notes: Record<typeof expression, number[]> = { happy: [740, 880], surprised: [820, 510], sleepy: [440, 330], ticklish: [920, 1040, 780], wake: [360, 570] }
    const start = context.currentTime + .012
    notes[expression].forEach((frequency, index) => {
      const at = start + index * .085, oscillator = context.createOscillator(), envelope = context.createGain()
      oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(frequency, at)
      envelope.gain.setValueAtTime(.0001, at); envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, .038 * volume), at + .01); envelope.gain.exponentialRampToValueAtTime(.0001, at + .075)
      oscillator.connect(envelope).connect(context.destination); oscillator.start(at); oscillator.stop(at + .08)
    })
  }

  useEffect(() => () => { audioRef.current?.pause(); stopFluteSequence(); for (const node of speechNodesRef.current) { try { node.stop() } catch { /* already ended */ } }; if (soundContextRef.current) void soundContextRef.current.close(); audioCleanupRef.current() }, [])

  return <SoundContext.Provider value={{ available, playing, muted, volume, currentTime, duration, loading, error, play, pause, seek, toggleMute, setVolume, setMovementGain, playFluteSequence, stopFluteSequence, playSpeechUnit, stopCharacterSpeech, playExpressionCue, playAvatarCue, playToyEffect }}>{children}</SoundContext.Provider>
}

export function useSound() {
  const value = useContext(SoundContext)
  if (!value) throw new Error('useSound must be used inside SoundProvider')
  return value
}
