import { useState } from 'react'
import { homeQuestions } from '../../data/homeQuestions'
import './QuestionAnswers.css'
import './QuestionAnswers.css'

export default function QuestionAnswers() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  return <section className="home-section qa-section" aria-labelledby="qa-title" data-section-reveal>
    <div className="home-section-heading"><span className="home-eyebrow">01 / a few questions</span><h2 id="qa-title">Ask me<br />something.</h2></div>
    <div className="home-section-content">
      <p className="qa-intro">A few things you might be curious about.</p>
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
  </section>
}
