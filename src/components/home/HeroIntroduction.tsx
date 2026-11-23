import { profile } from '../../data/profile'
import QuestionAnswers from './QuestionAnswers'
import ProfileAvatar from './ProfileAvatar'
import './HeroIntroduction.css'

export default function HeroIntroduction() {
  return <div className="hero-introduction" data-home-reveal>
    <div className="profile-intro-row">
      <ProfileAvatar />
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
