import { useEffect, useRef } from 'react'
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
  const { pathname, key } = useLocation()
  const navigate = useNavigate()
  const progressRef = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const progress = progressRef.current
    if (!progress) return
    let frame = 0, active = true
    const update = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (!active) return
        const root = document.documentElement, body = document.body
        const end = Math.max(0, Math.max(root.scrollHeight, body.scrollHeight) - window.innerHeight)
        const position = Math.max(0, Math.min(end, window.scrollY))
        progress.style.transform = `scaleX(${end > 0 ? position / end : 0})`
      })
    }
    progress.style.transform = 'scaleX(0)'
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('load', update, true)
    const observer = new ResizeObserver(update)
    observer.observe(document.documentElement); observer.observe(document.body)
    const content = document.querySelector('.route-content')
    if (content) observer.observe(content)
    void document.fonts?.ready.then(update)
    return () => { active = false; cancelAnimationFrame(frame); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); window.removeEventListener('load', update, true); observer.disconnect() }
  }, [pathname, key])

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
    <span ref={progressRef} className="site-reading-progress" aria-hidden="true" />
  </header>
}
