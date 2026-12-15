import { useEffect } from 'react'
import EditorialPageHeading from '../components/layout/EditorialPageHeading'
import { toolkit } from '../data/aboutWork'
import ExperienceDetails from '../components/experience/ExperienceDetails'
import ProjectGallery from '../components/experience/ProjectGallery'
import SelectedProjects from '../components/home/SelectedProjects'
import './AboutWork.css'

export default function WorkPage() {
  useEffect(() => { document.title = 'Work — Santhosha Mohananda'; document.querySelector('meta[name="description"]')?.setAttribute('content', 'Software engineering experience and selected projects by Santhosha Mohananda.') }, [])
  return <article className="editorial-page work-page">
    <EditorialPageHeading title="work" intro="Software engineering across backend services, frontend interfaces, testing, and personal projects." />
    <section className="experience-section dotted-section" data-reveal><div className="section-heading"><h2>experience</h2><span>01 / completed</span></div>
      <ExperienceDetails><ProjectGallery /><SelectedProjects /></ExperienceDetails>
    </section>
    <section className="toolkit-section section-rule" data-reveal><div className="section-heading"><h2>toolkit</h2><span>tools &amp; context</span></div><div className="toolkit-list">{toolkit.map((tool) => <div className="toolkit-row" key={tool.name}><h3>{tool.name}</h3><div><p>{tool.description}</p><span>{tool.context}</span></div></div>)}</div></section>
  </article>
}
