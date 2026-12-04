import PostcardLink from './PostcardLink'
import './HeroArtwork.css'

export default function HeroArtwork() {
  return <section className="artwork-column" aria-label="Featured artwork">
    <div className="goldfish-stage artwork-stage">
      <picture className="goldfish-media">
        <source srcSet="/artwork/goldfish-reference-canvas.png" type="image/png" />
        <img className="goldfish-image" src="/artwork/goldfish-original.jpg" alt="A colorful painterly goldfish swimming across a blue, orange, and green background" draggable={false} />
      </picture>
      <span className="goldfish-meta">01 / 04 <i>·</i> goldfish</span>
      <PostcardLink />
    </div>
  </section>
}
