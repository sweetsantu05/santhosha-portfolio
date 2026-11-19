import { useState } from 'react'
import { homeQuestions } from '../../data/homeQuestions'
import './QuestionAnswers.css'

export default function QuestionAnswers() {
  const [questionsOpen, setQuestionsOpen] = useState(false)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  return <section className="qa-entry" aria-label="Questions and answers" data-section-reveal>
    <button className="qa-entry-trigger" type="button" aria-expanded={questionsOpen} aria-controls="home-qa-panel" onClick={() => {
      setQuestionsOpen((open) => !open)
      if (questionsOpen) setOpenIndex(null)
    }}>
      <span>ask me a few questions</span><span aria-hidden="true">{questionsOpen ? '−' : '↗'}</span>
    </button>
    <div className={`qa-panel${questionsOpen ? ' is-open' : ''}`} id="home-qa-panel" aria-hidden={!questionsOpen} inert={!questionsOpen}>
      <div className="qa-panel-inner">
        <h2 id="qa-title">A few things you might be curious about.</h2>
      <div className="question-list">
        {homeQuestions.map(({ question, answer }, index) => {
          const isOpen = openIndex === index
          const answerId = `home-answer-${index + 1}`
          return <div className={`question-item${isOpen ? ' is-open' : ''}`} key={question}>
            <button className="question-button" id={`home-question-${index + 1}`} type="button" aria-expanded={isOpen} aria-controls={answerId} onClick={() => setOpenIndex(isOpen ? null : index)}>
              <span className="question-index">0{index + 1}</span><span className="question-title">{question}</span><span className="question-toggle" aria-hidden="true">{isOpen ? '−' : '+'}</span>
            </button>
            <div className="question-answer" id={answerId} role="region" aria-labelledby={`home-question-${index + 1}`} aria-hidden={!isOpen}>
              <div className="question-answer-inner"><p>{answer}</p></div>
            </div>
          </div>
        })}
        </div>
      </div>
    </div>
  </section>
}
