import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import EditorialPageHeading from '../components/layout/EditorialPageHeading'
import SectionDivider from '../components/layout/SectionDivider'
import { aboutNarrative, educationNarrative, rightNow } from '../data/aboutWork'
import { profile } from '../data/profile'
import TestimonialsCarousel from '../components/home/TestimonialsCarousel'
import './AboutWork.css'

export default function AboutPage() {
  const monthAndYear = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date()).toLowerCase()
  useEffect(() => { document.title = 'About — Santhosha Mohananda'; document.querySelector('meta[name="description"]')?.setAttribute('content', 'About Santhosha Mohananda, a software engineer based in Bengaluru, India.') }, [])
  return <article className="editorial-page about-page">
    <EditorialPageHeading title="about" portrait />
    <SectionDivider />
    <section className="about-story dotted-section" aria-label="A little about me" data-reveal>{aboutNarrative.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</section>
    <SectionDivider />
    <TestimonialsCarousel id="about-testimonials" />
    <section className="right-now section-rule" data-reveal><div className="section-heading"><h2>right now</h2><span>{monthAndYear}</span></div><div className="right-now-list">{rightNow.map((item) => <div className="right-now-row" key={item.label}><span className="row-label">{item.label}</span><p>{item.description}</p></div>)}</div></section>
    <SectionDivider />
    <section className="education section-rule" data-reveal><h2>education</h2><div className="education-row"><span className="row-label">{profile.educationYear}</span><div><p>{profile.educationDegree}</p><span className="muted-copy">completed · {profile.educationYear}</span></div></div><p className="education-description">{educationNarrative}</p></section>
    <div className="about-closing dotted-section"><p>that's me, mostly.</p><Link to="/human">the rest is on the human page <span aria-hidden="true">↗</span></Link></div>
  </article>
}
