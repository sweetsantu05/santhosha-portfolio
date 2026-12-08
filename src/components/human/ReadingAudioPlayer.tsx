import { useSound } from '../audio/SoundProvider'

function timeLabel(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
}

export default function ReadingAudioPlayer() {
  const sound = useSound()
  const total = sound.duration
  return <section className="human-player-wrap" aria-label="Listen while you read">
    <div className="human-player">
      <button className="human-player-button" type="button" onClick={() => sound.playing ? sound.pause() : void sound.play()} aria-label={sound.playing ? 'Pause Local Forecast' : sound.loading ? 'Loading Local Forecast' : 'Play Local Forecast'} aria-pressed={sound.playing} aria-busy={sound.loading} disabled={sound.loading}>
        {sound.loading ? <span className="player-loading" aria-hidden="true">…</span> : sound.playing
          ? <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M5 4h3v10H5zm5 0h3v10h-3z" fill="currentColor"/></svg>
          : <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M5 3.6c0-.7.8-1.1 1.4-.7l7.3 4.5c.6.4.6 1.2 0 1.6l-7.3 4.5c-.6.4-1.4 0-1.4-.7z" fill="currentColor"/></svg>}
      </button>
      <div className="human-player-body">
        <div className="human-player-top"><span>listen while you read</span><span>{sound.error ? 'audio unavailable' : 'Local Forecast · Kevin MacLeod'}</span></div>
        <input className="human-player-seek" aria-label="Seek through Local Forecast" type="range" min="0" max={total || 1} step="0.1" value={Math.min(sound.currentTime, total || 1)} disabled={!total || sound.error} onChange={(event) => sound.seek(Number(event.currentTarget.value))} style={{ '--player-progress': `${total ? (sound.currentTime / total) * 100 : 0}%` } as React.CSSProperties} />
        <div className="human-player-time"><span aria-live="off">{timeLabel(sound.currentTime)}</span><span>{total ? timeLabel(total) : '–:––'}</span></div>
        <span className="visually-hidden" aria-live="polite">{sound.error ? 'Audio could not be played.' : sound.loading ? 'Audio is loading.' : ''}</span>
      </div>
    </div>
  </section>
}
