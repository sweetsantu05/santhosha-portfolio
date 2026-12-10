import { useState } from 'react'
import { homeQuestions } from '../../data/homeQuestions'
import './QuestionAnswers.css'

export default function QuestionAnswers() {
  const [questionsOpen, setQuestionsOpen] = useState(false)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  return <section className="qa-entry" aria-label="Before you hire me" data-section-reveal>
    <button className="qa-entry-trigger profile-pill" type="button" aria-expanded={questionsOpen} aria-controls="home-qa-panel" onClick={() => {
      setQuestionsOpen((open) => !open)
      if (questionsOpen) setOpenIndex(null)
    }}>
      <span className="qa-question-icon" aria-hidden="true">?</span><span>before you hire me</span>
    </button>
    <div className={`qa-panel${questionsOpen ? ' is-open' : ''}`} id="home-qa-panel" aria-hidden={!questionsOpen} inert={!questionsOpen}>
      <div className="qa-panel-inner">
        <p className="qa-panel-heading">go on, ask. I’ll answer from up there.</p>
        <div className="question-list">
          {homeQuestions.map(({ question, answer }, index) => {
            const isOpen = openIndex === index
            const answerId = `home-answer-${index + 1}`
            return <div className={`question-item${isOpen ? ' is-open' : ''}`} key={question}>
              <button className="question-button" id={`home-question-${index + 1}`} type="button" aria-expanded={isOpen} aria-controls={answerId} onClick={() => {
                const nextIndex = isOpen ? null : index
                setOpenIndex(nextIndex)
                if (nextIndex !== null) {
                  document.querySelector('[data-profile-avatar]')?.scrollIntoView({ behavior: 'instant', block: 'center' })
                  window.dispatchEvent(new CustomEvent('portfolio:avatar-speech', { detail: { message: answer, expression: 'happy', target: 'profile' } }))
                }
              }}>
                <span className="question-title">{question}</span>
              </button>
              <div className="question-answer" id={answerId} role="region" aria-labelledby={`home-question-${index + 1}`} aria-hidden={!isOpen} inert={!isOpen}>
                <p>{answer}</p>
              </div>
            </div>
          })}
        </div>
      </div>
    </div>
  </section>
}
