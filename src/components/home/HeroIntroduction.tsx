import type { ReactNode } from 'react'
import { useRef, useState } from 'react'
import { profile } from '../../data/profile'
import QuestionAnswers from './QuestionAnswers'
import ProfileAvatar from './ProfileAvatar'
import BengaluruClock from './BengaluruClock'
import { gsap } from '../../animations/gsap'
import { useSound } from '../audio/SoundProvider'
import './HeroIntroduction.css'

function Icon({ kind }: { kind: 'work' | 'clock' | 'pin' | 'education' | 'email' | 'github' | 'linkedin' | 'resume' | 'instagram' }) {
  const paths: Record<typeof kind, ReactNode> = {
    work: <path d="m7 5-5 5 5 5m6-10 5 5-5 5"/>,
    clock: <><circle cx="10" cy="10" r="7"/><path d="M10 5.7v4.5l3 1.8"/></>,
    pin: <><path d="M16 8.3c0 4.5-6 9-6 9s-6-4.5-6-9a6 6 0 1 1 12 0Z"/><circle cx="10" cy="8" r="1.7"/></>,
    education: <><path d="m2.5 7 7.5-4 7.5 4-7.5 4-7.5-4Z"/><path d="M5.5 9v4.5c2.9 2.2 6.1 2.2 9 0V9m3-2v5"/></>,
    email: <><rect x="2.5" y="4" width="15" height="12" rx="1.5"/><path d="m3.5 5 7 5.5L17.5 5"/></>,
    github: <><path d="M10 2.5a7.5 7.5 0 0 0-2.4 14.6c.4.1.5-.2.5-.4v-1.5c-2 .4-2.5-.8-2.5-.8-.3-.8-.8-1-.8-1-.7-.5.1-.5.1-.5.7.1 1 .7 1 .7.6 1 1.5.7 2 .5.1-.5.3-.8.5-1-1.6-.2-3.3-.8-3.3-3.7 0-.8.3-1.4.7-1.9-.1-.2-.3-.9.1-1.9 0 0 .6-.2 2 .7a6.8 6.8 0 0 1 3.7 0c1.4-.9 2-.7 2-.7.4 1 .2 1.7.1 1.9.5.5.7 1.1.7 1.9 0 2.9-1.7 3.5-3.3 3.7.3.2.5.7.5 1.4v2.2c0 .2.1.5.5.4A7.5 7.5 0 0 0 10 2.5Z"/></>,
    linkedin: <><rect x="3" y="3" width="14" height="14" rx="2"/><path d="M6.5 8v6m0-8v.1m3 8V8h2.2c1.8 0 2.8 1 2.8 3v3m-5 0v-3c0-2 1-3 2.5-3"/></>,
    resume: <><path d="M5 2.5h7l4 4v11H5z"/><path d="M12 2.5v4h4m-8 3h4m-4 3h4m-4 3h3"/></>,
    instagram: <><rect x="3" y="3" width="14" height="14" rx="4"/><circle cx="10" cy="10" r="3.2"/><circle cx="14.6" cy="5.6" r=".7" fill="currentColor" stroke="none"/></>,
  }
  return <svg className="profile-icon" viewBox="0 0 20 20" aria-hidden="true">{paths[kind]}</svg>
}

export default function HeroIntroduction() {
  const [emailCopied, setEmailCopied] = useState(false)
  const [namePlaying, setNamePlaying] = useState(false)
  const nameRef = useRef<HTMLHeadingElement>(null)
  const nameTimeline = useRef<gsap.core.Timeline | null>(null)
  const sound = useSound()

  const playName = () => {
    if (namePlaying) {
      nameTimeline.current?.kill()
      sound.stopFluteSequence()
      if (nameRef.current) gsap.set(nameRef.current.querySelectorAll('.name-letter'), { clearProps: 'transform' })
      setNamePlaying(false)
      return
    }
    const letters = nameRef.current?.querySelectorAll<HTMLElement>('.name-letter')
    if (!letters?.length) return
    const notes = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 587.33, 523.25, 392]
    sound.pause()
    sound.playFluteSequence(notes)
    window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { message: 'a little tune for you.', expression: 'musical', priority: 4, durationMs: 2400, kind: 'pickup', target: 'profile', reactionId: 'profile.music.name' } }))
    setNamePlaying(true)
    nameTimeline.current = gsap.timeline({ onComplete: () => setNamePlaying(false) })
      .to(letters, { y: -7, rotation: (index: number) => index % 2 ? 3 : -3, duration: .12, stagger: .035, ease: 'power2.out' })
      .to(letters, { y: 0, rotation: 0, duration: .2, stagger: .026, ease: 'bounce.out' }, '+=.02')
      .to(letters, { y: -5, rotation: (index: number) => index % 2 ? -2 : 2, duration: .11, stagger: .03, ease: 'power1.out' }, '+=.03')
      .to(letters, { y: 0, rotation: 0, duration: .2, stagger: .025, ease: 'bounce.out' })
  }

  const copyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.email)
      } else {
        const field = document.createElement('textarea')
        field.value = profile.email
        field.setAttribute('readonly', '')
        field.style.position = 'fixed'
        field.style.opacity = '0'
        document.body.append(field)
        field.select()
        const copied = document.execCommand('copy')
        field.remove()
        if (!copied) throw new Error('Clipboard access is unavailable')
      }
      setEmailCopied(true)
      window.setTimeout(() => setEmailCopied(false), 1800)
    } catch {
      try {
        const field = document.createElement('textarea')
        field.value = profile.email
        field.setAttribute('readonly', '')
        field.style.position = 'fixed'
        field.style.opacity = '0'
        document.body.append(field)
        field.select()
        const copied = document.execCommand('copy')
        field.remove()
        setEmailCopied(copied)
        if (copied) window.setTimeout(() => setEmailCopied(false), 1800)
      } catch {
        setEmailCopied(false)
      }
    }
  }

  return <section className="hero-introduction" aria-label="Profile summary">
    <div className="profile-intro-row">
      <ProfileAvatar />
      <div className="profile-title-block" data-reveal data-reveal-delay="0.08">
        <div className="name-title-row"><h1 id="home-title" ref={nameRef} aria-label="santhosha mohananda"><span className="visually-hidden">santhosha mohananda</span><span className="name-letters" aria-hidden="true">{['santhosha', 'mohananda'].map((word, wordIndex) => <span className="name-word" key={word}>{wordIndex > 0 && ' '}{word.split('').map((letter, index) => <span className="name-letter" key={index}>{letter}</span>)}</span>)}</span></h1><button className={`say-name${namePlaying ? ' is-playing' : ''}`} type="button" aria-label={namePlaying ? 'stop the musical name animation' : 'play my name on a flute'} aria-pressed={namePlaying} onClick={playName}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg></button></div>
        <p className="hero-lede">software engineer with a curious mind</p>
      </div>
    </div>
    <div className="profile-facts" aria-label="Profile details" data-reveal data-reveal-delay="0.16">
      <p className="profile-fact"><Icon kind="work"/><span>software engineer</span></p>
      <p className="profile-fact"><Icon kind="clock"/><span className="visually-hidden">Bengaluru time</span><BengaluruClock/></p>
      <p className="profile-fact"><Icon kind="pin"/><span>bengaluru, india</span></p>
      <p className="profile-fact profile-email-fact"><Icon kind="email"/><a className="profile-email" href={`mailto:${profile.email}`}>{profile.email}</a><button className="copy-email-button" type="button" aria-label="Copy email address" title={emailCopied ? 'Copied' : 'Copy email address'} onClick={copyEmail}><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="6" width="10" height="11" rx="1.5"/><path d="M13 6V4.5A1.5 1.5 0 0 0 11.5 3h-7A1.5 1.5 0 0 0 3 4.5v8A1.5 1.5 0 0 0 4.5 14H7"/></svg></button><span className="visually-hidden" aria-live="polite">{emailCopied ? 'Email address copied' : ''}</span></p>
    </div>
    <div className="profile-action-row" data-reveal data-reveal-delay="0.24">
      <nav className="profile-socials" aria-label="Profile links">
        <a className="profile-pill" href={profile.linkedin} target="_blank" rel="noreferrer"><Icon kind="linkedin"/>linkedin</a>
        <a className="profile-pill" href={profile.github} target="_blank" rel="noreferrer"><Icon kind="github"/>github</a>
        <a className="profile-pill" href={profile.resume} target="_blank" rel="noreferrer" aria-label="View resume PDF in a new tab"><Icon kind="resume"/>resume</a>
        <a className="profile-pill resume-download" href={profile.resume} download="Santhosha_Mohananda_Resume.pdf" aria-label="Download resume PDF"><Icon kind="resume"/>download</a>
        <a className="profile-pill" href={profile.instagram} target="_blank" rel="noreferrer"><Icon kind="instagram"/>instagram</a>
        <QuestionAnswers />
      </nav>
    </div>
  </section>
}
