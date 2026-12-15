import { useEffect, useRef, useState } from 'react'
import { homeQuestions } from '../../data/homeQuestions'
import './QuestionAnswers.css'

export default function QuestionAnswers() {
  const [questionsOpen, setQuestionsOpen] = useState(false)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const selectionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const frame = useRef(0), generation = useRef(0)
  useEffect(() => () => { generation.current++; clearTimeout(selectionTimer.current); cancelAnimationFrame(frame.current) }, [])
  function answerQuestion(index: number) {
    const token = ++generation.current, question = homeQuestions[index]
    clearTimeout(selectionTimer.current); cancelAnimationFrame(frame.current); setOpenIndex(index)
    const portrait = document.querySelector<HTMLElement>('[data-profile-avatar]')
    if (!portrait) return
    const speak = () => {
      if (token !== generation.current) return
      window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { reactionId: question.reactionId, target: 'profile' } }))
      selectionTimer.current = setTimeout(() => setOpenIndex(null), 3600 + question.answer.length * 48)
    }
    const rect = portrait.getBoundingClientRect(), header = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 56
    if (rect.bottom > header && rect.top < innerHeight) { speak(); return }
    // Never move down to an answer. Only recover an offscreen portrait above us.
    if (rect.bottom <= header) {
      const top = Math.max(0, scrollY + rect.top - header - 150)
      window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
      const until = performance.now() + 1200
      const settled = () => {
        if (token !== generation.current) return
        const box = portrait.getBoundingClientRect()
        if (Math.abs(scrollY - top) < 2 || performance.now() > until) { if (box.bottom > header && box.top < innerHeight) speak(); return }
        frame.current = requestAnimationFrame(settled)
      }
      frame.current = requestAnimationFrame(settled)
    }
  }
  return <section className="qa-entry" aria-label="Before you hire me" data-section-reveal>
    <button className="qa-entry-trigger profile-pill" type="button" aria-expanded={questionsOpen} aria-controls="home-qa-panel" onClick={() => {
      setQuestionsOpen((open) => !open)
    }}>
      <span className="qa-question-icon" aria-hidden="true">?</span><span>before you hire me</span>
    </button>
    <div className={`qa-panel${questionsOpen ? ' is-open' : ''}`} id="home-qa-panel" aria-hidden={!questionsOpen} inert={!questionsOpen}>
      <div className="qa-panel-inner">
        <p className="qa-panel-heading">go on, ask. i’ll answer from up there.</p>
        <div className="question-list">
          {homeQuestions.map(({ question }, index) => {
            const isOpen = openIndex === index
            return <div className={`question-item${isOpen ? ' is-open' : ''}`} key={question}>
              <button className="question-button" id={`home-question-${index + 1}`} type="button" aria-pressed={isOpen} onClick={() => answerQuestion(index)}>
                <span className="question-title">{question}</span>
              </button>
            </div>
          })}
        </div>
      </div>
    </div>
  </section>
}
