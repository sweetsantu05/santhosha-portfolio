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
  playAvatarCue: () => Promise<boolean>
}

const SoundContext = createContext<SoundContextValue | null>(null)
const trackUrl = '/audio/local-forecast.mp3'
const avatarCueUrl = '/audio/avatar-cue.mp3'

function readStoredMuted() {
  try { return localStorage.getItem('santhosha-sound-muted') === 'true' } catch { return false }
}
function readStoredVolume() {
  try {
    const value = Number(localStorage.getItem('santhosha-sound-volume'))
    return Number.isFinite(value) && value >= 0 && value <= 1 ? value : .55
  } catch { return .55 }
}

export function SoundProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const audioCleanupRef = useRef<() => void>(() => {})
  const avatarCueRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(readStoredMuted)
  const [volume, setVolumeState] = useState(readStoredVolume)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  const available = true
  const avatarCueAvailable = false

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
  async function playAvatarCue() {
    if (!avatarCueAvailable || muted) return false
    try {
      if (!avatarCueRef.current) {
        avatarCueRef.current = new Audio(avatarCueUrl)
        avatarCueRef.current.preload = 'none'
        avatarCueRef.current.volume = Math.min(.18, volume)
      }
      avatarCueRef.current.currentTime = 0
      await avatarCueRef.current.play()
      return true
    } catch { return false }
  }
  function pause() { audioRef.current?.pause(); setPlaying(false); setLoading(false) }
  function seek(time: number) {
    if (!audioRef.current || !Number.isFinite(time)) return
    audioRef.current.currentTime = Math.max(0, Math.min(audioRef.current.duration || 0, time))
    setCurrentTime(audioRef.current.currentTime)
  }
  function toggleMute() {
    const next = !muted
    setMuted(next)
    try { localStorage.setItem('santhosha-sound-muted', String(next)) } catch { /* The preference remains active for this visit. */ }
    if (audioRef.current) audioRef.current.muted = next
    if (avatarCueRef.current) avatarCueRef.current.muted = next
  }
  function setVolume(value: number) {
    const next = Math.max(0, Math.min(1, value))
    setVolumeState(next)
    try { localStorage.setItem('santhosha-sound-volume', String(next)) } catch { /* The preference remains active for this visit. */ }
    if (audioRef.current) audioRef.current.volume = next
    if (avatarCueRef.current) avatarCueRef.current.volume = Math.min(.18, next)
  }

  useEffect(() => () => { audioRef.current?.pause(); avatarCueRef.current?.pause(); audioCleanupRef.current() }, [])

  return <SoundContext.Provider value={{ available, playing, muted, volume, currentTime, duration, loading, error, play, pause, seek, toggleMute, setVolume, playAvatarCue }}>{children}</SoundContext.Provider>
}

export function useSound() {
  const value = useContext(SoundContext)
  if (!value) throw new Error('useSound must be used inside SoundProvider')
  return value
}
