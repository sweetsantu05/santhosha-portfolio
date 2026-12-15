import { Link } from 'react-router-dom'
import ExperienceDetails from '../experience/ExperienceDetails'
import ProjectGallery from '../experience/ProjectGallery'
import SelectedProjects from './SelectedProjects'
import './Previews.css'

export default function ExperiencePreview() {
  return <section className="home-section experience-preview" aria-labelledby="experience-title">
    <div className="home-section-heading"><h2 id="experience-title">experience</h2></div>
    <div className="home-section-content">
      <ExperienceDetails><ProjectGallery /><SelectedProjects /></ExperienceDetails>
      <Link className="home-text-link" to="/work">more about my work <span aria-hidden="true">↗</span></Link>
    </div>
  </section>
}
