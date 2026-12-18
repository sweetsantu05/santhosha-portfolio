import { useRef, useState, type KeyboardEvent, type TouchEvent } from 'react'
import { visibleTestimonials } from '../../data/testimonials'
import './TestimonialsCarousel.css'

export default function TestimonialsCarousel({ id = 'testimonials' }: { id?: string }) {
  const entries = visibleTestimonials()
  const [index, setIndex] = useState(0)
  const startX = useRef<number | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const active = entries[index]

  if (!active) return null
  const choose = (next: number) => setIndex((next + entries.length) % entries.length)
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); choose(index + 1) }
    if (event.key === 'ArrowLeft') { event.preventDefault(); choose(index - 1) }
  }
  const onTouchStart = (event: TouchEvent<HTMLElement>) => { startX.current = event.changedTouches[0]?.clientX ?? null }
  const onTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = startX.current
    const end = event.changedTouches[0]?.clientX
    startX.current = null
    if (start === null || end === undefined || Math.abs(end - start) < 44) return
    choose(index + (end < start ? 1 : -1))
  }

  return <section
    ref={sectionRef}
    className={`testimonial-carousel${id === 'home-testimonials' ? ' testimonial-carousel-home' : ''}`}
    aria-labelledby={`${id}-title`}
    aria-roledescription="carousel"
    tabIndex={0}
    onKeyDown={onKeyDown}
    onTouchStart={onTouchStart}
    onTouchEnd={onTouchEnd}
  >
    <header className="testimonial-carousel-heading">
      <h2 id={`${id}-title`}>what people say</h2>
      <span className="testimonial-count" aria-live="polite">{index + 1} <i>/</i> {entries.length}</span>
    </header>
    {import.meta.env.DEV && entries.some(entry => !entry.verified) && <p className="testimonial-preview-note">development preview · sample text, not real recommendations</p>}
    <div className="testimonial-slide" key={`${active.quote}-${index}`} aria-live="polite" aria-atomic="true">
      <span className="testimonial-quote-mark" aria-hidden="true">“</span>
      <blockquote>{active.quote}</blockquote>
    </div>
    <nav className="testimonial-pagination" aria-label="Choose a testimonial">
      {entries.map((entry, itemIndex) => <button
        key={entry.quote}
        type="button"
        className={`testimonial-dot${itemIndex === index ? ' is-active' : ''}`}
        title={`Show testimonial ${itemIndex + 1}`}
        aria-label={`Show testimonial ${itemIndex + 1} of ${entries.length}`}
        aria-current={itemIndex === index ? 'true' : undefined}
        onClick={() => choose(itemIndex)}
      />)}
    </nav>
    <span className="visually-hidden">Use left and right arrow keys to change testimonials.</span>
  </section>
}
