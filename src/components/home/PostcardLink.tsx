import { Link } from 'react-router-dom'
import './PostcardLink.css'
export default function PostcardLink() {
  return <div className="postcard-entry">
    <svg width="0" height="0" aria-hidden="true" className="stamp-filter"><defs><filter id="postcard-stamp-matte" colorInterpolationFilters="sRGB"><feColorMatrix type="saturate" values="1.12"/><feComponentTransfer><feFuncR type="linear" slope="0.95" intercept="0.035"/><feFuncG type="linear" slope="0.95" intercept="0.035"/><feFuncB type="linear" slope="0.94" intercept="0.03"/></feComponentTransfer></filter></defs></svg>
    <Link className="postcard-trigger" to="/postcards" aria-label="Send Santhosha a postcard" data-reveal data-reveal-delay="1">
      <span className="postcard-tooltip" aria-hidden="true">send me a postcard</span>
      <span className="postcard-stamp" aria-hidden="true"><span className="stamp-paper"><span className="stamp-picture"><img src="/artwork/art-08.jpg" alt="" draggable={false}/></span></span></span>
    </Link>
  </div>
}
