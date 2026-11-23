import { profile } from '../../data/profile'
import './Footer.css'

export default function Footer() {
  return <footer className="site-footer">
    <div><span>© {new Date().getFullYear()} Santhosha Mohananda</span><span>{profile.location}</span></div>
    <div className="footer-links"><a href={profile.github} target="_blank" rel="noreferrer">github ↗</a><a href={profile.linkedin} target="_blank" rel="noreferrer">linkedin ↗</a></div>
    <p className="sound-credit">Music credit: <a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1300010" target="_blank" rel="noreferrer">“Local Forecast” by Kevin MacLeod</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. No audio file is installed yet.</p>
  </footer>
}
