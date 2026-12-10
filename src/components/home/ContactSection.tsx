import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { profile } from '../../data/profile'
import { contactStamps } from '../../data/artwork'
import './ContactSection.css'

export default function ContactSection() {
  const [copyState, setCopyState] = useState('')
  async function copyEmail() {
    try { await navigator.clipboard.writeText(profile.email); setCopyState('copied') }
    catch { setCopyState('select and copy the email address') }
  }
  return <section className="home-contact" aria-labelledby="contact-title">
    <div className="home-contact-copy" data-reveal><h2 id="contact-title">say hi</h2><p>I’m glad to meet thoughtful people working on useful things.</p></div>
    <div className="contact-email-row" data-reveal data-reveal-delay="0.08"><a className="home-contact-email" href={`mailto:${profile.email}`}>{profile.email}</a><button className="contact-copy" type="button" onClick={() => void copyEmail()}>copy email</button><span role="status" aria-live="polite">{copyState}</span></div>
    <p className="contact-stamp-note">or pick a stamp, and send me a postcard. sign it if you like.</p>
    <div className="contact-stamps" aria-label="Choose a postcard stamp">{contactStamps.map((stamp, index) => <Link key={stamp.id} to={`/postcards?stamp=${stamp.id}`} aria-label={`Write a postcard with the ${stamp.label}`} style={{ '--stamp-rotation': stamp.rotation } as CSSProperties} className="contact-stamp" data-reveal data-reveal-opacity data-reveal-delay={String(.14 + index * .08)}><img src={stamp.image} alt="" loading="lazy" /><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span></Link>)}</div>
    <div className="home-contact-links"><a href={profile.linkedin} target="_blank" rel="noreferrer">connect on LinkedIn <span aria-hidden="true">↗</span></a><a href={profile.github} target="_blank" rel="noreferrer">find me on GitHub <span aria-hidden="true">↗</span></a><Link to="/human">meet the human <span aria-hidden="true">↗</span></Link></div>
  </section>
}
