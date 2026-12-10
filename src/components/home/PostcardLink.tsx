import { Link } from 'react-router-dom'
import './PostcardLink.css'

export default function PostcardLink() {
  return <div className="postcard-entry">
    <Link className="postcard-trigger" to="/postcards" aria-label="Send Santhosha a postcard" data-reveal data-reveal-delay="1">
      <span>send me a postcard</span>
      <svg className="postcard-stamp" viewBox="0 0 48 60" aria-hidden="true">
        <defs><clipPath id="postcard-stamp-window"><path d="M6 7h36v46H6z" /></clipPath></defs>
        <path className="stamp-paper" d="M2 2h44v56H2z" />
        <image className="stamp-artwork" href="/artwork/art-08.jpg" x="6" y="7" width="36" height="46" preserveAspectRatio="xMidYMid slice" clipPath="url(#postcard-stamp-window)" />
        <path className="stamp-frame" d="M6 6h36v48H6z" />
      </svg>
    </Link>
  </div>
}
