import { testimonials } from '../../data/testimonials'

export default function Testimonials() {
  if (testimonials.length === 0) return null
  return <section className="home-section testimonials-preview" aria-labelledby="testimonials-title" data-section-reveal>
    <div className="home-section-heading"><span className="home-eyebrow">05 / kind words</span><h2 id="testimonials-title">What people<br />say.</h2></div>
    <div className="home-section-content testimonial-list">
      {testimonials.map((testimonial) => <figure className="testimonial" key={`${testimonial.name}-${testimonial.quote}`}>
        <blockquote>{testimonial.quote}</blockquote><figcaption>{testimonial.name}<span>{testimonial.role}</span></figcaption>
      </figure>)}
    </div>
  </section>
}
