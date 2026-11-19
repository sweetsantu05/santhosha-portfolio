import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import Navigation from './Navigation'
import Footer from './Footer'

export default function SiteLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  return <div className={`site-shell${pathname === '/' ? ' site-shell-home' : ''}`}><Navigation /><main id="main-content">{children}</main><Footer /></div>
}
