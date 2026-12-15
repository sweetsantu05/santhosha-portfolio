import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import AudioControls from '../audio/AudioControls'
import { ThemeControl } from '../audio/AudioControls'
import './Navigation.css'

const links = [
  { to: '/about', label: 'about' },
  { to: '/work', label: 'work' },
  { to: '/case-studies', label: 'case studies' },
  { to: '/human', label: 'human.' },
]

export default function Navigation() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [readingProgress, setReadingProgress] = useState(0)
  useEffect(() => {
    if (pathname !== '/human') { setReadingProgress(0); return }
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const end = document.documentElement.scrollHeight - window.innerHeight
        setReadingProgress(end > 0 ? Math.min(1, Math.max(0, window.scrollY / end)) : 0)
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const observer = new ResizeObserver(update)
    observer.observe(document.documentElement)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); observer.disconnect() }
  }, [pathname])

  return <header className="site-header">
    <div className="header-brand">
      {pathname !== '/' && <button className="nav-back" type="button" aria-label="Go back" title="Go back" onClick={() => window.history.state?.idx > 0 ? navigate(-1) : navigate('/')}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11 4 5 10l6 6M5 10h11"/></svg></button>}
      <NavLink className="identity" to="/" aria-label="Santhosha Mohananda, home">s.</NavLink>
    </div>
    <div className="nav-right">
      <nav className="primary-nav" aria-label="Main navigation">
        {links.map(({ to, label }) => <NavLink key={to} to={to} end className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}>
          {to === '/case-studies' ? <><span className="nav-long">case </span>studies</> : label}
        </NavLink>)}
      </nav>
      <div className="site-controls" aria-label="Site controls"><AudioControls /><ThemeControl /></div>
    </div>
    {pathname === '/human' && <span className="human-reading-progress" aria-hidden="true" style={{ transform: `scaleX(${readingProgress})` }} />}
  </header>
}
