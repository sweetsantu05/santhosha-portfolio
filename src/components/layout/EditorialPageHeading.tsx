import { Link } from 'react-router-dom'
import ProfileAvatar from '../home/ProfileAvatar'

type Props = { title: string; intro?: string; portrait?: boolean }

export default function EditorialPageHeading({ title, intro, portrait = false }: Props) {
  return <header className={`editorial-heading${portrait ? ' has-portrait' : ''}`}>
    <div className="editorial-breadcrumb"><Link to="/">home</Link><span>/</span><span>{title}</span></div>
    <div className="editorial-title-row"><h1>{title}</h1>{portrait && <div className="editorial-portrait"><ProfileAvatar variant="editorial" /></div>}</div>
    {intro && <p className="editorial-intro">{intro}</p>}
  </header>
}
