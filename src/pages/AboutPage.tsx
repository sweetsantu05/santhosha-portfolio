import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import EditorialPageHeading from '../components/layout/EditorialPageHeading'
import { aboutNarrative, rightNow } from '../data/aboutWork'
import { profile } from '../data/profile'
import './AboutWork.css'

export default function AboutPage() {
  useEffect(() => { document.title = 'About — Santhosha Mohananda'; document.querySelector('meta[name="description"]')?.setAttribute('content', 'About Santhosha Mohananda, a software engineer based in Bengaluru, India.') }, [])
  return <article className="editorial-page about-page">
    <EditorialPageHeading title="about" portrait />
    <section className="about-story dotted-section" aria-label="A little about me" data-reveal>{aboutNarrative.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</section>
    <section className="about-contact section-rule" data-reveal><h2>say hello</h2><div className="contact-row"><span>email</span><button className="copy-email" onClick={() => void navigator.clipboard?.writeText(profile.email).then(() => { const status = document.getElementById('copy-status'); if (status) status.textContent = 'copied' })}>{profile.email}<span aria-hidden="true"> ↗</span></button><span className="copy-hint" id="copy-status" aria-live="polite">click to copy</span></div><p className="contact-note">I’m open to full-time software engineering opportunities.</p></section>
    <section className="right-now section-rule" data-reveal><div className="section-heading"><h2>right now</h2><span>2026 / 12</span></div><div className="right-now-list">{rightNow.map((item) => <div className="right-now-row" key={item.label}><span className="row-label">{item.label}</span><p>{item.description}</p></div>)}</div></section>
    <section className="education section-rule" data-reveal><h2>education</h2><div className="education-row"><span className="row-label">2024</span><div><p>Master of Computer Applications</p><span className="muted-copy">completed · December 2024</span></div></div></section>
    <div className="human-link"><Link to="/human">the rest is on the human page <span aria-hidden="true">↗</span></Link></div>
  </article>
}
