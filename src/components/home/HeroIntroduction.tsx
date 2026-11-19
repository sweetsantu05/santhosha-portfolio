import { profile } from '../../data/profile'
import './HeroIntroduction.css'

export default function HeroIntroduction() {
  return <div className="hero-introduction" data-home-reveal>
    <p className="home-eyebrow">{profile.title} <span>·</span> {profile.location}</p>
    <h1 id="home-title">Santhosha<br /><em>Mohananda</em></h1>
    <p className="hero-lede">{profile.introduction}</p>
    <ul className="profile-facts" aria-label="Profile details">
      <li><span>currently</span><strong>{profile.role}<br />{profile.employer}</strong></li>
      <li><span>education</span><strong>{profile.education}</strong></li>
      <li><span>elsewhere</span><strong><a href={profile.github} target="_blank" rel="noreferrer">GitHub <i aria-hidden="true">↗</i></a><a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <i aria-hidden="true">↗</i></a></strong></li>
    </ul>
  </div>
}
