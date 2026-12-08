import { Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import SiteLayout from './components/layout/SiteLayout'
import HomePage from './pages/HomePage'
import PlaceholderPage from './pages/PlaceholderPage'
import AboutPage from './pages/AboutPage'
import WorkPage from './pages/WorkPage'
import CaseStudiesPage from './pages/CaseStudiesPage'
import AiDeveloperPlatform from './pages/case-studies/AiDeveloperPlatform'
import IncidentManagement from './pages/case-studies/IncidentManagement'
import HumanPage from './pages/HumanPage'
import PostcardPage from './pages/PostcardPage'
import { SoundProvider } from './components/audio/SoundProvider'
import EntranceOverlay from './components/layout/EntranceOverlay'
import { useCallback, useState } from 'react'

export default function App() {
  const location = useLocation()
  const [showEntrance, setShowEntrance] = useState(() => document.documentElement.dataset.entrance === 'pending' && location.pathname === '/')
  const finishEntrance = useCallback(() => { setShowEntrance(false); window.dispatchEvent(new Event('portfolio:entrance-end')) }, [])
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (location.pathname !== '/' && document.documentElement.dataset.entrance === 'pending') {
      document.documentElement.dataset.entrance = 'done'
      setShowEntrance(false)
    }
  }, [location.pathname])
  return <SoundProvider><div className="app-root">{showEntrance && <EntranceOverlay onComplete={finishEntrance} />}<div className="app-content"><SiteLayout><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="/work" element={<WorkPage />} />
    <Route path="/case-studies" element={<CaseStudiesPage />} />
    <Route path="/case-studies/ai-developer-platform" element={<AiDeveloperPlatform />} />
    <Route path="/case-studies/incident-management" element={<IncidentManagement />} />
    <Route path="/human" element={<HumanPage />} />
    <Route path="/postcard" element={<PostcardPage />} />
    <Route path="*" element={<PlaceholderPage title="Page not found" description="That page has wandered off." />} />
  </Routes></SiteLayout></div></div></SoundProvider>
}
