import type { ReactNode } from 'react'

export default function CaseSection({ id, title, label, children }: { id: string; title: string; label?: string; children: ReactNode }) {
  return <section className="case-section" aria-labelledby={`${id}-title`}><div className="case-section-heading" data-reveal><h2 id={`${id}-title`}>{title}</h2>{label && <span>{label}</span>}</div><div data-reveal data-reveal-delay="0.08">{children}</div></section>
}
