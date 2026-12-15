import { useState } from 'react'
import PostcardLink from './PostcardLink'
import InteractivePainting from './InteractivePainting'
import { paintings } from '../../data/artwork'
import './HeroArtwork.css'

export default function HeroArtwork() {
  const [index, setIndex] = useState(2)
  const painting = paintings[index]
  return <section className="artwork-column" aria-label="Featured artwork">
    <div className="goldfish-stage artwork-stage">
      <InteractivePainting index={index} onPaintingChange={setIndex} />
      <span className="goldfish-meta" aria-live="polite" data-reveal data-reveal-delay="0.9">{String(index + 1).padStart(2, '0')} / {String(paintings.length).padStart(2, '0')} <i>·</i> <span>{painting.title}</span></span>
      <PostcardLink />
    </div>
    <span className="goldfish-note" aria-hidden="true">a little artwork.<br />go on, ruffle it.<svg viewBox="0 0 48 30"><path d="M44 4 C34 6 20 12 8 24"/><path d="M8 14 L7 25 L17 23"/></svg></span>
  </section>
}
