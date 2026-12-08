import { Link } from 'react-router-dom'
import { projects } from '../../data/projects'

export default function SelectedProjects() {
  return <section className="home-section projects-preview" aria-labelledby="projects-title">
    <div className="home-section-heading"><h2 id="projects-title">case studies</h2></div>
    <div className="home-section-content">
      <div className="project-list">
        {projects.map((project, index) => <article className="project-entry" key={project.title} data-reveal data-reveal-delay={String(index * .08)}>
          <div className="project-art" aria-hidden="true"><span>{project.mark}</span><i /> <small>{project.category}</small></div>
          <span className="project-category">{project.category}</span>
          <h3><Link to={project.path}>{project.title}<span aria-hidden="true">↗</span></Link></h3>
          <p>{project.summary}</p>
          {project.technologies.length > 0 && <ul className="project-tech" aria-label={`Technologies used for ${project.title}`}>{project.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul>}
          {project.github && <a className="project-github" href={project.github} target="_blank" rel="noreferrer">source on GitHub ↗</a>}
        </article>)}
      </div>
      <Link className="home-text-link" to="/case-studies">all case studies <span aria-hidden="true">↗</span></Link>
    </div>
  </section>
}
