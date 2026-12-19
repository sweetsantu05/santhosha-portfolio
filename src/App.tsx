import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import SiteLayout from './components/layout/SiteLayout'
import HomePage from './pages/HomePage'
import PlaceholderPage from './pages/PlaceholderPage'
import { SoundProvider } from './components/audio/SoundProvider'
import EntranceOverlay from './components/layout/EntranceOverlay'

const AboutPage = lazy(() => import('./pages/AboutPage'))
const WorkPage = lazy(() => import('./pages/WorkPage'))
const CaseStudiesPage = lazy(() => import('./pages/CaseStudiesPage'))
const AiDeveloperPlatform = lazy(() => import('./pages/case-studies/AiDeveloperPlatform'))
const IncidentManagement = lazy(() => import('./pages/case-studies/IncidentManagement'))
const HumanPage = lazy(() => import('./pages/HumanPage'))
const PostcardPage = lazy(() => import('./pages/PostcardPage'))
const ResumePage = lazy(() => import('./pages/ResumePage'))

export default function App() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const routePositions = useRef(new Map<string, number>())
  const activeKey = useRef(location.key)
  useEffect(() => {
    const record = () => routePositions.current.set(activeKey.current, scrollY)
    window.addEventListener('scroll', record, { passive: true })
    return () => window.removeEventListener('scroll', record)
  }, [])
  const [showEntrance, setShowEntrance] = useState(() => document.documentElement.dataset.entrance === 'pending' && location.pathname === '/')
  const finishEntrance = useCallback(() => { setShowEntrance(false) }, [])
  const previousPath = useRef(location.pathname)
  useLayoutEffect(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (!['reload','back_forward'].includes(navigation?.type ?? '')) return
    let wanted = 0
    try { wanted = Number(sessionStorage.getItem(`portfolio:scroll:${window.location.pathname}`)) } catch { return }
    if (!wanted) return
    let stopped = false, frame = 0
    const restore = () => {
      if (stopped) return
      window.scrollTo({ top: wanted, behavior: 'instant' })
      cancelAnimationFrame(frame)
      const height = document.documentElement.scrollHeight
      frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => {
        if (stopped || document.fonts.status !== 'loaded' || height !== document.documentElement.scrollHeight) return
        const placeholder = document.querySelector('.deferred-playground')
        const awaitingFooter = placeholder && wanted + innerHeight > placeholder.getBoundingClientRect().top + scrollY - 600
        if (!awaitingFooter && Math.abs(scrollY - Math.min(wanted, height - innerHeight)) < 2) stop()
      }) })
    }
    const observer = new ResizeObserver(restore)
    const stop = () => { stopped = true; observer.disconnect(); cancelAnimationFrame(frame) }
    // Lazy footer content can change the document's maximum scroll after the
    // browser has clamped its initial restoration. Retry on actual layout changes.
    observer.observe(document.documentElement); restore()
    void document.fonts.ready.then(() => { if (!stopped) frame = requestAnimationFrame(restore) })
    for (const type of ['wheel','pointerdown','touchstart','keydown']) window.addEventListener(type, stop, { once: true, passive: true })
    return () => { stop(); for (const type of ['wheel','pointerdown','touchstart','keydown']) window.removeEventListener(type, stop) }
  }, [])
  useEffect(() => {
    // A full load belongs to the browser's scroll restoration. Do not move the
    // destination after EntranceOverlay has measured it.
    if (previousPath.current !== location.pathname) window.scrollTo({ top: navigationType === 'POP' ? routePositions.current.get(location.key) ?? 0 : 0, behavior: 'instant' })
    activeKey.current = location.key
    previousPath.current = location.pathname
    if (location.pathname !== '/' && document.documentElement.dataset.entrance === 'pending') {
      document.documentElement.dataset.entrance = 'done'
      setShowEntrance(false)
    }
  }, [location.pathname, location.key, navigationType])
  return <SoundProvider><div className="app-root">{showEntrance && <EntranceOverlay onComplete={finishEntrance} />}<div className="app-content"><SiteLayout><Suspense fallback={<main className="route-loading" aria-busy="true"><span>just a moment…</span></main>}><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="/work" element={<WorkPage />} />
    <Route path="/case-studies" element={<CaseStudiesPage />} />
    <Route path="/case-studies/ai-developer-platform" element={<AiDeveloperPlatform />} />
    <Route path="/case-studies/incident-management" element={<IncidentManagement />} />
    <Route path="/human" element={<HumanPage />} />
    <Route path="/postcards" element={<PostcardPage />} />
    <Route path="/postcard" element={<PostcardPage />} />
    <Route path="/resume" element={<ResumePage />} />
    <Route path="*" element={<PlaceholderPage title="Page not found" description="That page has wandered off." />} />
  </Routes></Suspense></SiteLayout></div></div></SoundProvider>
}
