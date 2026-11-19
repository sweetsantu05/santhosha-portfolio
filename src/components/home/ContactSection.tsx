import { Link } from 'react-router-dom'
import { profile } from '../../data/profile'
import './ContactSection.css'

export default function ContactSection() {
  return <section className="home-contact" aria-labelledby="contact-title" data-section-reveal>
    <div className="home-contact-copy"><h2 id="contact-title">say hi</h2><p>I’m glad to meet thoughtful people working on useful things.</p></div>
    <div className="home-contact-links"><a href={profile.linkedin} target="_blank" rel="noreferrer">connect on LinkedIn <span aria-hidden="true">↗</span></a><a href={profile.github} target="_blank" rel="noreferrer">find me on GitHub <span aria-hidden="true">↗</span></a><Link to="/human">meet the human <span aria-hidden="true">↗</span></Link></div>
  </section>
}
