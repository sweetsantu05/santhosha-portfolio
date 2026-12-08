import type { ReactNode } from 'react'

export default function CaseSection({ id, title, label, children }: { id: string; title: string; label?: string; children: ReactNode }) {
  return <section className="case-section" aria-labelledby={`${id}-title`}><div className="case-section-heading"><h2 id={`${id}-title`}>{title}</h2>{label && <span>{label}</span>}</div>{children}</section>
}
