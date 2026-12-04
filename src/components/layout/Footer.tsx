import { profile } from '../../data/profile'
import { HapticsControl } from '../audio/AudioControls'
import MusicPlayer from '../audio/MusicPlayer'
import './Footer.css'

export default function Footer() {
  return <footer className="site-footer">
    <p className="footer-note">done for the day? go do something fun :)</p>
    <div className="footer-main">
      <div className="footer-place"><span>© {new Date().getFullYear()} Santhosha Mohananda</span><span>{profile.location}</span></div>
      <nav className="footer-links" aria-label="Footer links"><a href={profile.github} target="_blank" rel="noreferrer">github</a><a href={profile.linkedin} target="_blank" rel="noreferrer">linkedin</a><a href="/human">the human side</a></nav>
    </div>
    <div className="footer-controls" aria-label="Preferences"><MusicPlayer/><HapticsControl/></div>
    <p className="sound-credit"><a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1300010" target="_blank" rel="noreferrer">“Local Forecast” by Kevin MacLeod (incompetech.com)</a>, used under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>.</p>
  </footer>
}