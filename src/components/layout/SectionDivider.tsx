import './SectionDivider.css'

/** The reference uses short dotted fields between, rather than a single rule above, major sections. */
export default function SectionDivider({ variant }: { variant?: 'profile' }) {
  return <div className={`section-divider${variant === 'profile' ? ' profile-separator' : ''}`} aria-hidden="true" />
}
