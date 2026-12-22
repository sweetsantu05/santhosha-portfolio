import { useState } from 'react'
import { Link } from 'react-router-dom'
import { profile } from '../../data/profile'
import { contactStamps } from '../../data/artwork'
import { useSoundActions } from '../audio/SoundProvider'
import PostageStamp from '../postcards/PostageStamp'
import './ContactSection.css'

export default function ContactSection() {
  const [copyState, setCopyState] = useState('')
  const sound = useSoundActions()
  async function copyEmail() {
    try { await navigator.clipboard.writeText(profile.email); setCopyState('copied'); sound.playInteraction('success') }
    catch { setCopyState('select and copy the email address') }
  }
  return <section className="home-contact" aria-labelledby="contact-title">
    <div className="home-contact-copy" data-reveal><h2 id="contact-title">say hi</h2><p>I’m glad to meet thoughtful people working on useful things.</p></div>
    <div className="contact-email-row" data-reveal data-reveal-delay="0.08"><a className="home-contact-email" href={`mailto:${profile.email}`}>{profile.email}</a><button className={`contact-copy${copyState === 'copied' ? ' is-copied' : ''}`} type="button" data-interaction-audio="owned" aria-label={copyState === 'copied' ? 'Email copied' : 'Copy email address'} title={copyState === 'copied' ? 'copied' : 'copy email'} onClick={() => void copyEmail()}><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="6" width="9" height="11" rx="1.5"/><path d="M12.5 3H5.8A1.8 1.8 0 0 0 4 4.8v8.7"/></svg><span className="copy-check" aria-hidden="true">✓</span></button><span className="contact-copy-status" role="status" aria-live="polite">{copyState === 'copied' ? 'copied' : copyState}</span></div>
    <p className="contact-stamp-note">or pick a stamp, and send me a postcard. sign it if you like.</p>
    <div className="contact-stamps" aria-label="Choose a postcard stamp">{contactStamps.map((stamp, index) => <Link key={stamp.id} to={`/postcards?stamp=${stamp.id}`} aria-label={`Write a postcard with the ${stamp.label}`} className="contact-stamp" data-interaction-audio="owned" data-reveal data-reveal-opacity data-reveal-delay={String(.14 + index * .08)} onClick={() => sound.playInteraction('flip')}><PostageStamp image={stamp.image} label={stamp.label} size="home" rotation={stamp.rotation} /></Link>)}</div>
    <div className="home-contact-links"><a href={profile.linkedin} target="_blank" rel="noreferrer">connect on LinkedIn <span aria-hidden="true">↗</span></a><a href={profile.github} target="_blank" rel="noreferrer">find me on GitHub <span aria-hidden="true">↗</span></a><Link to="/human">meet the human <span aria-hidden="true">↗</span></Link></div>
  </section>
}
