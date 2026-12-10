import { Link } from 'react-router-dom'
import { experience } from '../../data/experience'
import './Previews.css'

export default function ExperiencePreview() {
  return <section className="home-section experience-preview" aria-labelledby="experience-title">
    <div className="home-section-heading"><h2 id="experience-title">experience</h2></div>
    <div className="home-section-content">
      <div className="experience-list" data-reveal>
        {experience.map((item) => <article className="experience-entry" key={`${item.company}-${item.title}`}>
          <div className="experience-company-row"><span className="wise-work-mark" aria-label="W monogram">W</span><div className="experience-company-copy"><div className="experience-company-name"><h3>{item.company}</h3><span className="experience-status">completed</span></div><p>{item.title}</p></div><div className="experience-meta"><span>{item.location}</span>{item.period && <span>{item.period}</span>}</div></div>
          <p className="experience-summary">{item.summary}</p>
        </article>)}
      </div>
      <Link className="home-text-link" to="/work">more about my work <span aria-hidden="true">↗</span></Link>
    </div>
  </section>
}
