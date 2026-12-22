import { useSoundActions, useSoundState } from './SoundProvider'
import './MusicPlayer.css'

export default function MusicPlayer() {
  const { playing, volume } = useSoundState()
  const sound = useSoundActions()
  const label = playing ? 'Pause cassette music' : 'Play cassette music'
  return <section className="cassette-player" aria-label="Cassette music player">
    <div className={`cassette-face${playing ? ' is-playing' : ''}`} aria-hidden="true">
      <span className="cassette-reel"/><span className="cassette-reel"/><span className="cassette-window"/><span className="cassette-spool"/>
    </div>
    <div className="cassette-details"><span className="cassette-label">cassette song</span><span>Local Forecast · Kevin MacLeod</span></div>
    <button className="cassette-play" type="button" onClick={() => playing ? sound.pause() : void sound.play()} aria-label={label} aria-pressed={playing}>
      {playing ? 'Ⅱ' : '▶'}<span>{playing ? 'pause' : 'play'}</span>
    </button>
    <label className="cassette-volume"><span className="visually-hidden">Music volume</span><input type="range" min="0" max="1" step=".05" value={volume} onChange={(event) => sound.setVolume(Number(event.currentTarget.value))} /></label>
  </section>
}
