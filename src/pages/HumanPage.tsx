import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import ReadingAudioPlayer from '../components/human/ReadingAudioPlayer'
import ArtworkGallery from '../components/human/ArtworkGallery'
import { allHumanPaintings } from '../data/humanGallery'
import { humanEssay, humanReadingMinutes, humanWordCount } from '../data/human'
import './HumanPage.css'

export default function HumanPage() {
  useEffect(() => {
    document.title = 'Human — Santhosha Mohananda'
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'A personal essay by Santhosha Mohananda about learning, consistency, and still figuring things out.')
  }, [])

  return <div className="human-page">
    <header className="human-essay-header" data-reveal>
      <span className="human-category">{humanEssay.category}</span>
      <h1>{humanEssay.title}</h1>
      <p className="human-byline"><span>{humanEssay.author.toLowerCase()}</span><span aria-hidden="true">/</span><time dateTime="2026-12-08">{humanEssay.published}</time><span aria-hidden="true">/</span><span>{humanWordCount} words</span><span aria-hidden="true">/</span><span>{humanReadingMinutes} min read</span></p>
    </header>
    <ReadingAudioPlayer />
    <article className="human-essay" data-reveal>
      {humanEssay.paragraphs.map((part, index) => 'quote' in part
        ? <blockquote className="human-pull-quote" key={index}>{part.quote}</blockquote>
        : <p className={'type' in part && part.type === 'greeting' ? 'human-greeting' : undefined} key={index}>{part.text}</p>)}
      <p className="human-signoff">— santhosha</p>
    </article>
    <ArtworkGallery items={allHumanPaintings} />
    <nav className="human-closing" aria-label="Continue exploring"><Link to="/">see what i build <span aria-hidden="true">↗</span></Link></nav>
  </div>
}
