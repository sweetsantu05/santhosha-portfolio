type Decision = { title: string; evidence: string; tradeoff: string; rationale?: string }

export default function DecisionSection({ decisions }: { decisions: Decision[] }) {
  return <div className="decision-list">{decisions.map((decision, index) => <article className="decision-row" key={decision.title}><span className="decision-index">0{index + 1}</span><div><h3>{decision.title}</h3><p>{decision.evidence}</p>{decision.rationale && <p className="decision-rationale">{decision.rationale}</p>}<p className="decision-tradeoff"><b>limit</b> {decision.tradeoff}</p></div></article>)}</div>
}
