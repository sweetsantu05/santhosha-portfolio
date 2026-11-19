import { profile } from '../../data/profile'
import QuestionAnswers from './QuestionAnswers'
import './HeroIntroduction.css'

export default function HeroIntroduction() {
  return <div className="hero-introduction" data-home-reveal>
    <div className="profile-intro-row">
      <div className="profile-mark" aria-hidden="true"><svg viewBox="0 0 112 112"><rect x=".5" y=".5" width="111" height="111" rx="2"/><circle cx="56" cy="56" r="34"/><path d="M20 79c17-13 54-13 72 0M27 36c17 9 42 9 59 0"/><text x="41" y="72">s.</text></svg></div>
      <div className="profile-title-block">
        <h1 id="home-title">Santhosha Mohananda</h1>
        <p className="hero-lede"><span>{profile.title}</span> · {profile.introduction}</p>
      </div>
    </div>
    <ul className="profile-facts" aria-label="Profile details">
      <li><span>currently</span><strong>{profile.role} at {profile.employer}</strong></li>
      <li><span>location</span><strong>{profile.location}</strong></li>
      <li><span>education</span><strong>{profile.education}</strong></li>
    </ul>
    <div className="profile-action-row">
      <div className="profile-socials" aria-label="Social profiles">
        <a href={profile.github} target="_blank" rel="noreferrer">GitHub <i aria-hidden="true">↗</i></a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <i aria-hidden="true">↗</i></a>
      </div>
      <QuestionAnswers />
    </div>
  </div>
}
