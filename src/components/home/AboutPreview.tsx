import { Link } from 'react-router-dom'
import { profile } from '../../data/profile'

export default function AboutPreview() {
  return <section className="home-section about-preview" aria-labelledby="about-preview-title" data-section-reveal>
    <div className="home-section-heading"><span className="home-eyebrow">02 / about</span><h2 id="about-preview-title">Thoughtful<br />by practice.</h2></div>
    <div className="home-section-content">
      <p className="section-intro">{profile.aboutPreview}</p>
      <p className="preview-supporting">My work has moved between application development, backend services, frontend interfaces, and automation. I like understanding how the whole system behaves.</p>
      <Link className="home-text-link" to="/about">a little more about me <span aria-hidden="true">↗</span></Link>
    </div>
  </section>
}
