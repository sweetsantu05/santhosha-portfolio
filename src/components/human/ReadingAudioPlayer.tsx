import { useMemo } from 'react'

function waveform() {
  return Array.from({ length: 64 }, (_, index) => {
    const x = index / 64
    const raw = .28 + .22 * Math.sin(17.3 * x) * Math.sin(5.1 * x + 1) + .18 * Math.sin(41.7 * x + 2) * Math.sin(3.3 * x)
    return Math.max(.12, Math.min(.9, raw + .18))
  })
}

export default function ReadingAudioPlayer() {
  const bars = useMemo(waveform, [])
  return <section className="human-player-wrap" aria-label="Listen while you read">
    <div className="human-player" data-audio-unavailable="true">
      <button className="human-player-button" type="button" aria-label="Original reference audio is unavailable" disabled>
        <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M5 3.6c0-.7.8-1.1 1.4-.7l7.3 4.5c.6.4.6 1.2 0 1.6l-7.3 4.5c-.6.4-1.4 0-1.4-.7z" fill="currentColor" /></svg>
      </button>
      <div className="human-player-body">
        <div className="human-player-top"><span>listen while you read</span><span>your ears will thank you</span></div>
        <div className="human-player-wave is-unavailable" role="img" aria-label="Original audio waveform; playback unavailable">
          {bars.map((height, index) => <i key={index} className="human-wave-bar" style={{ '--bar-height': `${height * 100}%` } as React.CSSProperties} aria-hidden="true" />)}
        </div>
        <div className="human-player-time"><span>0:00</span><span>–:––</span></div>
      </div>
    </div>
    <p className="human-player-attribution">The reference track was not reused because its redistribution license could not be verified.</p>
  </section>
}
