import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { useSoundActions, useSoundState } from '../audio/SoundProvider'

function waveform() {
  return Array.from({ length: 64 }, (_, index) => {
    const x = index / 64
    return Math.max(.12, Math.min(.9, .46 + .22 * Math.sin(17.3 * x) * Math.sin(5.1 * x + 1) + .18 * Math.sin(41.7 * x + 2) * Math.sin(3.3 * x)))
  })
}
const time = (seconds: number) => Number.isFinite(seconds) ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}` : '–:––'

export default function ReadingAudioPlayer() {
  const sound = useSoundActions(), { muted, volume } = useSoundState(), audioRef = useRef<HTMLAudioElement>(null), waveRef = useRef<HTMLDivElement>(null)
  const analyserRef = useRef<AnalyserNode | null>(null), frameRef = useRef(0), dragging = useRef(false)
  const seekDetentRef = useRef(-1)
  const bars = useMemo(waveform, [])
  const [playing, setPlaying] = useState(false), [loading, setLoading] = useState(false), [error, setError] = useState(false)
  const [elapsed, setElapsed] = useState(0), [duration, setDuration] = useState(NaN)
  useEffect(() => {
    const audio = audioRef.current!
    const otherMusic = (event: Event) => { if ((event as CustomEvent).detail !== 'reading') audio.pause() }
    window.addEventListener('portfolio:music-start', otherMusic)
    return () => { audio.pause(); cancelAnimationFrame(frameRef.current); analyserRef.current?.disconnect(); window.removeEventListener('portfolio:music-start', otherMusic) }
  }, [])
  useEffect(() => { if (audioRef.current) { audioRef.current.muted = muted; audioRef.current.volume = volume; if (!muted && !audioRef.current.paused && !analyserRef.current) analyserRef.current = sound.connectReadingAudio(audioRef.current) } }, [muted, volume, sound])
  useEffect(() => {
    if (!playing) return
    const samples = new Uint8Array(128)
    const update = () => {
      const audio = audioRef.current; if (!audio || audio.paused) return
      setElapsed(audio.currentTime)
      const analyser = analyserRef.current
      if (analyser && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        analyser.getByteFrequencyData(samples)
        waveRef.current?.querySelectorAll<HTMLElement>('.human-wave-bar').forEach((node, i) => {
          const magnitude = samples[Math.floor(Math.pow(i / 64, 1.6) * samples.length * .85)] / 255
          node.style.setProperty('--bar-height', `${Math.max(.1, Math.min(1, .55 * bars[i] + .75 * magnitude)) * 100}%`)
        })
      }
      frameRef.current = requestAnimationFrame(update)
    }
    frameRef.current = requestAnimationFrame(update)
    return () => { cancelAnimationFrame(frameRef.current); waveRef.current?.querySelectorAll<HTMLElement>('.human-wave-bar').forEach((node,i) => node.style.setProperty('--bar-height', `${bars[i] * 100}%`)) }
  }, [playing, bars])
  async function toggle() {
    sound.playInteraction('tap')
    const audio = audioRef.current!
    if (!audio.paused) { audio.pause(); return }
    sound.pause(); sound.stopFluteSequence()
    window.dispatchEvent(new CustomEvent('portfolio:music-start', { detail: 'reading' }))
    analyserRef.current = sound.connectReadingAudio(audio)
    setError(false); setLoading(true)
    try { if (Number.isFinite(audio.duration) && audio.currentTime >= audio.duration) audio.currentTime = 0; await audio.play() }
    catch { setError(true) }
    finally { setLoading(false) }
  }
  function seek(event: PointerEvent<HTMLDivElement>) {
    const audio = audioRef.current!, rect = event.currentTarget.getBoundingClientRect()
    if (event.type === 'pointerdown') seekDetentRef.current = -1
    if (Number.isFinite(audio.duration)) {
      const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), detent = Math.floor(ratio * 16)
      if (detent !== seekDetentRef.current) { if (seekDetentRef.current !== -1) sound.playInteraction('detent', event.clientX); seekDetentRef.current = detent }
      audio.currentTime = ratio * audio.duration; setElapsed(audio.currentTime)
    }
  }
  return <section className="human-player-wrap" aria-label="Listen while you read">
    <div className={`human-player${playing ? ' playing' : ''}`}>
      <audio ref={audioRef} src="/audio/human-reading.mp3" preload="metadata" onLoadedMetadata={event => setDuration(event.currentTarget.duration)} onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); audioRef.current!.currentTime = 0; setElapsed(0) }} onError={() => { setError(true); setLoading(false) }} />
      <button className="human-player-button" type="button" aria-label={playing ? 'Pause the reading music' : 'Play the reading music'} aria-pressed={playing} aria-busy={loading} onClick={() => void toggle()}>
        <svg viewBox="0 0 18 18" aria-hidden="true">{playing ? <><rect x="4.6" y="3.6" width="2.9" height="10.8" rx="1.2"/><rect x="10.5" y="3.6" width="2.9" height="10.8" rx="1.2"/></> : <path d="M6.2 3.9c0-.7.8-1.2 1.4-.8l7 4.4c.6.4.6 1.2 0 1.6l-7 4.4c-.6.4-1.4 0-1.4-.8z"/>}</svg>
      </button>
      <div className="human-player-body">
        <div className="human-player-top"><span>listen while you read</span><span>{loading ? 'loading…' : 'your ears will thank you'}</span></div>
        <div ref={waveRef} className="human-player-wave" role="slider" tabIndex={0} aria-label="Seek reading music" aria-valuemin={0} aria-valuemax={100} aria-valuenow={duration ? Math.round(elapsed / duration * 100) || 0 : 0} onPointerDown={event => { dragging.current = true; event.currentTarget.setPointerCapture(event.pointerId); seek(event) }} onPointerMove={event => { if (dragging.current) seek(event) }} onPointerUp={() => { dragging.current = false }} onPointerCancel={() => { dragging.current = false }} onKeyDown={event => { if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key) || !Number.isFinite(duration)) return; event.preventDefault(); const audio = audioRef.current!; audio.currentTime = event.key === 'Home' ? 0 : event.key === 'End' ? duration : Math.max(0, Math.min(duration, audio.currentTime + (event.key === 'ArrowRight' ? 5 : -5))); setElapsed(audio.currentTime) }}>
          {bars.map((height,index) => <i key={index} className={`human-wave-bar${index < Math.round(elapsed / duration * 64) ? ' is-played' : ''}`} style={{ '--bar-height': `${height * 100}%` } as CSSProperties} aria-hidden="true" />)}
        </div>
        <div className="human-player-time"><span>{time(elapsed)}</span><span>{time(duration)}</span></div>
      </div>
    </div>
    {error && <p role="alert" className="human-player-error">The reading music could not load. Please try playing it again.</p>}
  </section>
}
