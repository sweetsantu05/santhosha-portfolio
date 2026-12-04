import { createContext, useContext, useRef, useState, type ReactNode } from 'react'

type SoundContextValue = {
  available: boolean
  playing: boolean
  muted: boolean
  volume: number
  play: () => Promise<boolean>
  pause: () => void
  toggleMute: () => void
  setVolume: (value: number) => void
  playAvatarCue: () => Promise<boolean>
}

const SoundContext = createContext<SoundContextValue | null>(null)
const trackUrl = '/audio/local-forecast.mp3'
const avatarCueUrl = '/audio/avatar-cue.mp3'

export function SoundProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const avatarCueRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolumeState] = useState(.55)
  // Keep both local assets opt-in until licensed files are present in public/audio.
  const available = false
  const avatarCueAvailable = false

  async function play() {
    if (!available) return false
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio(trackUrl)
        audioRef.current.preload = 'none'
        audioRef.current.loop = true
        audioRef.current.volume = volume
        audioRef.current.muted = muted
        audioRef.current.addEventListener('ended', () => setPlaying(false))
        audioRef.current.addEventListener('error', () => setPlaying(false))
      }
      await audioRef.current.play()
      setPlaying(true)
      return true
    } catch {
      setPlaying(false)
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
  function pause() { audioRef.current?.pause(); setPlaying(false) }
  function toggleMute() {
    const next = !muted
    setMuted(next)
    if (audioRef.current) audioRef.current.muted = next
    if (avatarCueRef.current) avatarCueRef.current.muted = next
  }
  function setVolume(value: number) {
    const next = Math.max(0, Math.min(1, value))
    setVolumeState(next)
    if (audioRef.current) audioRef.current.volume = next
    if (avatarCueRef.current) avatarCueRef.current.volume = Math.min(.18, next)
  }

  return <SoundContext.Provider value={{ available, playing, muted, volume, play, pause, toggleMute, setVolume, playAvatarCue }}>{children}</SoundContext.Provider>
}

export function useSound() {
  const value = useContext(SoundContext)
  if (!value) throw new Error('useSound must be used inside SoundProvider')
  return value
}
