import { Link } from 'react-router-dom'
import PostageStamp from '../postcards/PostageStamp'
import './PostcardLink.css'
export default function PostcardLink() {
  return <div className="postcard-entry">
    <Link className="postcard-trigger" to="/postcards" aria-label="Send Santhosha a postcard" data-reveal data-reveal-delay="1">
      <span className="postcard-tooltip" aria-hidden="true">send me a postcard</span>
      <PostageStamp image="/artwork/art-08.jpg" label="Postage stamp showing original artwork" size="home" rotation="4deg" className="home-postcard-stamp" aria-hidden="true" />
    </Link>
  </div>
}
