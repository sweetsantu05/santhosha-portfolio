import { useState } from 'react'
import { Link } from 'react-router-dom'
import './PostcardLink.css'

export default function PostcardLink() {
  const [isOpen, setIsOpen] = useState(false)
  return <div className="postcard-entry">
    <button className="postcard-trigger" type="button" aria-expanded={isOpen} aria-controls="postcard-note" onClick={() => setIsOpen((open) => !open)} aria-label="Send Santhosha a postcard">
      <span>send me a postcard</span>
      <svg className="postcard-stamp" viewBox="0 0 48 60" aria-hidden="true">
        <defs><clipPath id="postcard-stamp-window"><path d="M6 7h36v46H6z" /></clipPath></defs>
        <path className="stamp-paper" d="M2 2h44v56H2z" />
        <image className="stamp-artwork" href="/artwork/art-08.jpg" x="6" y="7" width="36" height="46" preserveAspectRatio="xMidYMid slice" clipPath="url(#postcard-stamp-window)" />
        <path className="stamp-frame" d="M6 6h36v48H6z" />
      </svg>
    </button>
    <div className={`postcard-note${isOpen ? ' is-open' : ''}`} id="postcard-note" aria-hidden={!isOpen}>
      <p>Send a note on <a href="https://www.linkedin.com/in/santhosha-mohananda-1a1717241/" target="_blank" rel="noreferrer">LinkedIn</a>, or explore the <Link to="/human">human page</Link>.</p>
    </div>
  </div>
}
