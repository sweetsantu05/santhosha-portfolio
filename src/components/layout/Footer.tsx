import { profile } from '../../data/profile'
import './Footer.css'

export default function Footer() {
  return <footer className="site-footer">
    <div><span>© {new Date().getFullYear()} Santhosha Mohananda</span><span>{profile.location}</span></div>
    <div className="footer-links"><a href={profile.github} target="_blank" rel="noreferrer">github ↗</a><a href={profile.linkedin} target="_blank" rel="noreferrer">linkedin ↗</a></div>
  </footer>
}
