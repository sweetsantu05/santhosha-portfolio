import { useId, useState } from 'react'
import { experience } from '../../data/experience'
import { engineeringContributions } from '../../data/aboutWork'
import ExperienceChat from './ExperienceChat'
import './Experience.css'

export default function ExperienceDetails({ children }: { children?: React.ReactNode }) {
  const [expanded, setExpanded] = useState(false), id = useId(), job = experience[0]
  const bullet = (item: typeof engineeringContributions[number]) => <li key={item.title}><strong>{item.title.toLowerCase()}.</strong> {item.text}</li>
  return <div className="wise-experience">
    <div className="wise-company"><span className="wise-work-mark" aria-label="Wise Work monogram">W</span><div className="wise-company-copy"><div><h3>{job.company.toLowerCase()}</h3><span className="experience-status">completed</span></div><p>{job.title.toLowerCase()}</p></div><div className="wise-company-meta"><span>{job.location.toLowerCase()}</span><span>{job.periodShort}</span></div></div>
    <ExperienceChat />
    <p className="wise-role-summary">{job.summary}</p>
    <ul className="wise-contributions">{engineeringContributions.slice(0, 3).map(bullet)}</ul>
    <div id={id} className={`wise-long-collapse${expanded ? ' is-open' : ''}`} inert={!expanded}><div><ul className="wise-contributions">{engineeringContributions.slice(3).map(bullet)}</ul></div></div>
    <button type="button" className="long-version-trigger wise-long-trigger" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(v => !v)}>{expanded ? 'show less' : 'the long version'} <span aria-hidden="true">⌄</span></button>
    {children}
  </div>
}
