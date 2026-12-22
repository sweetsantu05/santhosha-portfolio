import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { getPostcardStamp, initialPostcardStampIds, postcardStamps, type PostcardStampId } from '../data/postcardStamps'
import { firebaseConfigured, FIRESTORE_SETUP_MESSAGE } from '../lib/firebaseConfig'
import type { PublicPostcard } from '../features/postcards/postcardService'
import { useSoundActions } from '../components/audio/SoundProvider'
import SectionDivider from '../components/layout/SectionDivider'
import PostageStamp, { StampPaper } from '../components/postcards/PostageStamp'
import './PostcardPage.css'

const PAGE_SIZE = 6

export default function PostcardPage() {
  const requestedStamp = new URLSearchParams(window.location.search).get('stamp') ?? ''
  const validRequestedStamp = postcardStamps.some(item => item.id === requestedStamp) ? requestedStamp as PostcardStampId : null
  const legacyArtworkId: Partial<Record<PostcardStampId, string>> = { goldfish: '06', peacock: '24', krishna: '09', 'moon-vines': '03', eye: '08' }
  const [stampId, setStampId] = useState<PostcardStampId | null>(validRequestedStamp)
  const [shownStamps, setShownStamps] = useState<PostcardStampId[]>(() => {
    const base = [...initialPostcardStampIds] as PostcardStampId[]
    if (validRequestedStamp && !base.includes(validRequestedStamp)) {
      const matchingArtwork = legacyArtworkId[validRequestedStamp]
      const matchingIndex = matchingArtwork ? base.indexOf(matchingArtwork as PostcardStampId) : -1
      base[matchingIndex >= 0 ? matchingIndex : base.length - 1] = validRequestedStamp
    }
    return base
  })
  const [message, setMessage] = useState('')
  const [signature, setSignature] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState('')
  const [departing, setDeparting] = useState(false)
  const submitting = useRef(false), mounted = useRef(true), mailboxGeneration = useRef(0), unsubscribe = useRef<() => void>(() => {})
  const sound = useSoundActions(), soundRef = useRef(sound); soundRef.current = sound
  const [cards, setCards] = useState<PublicPostcard[]>([])
  const [pageIndex, setPageIndex] = useState(0)
  const [mailboxState, setMailboxState] = useState<'loading' | 'ready' | 'empty' | 'setup' | 'error'>('loading')
  const stamp = useMemo(() => stampId ? getPostcardStamp(stampId) : null, [stampId])
  const pages = Math.max(1, Math.ceil(cards.length / PAGE_SIZE))
  const visibleCards = cards.slice(Math.min(pageIndex, pages - 1) * PAGE_SIZE, Math.min(pageIndex, pages - 1) * PAGE_SIZE + PAGE_SIZE)

  useEffect(() => {
    document.title = 'Postcards — Santhosha Mohananda'
    document.querySelector<HTMLMetaElement>('meta[name="description"]')?.setAttribute('content', 'Write Santhosha a postcard and, once reviewed, read it in the public mailbox.')
  }, [])

  const refreshMailbox = useCallback(() => {
    const generation = ++mailboxGeneration.current
    unsubscribe.current()
    if (!firebaseConfigured) { setMailboxState('setup'); return }
    setMailboxState('loading')
    void import('../features/postcards/postcardService').then(({ watchApprovedPostcards }) => {
      if (generation !== mailboxGeneration.current || !mounted.current) return
      unsubscribe.current = watchApprovedPostcards(approved => {
        if (generation !== mailboxGeneration.current || !mounted.current) return
        setCards(approved); setMailboxState(approved.length ? 'ready' : 'empty')
      }, () => { if (generation === mailboxGeneration.current && mounted.current) setMailboxState('error') })
    }).catch(() => { if (generation === mailboxGeneration.current && mounted.current) setMailboxState('error') })
  }, [])
  useEffect(() => { mounted.current = true; refreshMailbox(); return () => { mounted.current = false; mailboxGeneration.current++; unsubscribe.current() } }, [refreshMailbox])

  function chooseStamp(id: string) {
    if (!postcardStamps.some(item => item.id === id) || submitting.current) return
    soundRef.current.playInteraction('flip')
    setStampId(id as PostcardStampId)
    setError(''); setSuccess('')
  }
  function onStampDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    chooseStamp(event.dataTransfer.getData('text/plain'))
  }
  function shuffleStamps() {
    if (submitting.current) return
    const pool = postcardStamps.filter(item => /^\d{2}$/.test(item.id)).map(item => item.id as PostcardStampId)
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]
    }
    setShownStamps(pool.slice(0, 4))
    soundRef.current.playInteraction('flick')
  }
  async function prepareDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    submitting.current = true
    soundRef.current.playInteraction('tick')
    setError(''); setSuccess(''); setIsSubmitting(true)
    let timeout: ReturnType<typeof setTimeout> | undefined
    try {
      if (!stampId) throw new Error('Pick a stamp before posting.')
      const { submitPostcard } = await import('../features/postcards/postcardService')
      await Promise.race([submitPostcard({ message, signature, stampId }), new Promise<never>((_, reject) => {
        timeout = setTimeout(() => reject(Object.assign(new Error('Delivery could not be confirmed.'), { code: 'deadline-exceeded' })), 12000)
      })])
      clearTimeout(timeout)
      if (!mounted.current) return
      setDeparting(true); soundRef.current.playInteraction('whoosh')
      await new Promise(resolve => setTimeout(resolve, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 750))
      if (!mounted.current) return
      setMessage(''); setSignature(''); setStampId(null); setDeparting(false)
      setSuccess('Your postcard reached the mailbox and is waiting for review. It may appear here after approval.')
    } catch (cause) {
      if (mounted.current) {
        const { postcardErrorMessage } = await import('../features/postcards/postcardService').catch(() => ({ postcardErrorMessage: () => FIRESTORE_SETUP_MESSAGE }))
        setError(postcardErrorMessage(cause))
      }
    } finally {
      clearTimeout(timeout); submitting.current = false
      if (mounted.current) setIsSubmitting(false)
    }
  }

  return <article className="postcard-page" aria-labelledby="postcard-title">
    <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/">home</Link><span aria-hidden="true">/</span><span>postcards</span></nav>
    <header className="postcard-intro" data-reveal>
      <p className="eyebrow">a little note, if you like</p>
      <h1 id="postcard-title">postcards</h1>
      <p>send me one, no strings attached. sign it if you want me to know it’s you, or leave the name off. it goes up on this page, stamped with one of my paintings.</p>
    </header>

    <section className="postcard-compose" aria-label="Write a postcard" data-reveal>
      <div className="stamp-picker">
        <span className="postcard-label">pick a stamp</span>
        <div className="stamp-options" role="group" aria-label="Choose an authorized artwork stamp">
          {shownStamps.map(id => {
            const option = getPostcardStamp(id)
            return <button key={option.id} type="button" className={`stamp-choice${stampId === option.id ? ' is-selected' : ''}`} aria-pressed={stampId === option.id} aria-label={`${option.label}${stampId === option.id ? ', selected' : ''}`} disabled={isSubmitting} data-interaction-audio="owned" draggable onDragStart={event => event.dataTransfer.setData('text/plain', option.id)} onClick={() => chooseStamp(option.id)}>
              <PostageStamp image={option.image} label={option.label} size="selector" rotation={option.rotation} />
              <span className="stamp-selected-dot" aria-hidden="true" />
            </button>
          })}
          <button className="stamp-shuffle" type="button" aria-label="Shuffle four new stamps" title="shuffle stamps" disabled={isSubmitting} data-interaction-audio="owned" onClick={shuffleStamps}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M14 4h3v3M17 4l-5 5M4 6h2.2c1.2 0 1.8.5 2.6 1.5M4 14h2.2c1.2 0 1.8-.5 2.6-1.5M13.5 12.5 17 16m0 0v-3m0 3h-3" /></svg></button>
        </div>
        <span className="stamp-help">from above,<br />or drag one here</span>
      </div>

      <form className="postcard-form" onSubmit={event => void prepareDraft(event)} noValidate aria-busy={isSubmitting} data-interaction-audio="owned">
        <div className={`postcard-paper${departing ? ' is-departing' : ''}`}>
          <label className="visually-hidden" htmlFor="postcard-message">your postcard</label>
          <textarea id="postcard-message" value={message} readOnly={isSubmitting} maxLength={240} rows={7} placeholder="a few words is plenty." onKeyDown={event => { if (event.key.length === 1 || event.key === 'Backspace') soundRef.current.playInteraction('key') }} onChange={event => { setMessage(event.target.value); setError(''); setSuccess('') }} aria-describedby="postcard-message-help postcard-error" />
          <span className="postcard-count" aria-hidden="true">{message.length ? `${message.length} / 240` : ''}</span>
          <span id="postcard-message-help" className="visually-hidden">Up to 240 characters.</span>
          <div className="postcard-side">
            <div className="postcard-stamp-slot" onDragOver={event => event.preventDefault()} onDrop={onStampDrop} aria-label={stamp ? `Selected stamp: ${stamp.label}. Drop another stamp here to change it.` : 'Choose a stamp above, or drag one here.'}>
        {stamp ? <PostageStamp image={stamp.image} label={stamp.label} size="composer" rotation={stamp.rotation} className="is-on-card" /> : <StampPaper size="composer" className="empty-stamp" aria-hidden="true"><span className="stamp-placeholder">pick a stamp<br />from above,<br />or drag one<br />here</span></StampPaper>}
            </div>
            <label className="postcard-signature" htmlFor="postcard-signature"><span>from</span><textarea id="postcard-signature" readOnly={isSubmitting} maxLength={30} rows={2} value={signature} placeholder="a stranger" onKeyDown={event => { if (event.key.length === 1 || event.key === 'Backspace') soundRef.current.playInteraction('key') }} onChange={event => { setSignature(event.target.value); setError('') }} /><small>{signature.length} / 30 · optional</small></label>
          </div>
        </div>
        <p className={`postcard-error${error ? ' is-visible' : ''}`} id="postcard-error" role="alert">{error}</p>
        <div className="postcard-submit-row">
          <button className="post-it-button" type="submit" disabled={isSubmitting || !message.trim() || !stampId}>{isSubmitting ? 'posting…' : 'post it'}</button>
          <span className={`postcard-success${success ? ' is-visible' : ''}`} role="status" aria-live="polite">{success}</span>
        </div>
      </form>
    </section>

    <SectionDivider variant="profile" />
    <section className="postcard-mailbox" aria-labelledby="mailbox-title" data-reveal>
      <div className="postcard-mailbox-content">
        <header className="mailbox-heading"><h2 id="mailbox-title">the mailbox</h2><span>{mailboxState === 'loading' ? '…' : mailboxState === 'error' || mailboxState === 'setup' ? '—' : cards.length} so far</span></header>
        <div className="mailbox-board">
        {mailboxState === 'loading' && <p role="status">checking the mailbox…</p>}
        {mailboxState === 'setup' && <p>The mailbox is waiting for its Firebase connection. {FIRESTORE_SETUP_MESSAGE}</p>}
        {mailboxState === 'error' && <><p role="status">The mailbox could not be reached. Your draft is kept; reconnect and try again.</p><button type="button" className="mailbox-retry" onClick={refreshMailbox}>check the mailbox again</button></>}
        {mailboxState === 'empty' && <p>No postcards here just yet. New notes appear after they have been reviewed.</p>}
        {mailboxState === 'ready' && <><div className="mailbox-cards">{visibleCards.map(card => {
          const cardStamp = getPostcardStamp(card.stampId)
          return <article className="mailbox-card" key={card.id}>
            <div className="mailbox-card-writing"><p>{card.message}</p>{card.signature && <span className="mailbox-card-signature">from {card.signature}</span>}</div>
            <div className="mailbox-card-postage"><PostageStamp image={cardStamp.image} label={cardStamp.label} size="mailbox" rotation={cardStamp.rotation} />{card.createdAt instanceof Date && !Number.isNaN(card.createdAt.getTime()) && <time className="mailbox-card-date" dateTime={card.createdAt.toISOString()}>{formatPostcardDate(card.createdAt)}</time>}</div>
          </article>
        })}</div>{cards.length > PAGE_SIZE && <nav className="mailbox-pagination" aria-label="Mailbox pages"><button type="button" data-interaction-audio="owned" aria-label="Previous mailbox page" disabled={pageIndex === 0} onClick={() => { setPageIndex(pageIndex - 1); soundRef.current.playInteraction('flick') }}>‹</button><span>page {Math.min(pageIndex + 1, pages)} of {pages}</span><button type="button" data-interaction-audio="owned" aria-label="Next mailbox page" disabled={(pageIndex + 1) * PAGE_SIZE >= cards.length} onClick={() => { setPageIndex(pageIndex + 1); soundRef.current.playInteraction('flick') }}>›</button></nav>}</>}
        </div>
      </div>
    </section>
    <p className="postcard-back-link"><Link to="/">back to the homepage <span aria-hidden="true">↗</span></Link></p>
  </article>
}

function formatPostcardDate(date: Date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(date).toLowerCase()
}
