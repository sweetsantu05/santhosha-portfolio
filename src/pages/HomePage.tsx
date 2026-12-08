import { useEffect } from 'react'
import HeroArtwork from '../components/home/HeroArtwork'
import HeroIntroduction from '../components/home/HeroIntroduction'
import AboutPreview from '../components/home/AboutPreview'
import ExperiencePreview from '../components/home/ExperiencePreview'
import SelectedProjects from '../components/home/SelectedProjects'
import Testimonials from '../components/home/Testimonials'
import ContactSection from '../components/home/ContactSection'
import SectionDivider from '../components/layout/SectionDivider'
import { profile } from '../data/profile'
import './HomePage.css'

export default function HomePage() {
  useEffect(() => {
    document.title = `${profile.name} — Software Engineer`
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    description?.setAttribute('content', 'Santhosha Mohananda is an early-career software engineer working across backend systems, frontend interfaces, and automation.')
  }, [])

  return <div className="home-page">
    <section className="home-hero" aria-labelledby="home-title">
      <HeroArtwork />
      <HeroIntroduction />
    </section>
    <AboutPreview />
    <SectionDivider />
    <ExperiencePreview />
    <SectionDivider />
    <SelectedProjects />
    <SectionDivider />
    <Testimonials />
    <SectionDivider />
    <ContactSection />
  </div>
}
