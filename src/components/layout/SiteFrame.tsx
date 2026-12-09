import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap, motionAllowed } from '../../animations/gsap'
import Navigation from './Navigation'
import Footer from './Footer'
import DraggableScene from './DraggableScene'
import CharacterPresence from './CharacterPresence'
import SectionDivider from './SectionDivider'

/** One centered frame keeps global chrome consistent while pages control their own inner grids. */
export default function SiteFrame({ children }: { children: ReactNode }) {
  const pageRef = useRef<HTMLDivElement>(null)
  const shellRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const [entranceVersion, setEntranceVersion] = useState(0)
  useEffect(() => { const onEntranceEnd = () => setEntranceVersion(value => value + 1); window.addEventListener('portfolio:entrance-end', onEntranceEnd); return () => window.removeEventListener('portfolio:entrance-end', onEntranceEnd) }, [])
  useGSAP(() => {
    const page = pageRef.current
    if (!page || !motionAllowed() || ['pending','active'].includes(document.documentElement.dataset.entrance ?? '')) return
    gsap.fromTo(page, { y: 8, opacity: .68 }, { y: 0, opacity: 1, duration: pathname === '/' && entranceVersion > 0 ? .35 : .7, ease: 'power3.out', clearProps: 'transform,opacity' })
  }, { scope: pageRef, dependencies: [pathname], revertOnUpdate: true })
  useGSAP(() => {
    const shell = shellRef.current
    if (!shell || ['pending','active'].includes(document.documentElement.dataset.entrance ?? '')) return
    const entranceReveal = pathname === '/' && entranceVersion > 0
    const targets = shell.querySelectorAll<HTMLElement>('[data-reveal]')
    if (!motionAllowed()) { gsap.set(targets, { clearProps: 'opacity,filter,transform' }); return }
    targets.forEach(target => {
      if (entranceReveal && target.hasAttribute('data-profile-avatar')) { gsap.set(target, { clearProps: 'opacity,filter,transform' }); return }
      const opacityOnly = target.hasAttribute('data-reveal-opacity')
      gsap.fromTo(target, { opacity: 0, filter: 'blur(6px)', ...(opacityOnly ? {} : { y: 8 }) }, {
        opacity: 1, filter: 'blur(0px)', ...(opacityOnly ? {} : { y: 0 }),
        duration: entranceReveal ? .32 : opacityOnly ? .7 : .8, delay: Number(target.dataset.revealDelay || 0) * (entranceReveal ? .65 : 1),
        ease: 'power3.out', clearProps: 'opacity,filter,transform',
        immediateRender: false,
        scrollTrigger: { trigger: target, start: 'top 100%', once: true },
      })
    })
  }, { scope: shellRef, dependencies: [pathname, entranceVersion], revertOnUpdate: true })
  return <div className="site-shell" ref={shellRef}>
    <CharacterPresence />
    <Navigation />
    <main id="main-content"><div className="route-content" ref={pageRef}>{children}</div></main>
    {pathname !== '/' && <SectionDivider />}
    <DraggableScene />
    <Footer />
  </div>
}
