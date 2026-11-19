import { useEffect, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, motionAllowed } from '../animations/gsap'
import HeroArtwork from '../components/home/HeroArtwork'
import HeroIntroduction from '../components/home/HeroIntroduction'
import AboutPreview from '../components/home/AboutPreview'
import ExperiencePreview from '../components/home/ExperiencePreview'
import SelectedProjects from '../components/home/SelectedProjects'
import Testimonials from '../components/home/Testimonials'
import ContactSection from '../components/home/ContactSection'
import { profile } from '../data/profile'
import './HomePage.css'

export default function HomePage() {
  const pageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.title = `${profile.name} — Software Engineer`
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    description?.setAttribute('content', 'Santhosha Mohananda is an early-career software engineer working across backend systems, frontend interfaces, and automation.')
  }, [])

  useGSAP(() => {
    if (!motionAllowed() || !pageRef.current) return
    pageRef.current.querySelectorAll<HTMLElement>('[data-home-reveal]').forEach((element) => {
      gsap.fromTo(element, { y: 14, opacity: 0.68 }, {
        y: 0, opacity: 1, duration: 0.65, ease: 'power2.out',
        scrollTrigger: { trigger: element, start: 'top 88%', once: true },
      })
    })
    pageRef.current.querySelectorAll<HTMLElement>('[data-section-reveal]').forEach((section) => {
      gsap.fromTo(section, { y: 14, opacity: 0.68 }, {
        y: 0, opacity: 1, duration: 0.65, ease: 'power2.out',
        scrollTrigger: { trigger: section, start: 'top 88%', once: true },
      })
    })
  }, { scope: pageRef })

  return <div className="home-page" ref={pageRef}>
    <section className="home-hero" aria-labelledby="home-title">
      <HeroArtwork />
      <HeroIntroduction />
    </section>
    <AboutPreview />
    <ExperiencePreview />
    <SelectedProjects />
    <Testimonials />
    <ContactSection />
  </div>
}
