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

if (window.location.pathname === '/' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.dataset.entrance = 'pending'
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter><App /></BrowserRouter>
  </React.StrictMode>,
)
