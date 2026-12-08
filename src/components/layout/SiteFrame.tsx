import { useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap, motionAllowed } from '../../animations/gsap'
import Navigation from './Navigation'
import Footer from './Footer'
import DraggablePile from './DraggablePile'

/** One centered frame keeps global chrome consistent while pages control their own inner grids. */
export default function SiteFrame({ children }: { children: ReactNode }) {
  const pageRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  useGSAP(() => {
    const page = pageRef.current
    if (!page || !motionAllowed()) return
    gsap.fromTo(page, { y: 8, opacity: .68 }, { y: 0, opacity: 1, duration: .7, ease: 'power3.out', clearProps: 'transform,opacity' })
  }, { scope: pageRef, dependencies: [pathname], revertOnUpdate: true })
  return <div className="site-shell">
    <Navigation />
    <main id="main-content"><div className="route-content" ref={pageRef}>{children}</div></main>
    <DraggablePile />
    <Footer />
  </div>
}
