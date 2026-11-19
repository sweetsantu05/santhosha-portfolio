import { NavLink } from 'react-router-dom'
import './Navigation.css'

const links = [
  { to: '/about', label: 'about' },
  { to: '/work', label: 'work' },
  { to: '/case-studies', label: 'case studies' },
  { to: '/human', label: 'human' },
]

export default function Navigation() {
  return <header className="site-header">
    <NavLink className="identity" to="/" aria-label="Santhosha Mohananda, home">s.</NavLink>
    <nav className="primary-nav" aria-label="Main navigation">
      {links.map(({ to, label }) => <NavLink key={to} to={to} end className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}>
        {label}<span className="nav-mark" aria-hidden="true">↗</span>
      </NavLink>)}
    </nav>
  </header>
}
