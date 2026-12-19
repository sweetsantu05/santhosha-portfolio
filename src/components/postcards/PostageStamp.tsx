import type { CSSProperties, ReactNode } from 'react'
import './PostageStamp.css'

export function StampPaper({ size, rotation, className = '', label, children, 'aria-hidden': ariaHidden }: {
  size: 'home' | 'selector' | 'composer' | 'mailbox'
  rotation?: string
  className?: string
  label?: string
  'aria-hidden'?: boolean | 'true' | 'false'
  children: ReactNode
}) {
  return <span className={`postage-stamp postage-stamp--${size}${className ? ` ${className}` : ''}`} style={{ '--stamp-rotation': rotation ?? '0deg' } as CSSProperties} role={label ? 'img' : undefined} aria-label={label} aria-hidden={ariaHidden}>
    <span className="stamp-paper" aria-hidden="true" />
    <span className="stamp-artwork">{children}</span>
  </span>
}

export default function PostageStamp({ image, label, size = 'selector', rotation, className = '', 'aria-hidden': ariaHidden }: {
  image: string
  label: string
  size?: 'home' | 'selector' | 'composer' | 'mailbox'
  rotation?: string
  className?: string
  'aria-hidden'?: boolean | 'true' | 'false'
}) {
  return <StampPaper size={size} rotation={rotation} className={className} label={label} aria-hidden={ariaHidden}>
    <img src={image} alt="" draggable={false} loading={size === 'selector' ? 'lazy' : 'eager'} />
  </StampPaper>
}
