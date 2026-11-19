import { Link } from 'react-router-dom'
import { experience } from '../../data/experience'
import './Previews.css'

export default function ExperiencePreview() {
  return <section className="home-section experience-preview" aria-labelledby="experience-title" data-section-reveal>
    <div className="home-section-heading"><h2 id="experience-title">experience</h2></div>
    <div className="home-section-content">
      <div className="experience-list">
        {experience.map((item) => <article className="experience-entry" key={`${item.company}-${item.title}`}>
          <div className="experience-heading"><h3>{item.company}</h3><span>{item.location}</span></div>
          <div className="experience-role"><p>{item.title}</p>{item.period && <span>{item.period}</span>}</div>
          <p className="experience-summary">{item.summary}</p>
        </article>)}
      </div>
      <Link className="home-text-link" to="/work">more about my work <span aria-hidden="true">↗</span></Link>
    </div>
  </section>
}
