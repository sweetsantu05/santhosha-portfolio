import { Link } from 'react-router-dom'
import './Pages.css'

export default function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return <article className="placeholder-page"><div className="breadcrumb"><Link to="/">home</Link><span>/</span>{title.toLowerCase()}</div><p className="eyebrow">santhosha / portfolio</p><h1>{title}</h1><p className="placeholder-description">{description}</p><div className="placeholder-note"><span>in progress</span><p>This page is a deliberate starting point for the next phase. Content will be added from verified experience and project details.</p></div></article>
}
