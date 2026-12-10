import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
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

export default function App() {
  const location = useLocation()
  const [showEntrance, setShowEntrance] = useState(() => document.documentElement.dataset.entrance === 'pending' && location.pathname === '/')
  const finishEntrance = useCallback(() => { setShowEntrance(false) }, [])
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (location.pathname !== '/' && document.documentElement.dataset.entrance === 'pending') {
      document.documentElement.dataset.entrance = 'done'
      setShowEntrance(false)
    }
  }, [location.pathname])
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
    <Route path="*" element={<PlaceholderPage title="Page not found" description="That page has wandered off." />} />
  </Routes></Suspense></SiteLayout></div></div></SoundProvider>
}
