import { Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import SiteLayout from './components/layout/SiteLayout'
import HomePage from './pages/HomePage'
import PlaceholderPage from './pages/PlaceholderPage'
import AboutPage from './pages/AboutPage'
import WorkPage from './pages/WorkPage'
import { pageContent } from './data/profile'
import { SoundProvider } from './components/audio/SoundProvider'

export default function App() {
  const location = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [location.pathname])
  return <SoundProvider><SiteLayout><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="/work" element={<WorkPage />} />
    <Route path="/case-studies" element={<PlaceholderPage {...pageContent.caseStudies} />} />
    <Route path="/case-studies/ai-developer-platform" element={<PlaceholderPage {...pageContent.aiCase} />} />
    <Route path="/case-studies/incident-management" element={<PlaceholderPage {...pageContent.incidentCase} />} />
    <Route path="/human" element={<PlaceholderPage {...pageContent.human} />} />
    <Route path="*" element={<PlaceholderPage title="Page not found" description="That page has wandered off." />} />
  </Routes></SiteLayout></SoundProvider>
}
