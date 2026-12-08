import { useEffect, useMemo, useState, type DragEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import './PostcardPage.css'

const stamps = [
  { id: 'eye', label: 'Eye painting', image: '/artwork/art-08.jpg' },
  { id: 'goldfish', label: 'Goldfish painting', image: '/artwork/goldfish-original.jpg' },
]

export default function PostcardPage() {
  const initialStamp = ['goldfish', '06'].includes(new URLSearchParams(window.location.search).get('stamp') ?? '') ? 'goldfish' : 'eye'
  const [stampId, setStampId] = useState(initialStamp)
  const [message, setMessage] = useState('')
  const [signature, setSignature] = useState('')
  const [error, setError] = useState('')
  const [draftHref, setDraftHref] = useState('')
  const [copyState, setCopyState] = useState('')
  const stamp = useMemo(() => stamps.find((item) => item.id === stampId) ?? stamps[0], [stampId])

  useEffect(() => {
    document.title = `Postcards — Santhosha Mohananda`
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    description?.setAttribute('content', 'Write Santhosha a postcard and prepare an email to review and send.')
  }, [])

  function chooseStamp(id: string) {
    setStampId(id)
    setDraftHref('')
  }

  function onStampDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    const id = event.dataTransfer.getData('text/plain')
    if (stamps.some((candidate) => candidate.id === id)) chooseStamp(id)
  }

  function prepareDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanMessage = message.trim()
    if (!cleanMessage) {
      setError('Add a short note before preparing your email.')
      setDraftHref('')
      return
    }
    setError('')
    const body = [`Postcard from Santhosha's portfolio`, `Stamp: ${stamp.label}`, ...(signature.trim() ? [`From: ${signature.trim()}`] : []), '', cleanMessage].join('\n')
    setDraftHref(`mailto:santoshseadam2323@gmail.com?subject=${encodeURIComponent('A postcard for Santhosha')}&body=${encodeURIComponent(body)}`)
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message.trim())
      setCopyState('Message copied.')
    } catch {
      setCopyState('Clipboard access is unavailable in this browser. Select and copy your message above.')
    }
  }

  return <article className="postcard-page" aria-labelledby="postcard-title">
    <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/">home</Link><span aria-hidden="true">/</span><span>postcards</span></nav>
    <header className="postcard-intro">
      <p className="eyebrow">a little note, if you like</p>
      <h1 id="postcard-title">postcards</h1>
      <p>Send me a note, no strings attached. Sign it if you want me to know it’s you, or leave the name off. Your email app will open with a draft for you to review and send.</p>
    </header>

    <section className="postcard-compose" aria-label="Write a postcard">
      <div className="stamp-picker">
        <span className="postcard-label">pick a stamp</span>
        <div className="stamp-options" role="group" aria-label="Choose an authorized artwork stamp">
          {stamps.map((option) => <button key={option.id} type="button" className={`stamp-choice${stampId === option.id ? ' is-selected' : ''}`} aria-pressed={stampId === option.id} aria-label={`${option.label}${stampId === option.id ? ', selected' : ''}`} draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', option.id)} onClick={() => chooseStamp(option.id)}>
            <span className="postage-frame"><img src={option.image} alt="" draggable={false} /></span>
          </button>)}
        </div>
        <span className="stamp-help">choose one or drag it onto your card</span>
      </div>

      <form className="postcard-form" onSubmit={prepareDraft} noValidate>
        <div className="postcard-paper">
          <label className="postcard-message-label" htmlFor="postcard-message">your postcard <span>· {message.length} / 240</span></label>
          <textarea id="postcard-message" value={message} maxLength={240} rows={7} placeholder="sign it if you like." onChange={(event) => { setMessage(event.target.value); setError(''); setDraftHref('') }} aria-describedby="postcard-message-help postcard-error" />
          <span id="postcard-message-help" className="visually-hidden">Up to 240 characters.</span>
          <div className="postcard-side">
            <div className="postcard-stamp-slot" onDragOver={(event) => event.preventDefault()} onDrop={onStampDrop} aria-label={`Selected stamp: ${stamp.label}. Drop another stamp here to change it.`}>
              <span className="postage-frame is-on-card"><img src={stamp.image} alt="" draggable={false} /></span>
            </div>
            <label className="postcard-signature" htmlFor="postcard-signature"><span>from</span><textarea id="postcard-signature" maxLength={30} rows={2} value={signature} placeholder="a stranger" onChange={(event) => { setSignature(event.target.value); setDraftHref('') }} /><small>{signature.length} / 30 · optional</small></label>
          </div>
        </div>
        <p className={`postcard-error${error ? ' is-visible' : ''}`} id="postcard-error" role="alert">{error}</p>
        <div className="postcard-submit-row">
          <button className="post-it-button" type="submit">prepare email <span aria-hidden="true">↗</span></button>
          {draftHref && <a className="open-email-link" href={draftHref}>open your email app to review and send <span aria-hidden="true">↗</span></a>}
        </div>
        {draftHref && <div className="draft-fallback"><p>Your email draft is ready. It has not been sent.</p><button type="button" onClick={() => void copyMessage()}>copy message</button><span role="status" aria-live="polite">{copyState}</span></div>}
      </form>
    </section>

    <aside className="postcard-mailbox" aria-label="Postcard delivery information"><span className="mailbox-mark" aria-hidden="true">✉</span><div><h2>the mailbox</h2><p>This portfolio is a static site, so notes are sent only when you choose to open your email app and press send.</p></div></aside>
    <p className="postcard-back-link"><Link to="/">back to the homepage <span aria-hidden="true">↗</span></Link></p>
  </article>
}
