import { useState } from 'react'
import PostcardLink from './PostcardLink'
import InteractivePainting from './InteractivePainting'
import { paintings } from '../../data/artwork'
import './HeroArtwork.css'

export default function HeroArtwork() {
  const [index, setIndex] = useState(2)
  const painting = paintings[index]
  const nextPainting = () => setIndex(current => (current + 1) % paintings.length)
  return <section className="artwork-column" aria-label="Featured artwork">
    <div className="goldfish-stage artwork-stage">
      <InteractivePainting key={painting.id} image={painting.image} title={painting.title} onNext={nextPainting} />
      <span className="goldfish-meta" aria-live="polite" data-reveal data-reveal-delay="0.9">{String(index + 1).padStart(2, '0')} / {String(paintings.length).padStart(2, '0')} <i>·</i> {painting.title}</span>
      <PostcardLink />
      <span className="goldfish-note" aria-hidden="true"><span>my brother drew this.</span><br />move with it.</span>
    </div>
  </section>
}
