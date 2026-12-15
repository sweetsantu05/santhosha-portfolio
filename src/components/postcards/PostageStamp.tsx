import type { CSSProperties } from 'react'
import './PostageStamp.css'

export default function PostageStamp({ image, label, size = 'selector', rotation, className = '' }: {
  image: string
  label: string
  size?: 'home' | 'selector' | 'composer' | 'mailbox'
  rotation?: string
  className?: string
}) {
  return <span className={`postage-stamp postage-stamp--${size}${className ? ` ${className}` : ''}`} style={{ '--stamp-rotation': rotation ?? '0deg' } as CSSProperties} aria-label={label}>
    <img src={image} alt="" draggable={false} loading={size === 'selector' ? 'lazy' : 'eager'} />
  </span>
}
