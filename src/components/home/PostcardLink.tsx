import { useState } from 'react'
import { Link } from 'react-router-dom'
import './PostcardLink.css'

export default function PostcardLink() {
  const [isOpen, setIsOpen] = useState(false)
  return <div className="postcard-entry">
    <button className="postcard-trigger" type="button" aria-expanded={isOpen} aria-controls="postcard-note" onClick={() => setIsOpen((open) => !open)}>
      <span>send me a postcard</span><span aria-hidden="true">↗</span>
    </button>
    <div className={`postcard-note${isOpen ? ' is-open' : ''}`} id="postcard-note" aria-hidden={!isOpen}>
      <p>The postcard idea is still taking shape. In the meantime, say hello on <a href="https://www.linkedin.com/in/santhosha-mohananda-1a1717241/" target="_blank" rel="noreferrer">LinkedIn ↗</a> or explore the <Link to="/human">human page</Link>.</p>
    </div>
  </div>
}
