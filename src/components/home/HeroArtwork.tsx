import PostcardLink from './PostcardLink'
import InteractiveGoldfish from './InteractiveGoldfish'
import './HeroArtwork.css'

export default function HeroArtwork() {
  return <section className="artwork-column" aria-label="Featured artwork">
    <div className="goldfish-stage artwork-stage">
      <InteractiveGoldfish />
      <span className="goldfish-meta">01 / 01 <i>·</i> goldfish</span>
      <PostcardLink />
      <span className="goldfish-note" aria-hidden="true"><span>my brother drew this.</span><br />move with it.</span>
    </div>
  </section>
}
