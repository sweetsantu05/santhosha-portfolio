import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles/tokens.css'
import './styles/typography.css'
import './styles/global.css'

try {
  const savedTheme = localStorage.getItem('santhosha-theme')
  if (savedTheme === 'light' || savedTheme === 'dark') {
    document.documentElement.dataset.theme = savedTheme
    document.documentElement.style.colorScheme = savedTheme
  }
} catch { /* The default light theme remains available when storage is disabled. */ }

// Record the full-load position before teardown; the native restore may run late.
window.addEventListener('pagehide', () => {
  try { sessionStorage.setItem(`portfolio:scroll:${location.pathname}`, String(scrollY)) } catch { /* native restoration remains available */ }
})
if (window.location.pathname === '/' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.dataset.entrance = 'pending'
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter><App /></BrowserRouter>
  </React.StrictMode>,
)
