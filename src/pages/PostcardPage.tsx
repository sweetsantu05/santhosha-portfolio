import { useCallback, useEffect, useMemo, useState, type DragEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { postcardStamps, type PostcardStampId } from '../data/postcardStamps'
import { firebaseConfigured, FIRESTORE_SETUP_MESSAGE } from '../lib/firebaseConfig'
import type { PublicPostcard } from '../features/postcards/postcardService'
import './PostcardPage.css'

export default function PostcardPage() {
  const requestedStamp = new URLSearchParams(window.location.search).get('stamp') ?? ''
  const initialStamp: PostcardStampId = postcardStamps.some(item => item.id === requestedStamp) ? requestedStamp as PostcardStampId : 'eye'
  const [stampId, setStampId] = useState<PostcardStampId>(initialStamp)
  const [message, setMessage] = useState('')
  const [signature, setSignature] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState('')
  const [cards, setCards] = useState<PublicPostcard[]>([])
  const [mailboxState, setMailboxState] = useState<'loading' | 'ready' | 'empty' | 'setup' | 'error'>('loading')
  const stamp = useMemo(() => postcardStamps.find(item => item.id === stampId) ?? postcardStamps[0], [stampId])

  useEffect(() => {
    document.title = 'Postcards — Santhosha Mohananda'
    document.querySelector<HTMLMetaElement>('meta[name="description"]')?.setAttribute('content', 'Write Santhosha a postcard and, once reviewed, read it in the public mailbox.')
  }, [])

  const refreshMailbox = useCallback(async () => {
    if (!firebaseConfigured) { setMailboxState('setup'); return }
    setMailboxState('loading')
    try {
      const { getApprovedPostcards } = await import('../features/postcards/postcardService')
      const approved = await getApprovedPostcards()
      setCards(approved)
      setMailboxState(approved.length ? 'ready' : 'empty')
    } catch {
      setMailboxState('error')
    }
  }, [])
  useEffect(() => { void refreshMailbox() }, [refreshMailbox])

  function chooseStamp(id: string) {
    if (!postcardStamps.some(item => item.id === id)) return
    setStampId(id as PostcardStampId)
    setSuccess('')
  }
  function onStampDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    chooseStamp(event.dataTransfer.getData('text/plain'))
  }
  async function prepareDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setError(''); setSuccess(''); setIsSubmitting(true)
    try {
      const { submitPostcard } = await import('../features/postcards/postcardService')
      await submitPostcard({ message, signature, stampId })
      setMessage(''); setSignature('')
      setSuccess('Your postcard reached the mailbox and is waiting for review. It may appear here after approval.')
      await refreshMailbox()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : FIRESTORE_SETUP_MESSAGE)
    } finally {
      setIsSubmitting(false)
    }
  }

  return <article className="postcard-page" aria-labelledby="postcard-title">
    <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/">home</Link><span aria-hidden="true">/</span><span>postcards</span></nav>
    <header className="postcard-intro" data-reveal>
      <p className="eyebrow">a little note, if you like</p>
      <h1 id="postcard-title">postcards</h1>
      <p>Write a note, sign it if you like, choose a stamp, and post it to the mailbox. New notes wait for review before they appear publicly.</p>
    </header>

    <section className="postcard-compose" aria-label="Write a postcard" data-reveal>
      <div className="stamp-picker">
        <span className="postcard-label">pick a stamp</span>
        <div className="stamp-options" role="group" aria-label="Choose an authorized artwork stamp">
          {postcardStamps.map(option => <button key={option.id} type="button" className={`stamp-choice${stampId === option.id ? ' is-selected' : ''}`} aria-pressed={stampId === option.id} aria-label={`${option.label}${stampId === option.id ? ', selected' : ''}`} draggable onDragStart={event => event.dataTransfer.setData('text/plain', option.id)} onClick={() => chooseStamp(option.id)}>
            <span className="postage-frame"><img src={option.image} alt="" draggable={false} /></span>
          </button>)}
        </div>
        <span className="stamp-help">choose one or drag it onto your card</span>
      </div>

      <form className="postcard-form" onSubmit={event => void prepareDraft(event)} noValidate>
        <div className="postcard-paper">
          <label className="postcard-message-label" htmlFor="postcard-message">your postcard <span>· {message.length} / 240</span></label>
          <textarea id="postcard-message" value={message} maxLength={240} rows={7} placeholder="write a little something." onChange={event => { setMessage(event.target.value); setError(''); setSuccess('') }} aria-describedby="postcard-message-help postcard-error" />
          <span id="postcard-message-help" className="visually-hidden">Up to 240 characters.</span>
          <div className="postcard-side">
            <div className="postcard-stamp-slot" onDragOver={event => event.preventDefault()} onDrop={onStampDrop} aria-label={`Selected stamp: ${stamp.label}. Drop another stamp here to change it.`}>
              <span className="postage-frame is-on-card"><img src={stamp.image} alt="" draggable={false} /></span>
            </div>
            <label className="postcard-signature" htmlFor="postcard-signature"><span>from</span><textarea id="postcard-signature" maxLength={30} rows={2} value={signature} placeholder="a stranger" onChange={event => { setSignature(event.target.value); setError('') }} /><small>{signature.length} / 30 · optional</small></label>
          </div>
        </div>
        <p className={`postcard-error${error ? ' is-visible' : ''}`} id="postcard-error" role="alert">{error}</p>
        <div className="postcard-submit-row">
          <button className="post-it-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'posting…' : 'post it'} <span aria-hidden="true">↗</span></button>
          <span className={`postcard-success${success ? ' is-visible' : ''}`} role="status" aria-live="polite">{success}</span>
        </div>
      </form>
    </section>

    <section className="postcard-mailbox" aria-labelledby="mailbox-title" data-reveal>
      <span className="mailbox-mark" aria-hidden="true">✉</span>
      <div className="postcard-mailbox-content">
        <h2 id="mailbox-title">the mailbox</h2>
        {mailboxState === 'loading' && <p role="status">checking the mailbox…</p>}
        {mailboxState === 'setup' && <p>The mailbox is waiting for its Firebase connection. {FIRESTORE_SETUP_MESSAGE}</p>}
        {mailboxState === 'error' && <p role="status">The mailbox could not be reached. Your draft is safe; try refreshing when the connection is back.</p>}
        {mailboxState === 'empty' && <p>No postcards here just yet. New notes appear after they have been reviewed.</p>}
        {mailboxState === 'ready' && <div className="mailbox-cards">{cards.map(card => {
          const cardStamp = postcardStamps.find(item => item.id === card.stampId) ?? postcardStamps[0]
          return <article className="mailbox-card" key={card.id}>
            <span className="postage-frame mailbox-card-stamp"><img src={cardStamp.image} alt="" /></span>
            <p>{card.message}</p>
            {card.signature && <span className="mailbox-card-signature">— {card.signature}</span>}
          </article>
        })}</div>}
      </div>
    </section>
    <p className="postcard-back-link"><Link to="/">back to the homepage <span aria-hidden="true">↗</span></Link></p>
  </article>
}
