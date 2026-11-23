import type { ReactNode } from 'react'
import Navigation from './Navigation'
import Footer from './Footer'
import DraggablePile from './DraggablePile'

/** One centered frame keeps global chrome consistent while pages control their own inner grids. */
export default function SiteFrame({ children }: { children: ReactNode }) {
  return <div className="site-shell">
    <Navigation />
    <main id="main-content">{children}</main>
    <DraggablePile />
    <Footer />
  </div>
}
