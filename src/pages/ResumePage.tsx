import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSound } from '../components/audio/SoundProvider'
import { profile } from '../data/profile'
import SectionDivider from '../components/layout/SectionDivider'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import './ResumePage.css'

const publicResumeUrl = 'https://santhosha-portfolio-postcards.web.app/resume'

function ActionIcon({ kind }: { kind: 'link' | 'download' }) {
  return kind === 'link'
    ? <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 12 12 8M6.3 13.7l-1 1a3 3 0 0 1-4.2-4.2l4-4a3 3 0 0 1 4.2 0m4.4-.2 1-1a3 3 0 0 1 4.2 4.2l-4 4a3 3 0 0 1-4.2 0" transform="translate(1)"/></svg>
    : <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v10m-4-4 4 4 4-4M3 14v3h14v-3"/></svg>
}

function ResumePreview() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    let cancelled = false
    let loadingTask: import('pdfjs-dist').PDFDocumentLoadingTask | undefined
    let renderTask: import('pdfjs-dist').RenderTask | undefined
    let observer: ResizeObserver | undefined
    let page: import('pdfjs-dist').PDFPageProxy | undefined
    let documentProxy: import('pdfjs-dist').PDFDocumentProxy | undefined

    const start = async () => {
      try {
        const pdfjs = await import('pdfjs-dist')
        if (cancelled) return
        pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl
        loadingTask = pdfjs.getDocument({ url: profile.resume })
        documentProxy = await loadingTask.promise
        if (cancelled || !frameRef.current || !canvasRef.current) return
        page = await documentProxy.getPage(1)

        const draw = async () => {
          const canvas = canvasRef.current
          const frame = frameRef.current
          if (!canvas || !frame || !page || cancelled) return
          renderTask?.cancel()
          const base = page.getViewport({ scale: 1 })
          const cssWidth = Math.max(1, frame.clientWidth)
          const scale = cssWidth / base.width
          const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
          const viewport = page.getViewport({ scale: scale * pixelRatio })
          const context = canvas.getContext('2d', { alpha: false })
          if (!context) throw new Error('Canvas rendering is unavailable.')
          canvas.width = Math.ceil(viewport.width)
          canvas.height = Math.ceil(viewport.height)
          canvas.style.width = `${viewport.width / pixelRatio}px`
          canvas.style.height = `${viewport.height / pixelRatio}px`
          renderTask = page.render({ canvasContext: context, viewport, canvas })
          await renderTask.promise
          if (!cancelled) setStatus('ready')
        }
        observer = new ResizeObserver(() => { void draw().catch(error => { if (!cancelled && error?.name !== 'RenderingCancelledException') setStatus('error') }) })
        observer.observe(frameRef.current)
        await draw()
      } catch (error) {
        if (!cancelled && (error as { name?: string })?.name !== 'RenderingCancelledException') setStatus('error')
      }
    }
    void start()
    return () => {
      cancelled = true
      observer?.disconnect()
      renderTask?.cancel()
      void loadingTask?.destroy().catch(() => {})
    }
  }, [])

  return <div className={`resume-preview${status === 'ready' ? ' is-ready' : ''}`}>
    {status === 'loading' && <div className="resume-preview-status" role="status">loading the resume…</div>}
    <div className="resume-paper" ref={frameRef}>
      <canvas ref={canvasRef} aria-label="Full resume document, rendered from the original PDF" />
      {status === 'error' && <div className="resume-preview-error" role="status"><p>The inline preview could not be displayed on this device.</p><a href={profile.resume} target="_blank" rel="noreferrer">open the original resume PDF</a></div>}
    </div>
    <a className="visually-hidden" href={profile.resume} target="_blank" rel="noreferrer">Open the original resume PDF</a>
    <p className="resume-preview-description">Original, searchable resume document.</p>
  </div>
}

export default function ResumePage() {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const resetTimer = useRef<number | undefined>(undefined)
  const sound = useSound()

  useEffect(() => {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]')
    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')
    const previous = { title: document.title, canonical: canonical?.href, description: description?.content, ogTitle: ogTitle?.content, ogUrl: ogUrl?.content }
    document.title = 'santhosha / resume'
    canonical?.setAttribute('href', publicResumeUrl)
    description?.setAttribute('content', 'The resume of Santhosha Mohananda, software engineer.')
    ogTitle?.setAttribute('content', 'santhosha / resume')
    ogUrl?.setAttribute('content', publicResumeUrl)
    return () => {
      document.title = previous.title
      if (canonical && previous.canonical) canonical.href = previous.canonical
      if (description && previous.description) description.content = previous.description
      if (ogTitle && previous.ogTitle) ogTitle.content = previous.ogTitle
      if (ogUrl && previous.ogUrl) ogUrl.content = previous.ogUrl
      window.clearTimeout(resetTimer.current)
    }
  }, [])

  const copyLink = async () => {
    setCopyError(false)
    const current = window.location.origin === 'https://santhosha-portfolio-postcards.web.app'
      ? `${window.location.origin}/resume`
      : publicResumeUrl
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable')
      await navigator.clipboard.writeText(current)
    } catch {
      try {
        const field = document.createElement('textarea')
        field.value = current
        field.setAttribute('readonly', '')
        field.style.position = 'fixed'
        field.style.opacity = '0'
        document.body.append(field)
        field.select()
        const success = document.execCommand('copy')
        field.remove()
        if (!success) throw new Error('Clipboard access unavailable')
      } catch {
        setCopied(false)
        setCopyError(true)
        return
      }
    }
    setCopied(true)
    sound.playInteraction('success')
    window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => setCopied(false), 1800)
  }

  return <article className="resume-page">
    <header className="resume-page-heading">
      <nav className="resume-breadcrumb" aria-label="Breadcrumb"><Link to="/">home</Link><span aria-hidden="true">/</span><span aria-current="page">one page</span></nav>
      <h1>resume</h1>
      <p>A little less animation, a little more information :p</p>
      <div className="resume-actions">
        <button type="button" onClick={() => void copyLink()} data-interaction-audio="owned" aria-label={copied ? 'Resume page link copied' : 'Copy resume page link'}><ActionIcon kind="link"/>{copied ? 'copied!' : 'copy link'}</button>
        <a href={profile.resume} download="Santhosha_Mohananda_Resume.pdf"><ActionIcon kind="download"/>download pdf</a>
      </div>
      <p className="resume-copy-status" role="status" aria-live="polite">{copyError ? `Couldn’t copy automatically. Resume link: ${publicResumeUrl}` : copied ? 'Resume page link copied.' : ''}</p>
    </header>
    <SectionDivider />
    <section className="resume-document-section" aria-label="Resume preview"><ResumePreview /></section>
  </article>
}
