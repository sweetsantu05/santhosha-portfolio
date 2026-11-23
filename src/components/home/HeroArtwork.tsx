import { useRef, type PointerEvent } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, motionAllowed } from '../../animations/gsap'
import PostcardLink from './PostcardLink'
import './HeroArtwork.css'

export default function HeroArtwork() {
  const stageRef = useRef<HTMLDivElement>(null)
  const fishRef = useRef<SVGGElement>(null)
  const rippleRef = useRef<SVGCircleElement>(null)
  const { contextSafe } = useGSAP({ scope: stageRef })

  const moveFish = contextSafe((event: PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current || !fishRef.current) return
    if (!motionAllowed()) {
      fishRef.current.classList.add('is-interacted')
      return
    }
    const bounds = stageRef.current.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width - .5) * 2
    const y = ((event.clientY - bounds.top) / bounds.height - .5) * 2
    gsap.to(fishRef.current, { x: x * 9, y: y * 6, rotation: x * 4, transformOrigin: '50% 50%', duration: .55, ease: 'power3.out', overwrite: true })
    const svgBounds = stageRef.current.querySelector('svg')?.getBoundingClientRect()
    if (rippleRef.current && svgBounds) gsap.to(rippleRef.current, {
      attr: { cx: ((event.clientX - svgBounds.left) / svgBounds.width) * 500, cy: 35 + ((event.clientY - svgBounds.top) / svgBounds.height) * 260 },
      scale: 1.22, opacity: .36, duration: .6, ease: 'power2.out', overwrite: true,
    })
  })

  const settleFish = contextSafe(() => {
    if (!fishRef.current) return
    if (!motionAllowed()) {
      fishRef.current.classList.remove('is-interacted')
      return
    }
    gsap.to(fishRef.current, { x: 0, y: 0, rotation: 0, duration: .85, ease: 'elastic.out(1, .55)', overwrite: true })
    if (rippleRef.current) gsap.to(rippleRef.current, { scale: .8, opacity: 0, duration: .55, ease: 'power2.out', overwrite: true })
  })

  return <div className="artwork-column" data-home-reveal>
    <div className="goldfish-stage" ref={stageRef} onPointerDown={moveFish} onPointerMove={moveFish} onPointerLeave={settleFish} onPointerUp={settleFish} aria-label="Interactive illustration of a goldfish" role="group">
      <span className="goldfish-meta">01 / 04 <i>·</i> goldfish</span>
      <svg className="goldfish-illustration" viewBox="0 35 500 260" role="img" aria-labelledby="fish-title fish-description">
        <title id="fish-title">A goldfish in a quiet pool</title>
        <desc id="fish-description">An original hand-drawn style goldfish, surrounded by fine water rings and small bubbles. Move a pointer or touch the artwork to make it swim.</desc>
        <defs>
          <radialGradient id="fish-gold" cx="34%" cy="28%" r="78%"><stop stopColor="#f5d18b"/><stop offset=".52" stopColor="#e7a653"/><stop offset="1" stopColor="#c9783e"/></radialGradient>
          <linearGradient id="fish-fin-gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f3c779"/><stop offset=".56" stopColor="#df9850"/><stop offset="1" stopColor="#bd7046"/></linearGradient>
          <pattern id="fish-grain" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".55" fill="#fff4d2" opacity=".48"/><circle cx="9" cy="7" r=".45" fill="#8f503b" opacity=".27"/><path d="M4 10l2-.5" stroke="#fff5d8" strokeWidth=".5" opacity=".42"/></pattern>
          <clipPath id="fish-body-clip"><path d="M143 164c26-38 71-59 126-56 45 2 82 20 108 55-27 35-63 53-108 56-54 4-98-16-126-55Z"/></clipPath>
          <filter id="soft-watercolor" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="8"/><feDisplacementMap in="SourceGraphic" scale="1.8"/></filter>
        </defs>
        <g className="water-brush" fill="none" strokeLinecap="round">
          <path d="M-8 98c71 5 109 21 153 13 45-8 65-38 111-43" stroke="#9bbdc4" strokeWidth="24" />
          <path d="M355 280c-41-24-78-27-117-20-47 9-76 35-121 34" stroke="#8db5aa" strokeWidth="19" />
          <path d="M408 77c-40 19-63 42-97 46-18 2-35-3-51-11" stroke="#d7aa78" strokeWidth="16" />
          <path d="M78 262c36-23 74-33 111-29" stroke="#c58f7e" strokeWidth="12" />
          <path d="M46 145c34-10 61-9 88 2m228 58c30-14 59-16 94-9" stroke="#b9a97b" strokeWidth="4" />
          <path d="M173 75c32-16 63-20 97-15m-135 151c35 15 72 19 104 15" stroke="#e2c49a" strokeWidth="2" />
        </g>
        <g className="water-lines" fill="none" stroke="currentColor" strokeWidth="1">
          <ellipse cx="250" cy="166" rx="194" ry="119" />
          <ellipse cx="250" cy="166" rx="158" ry="93" />
          <path d="M75 260c87-20 263-20 350 0M97 78c64 19 242 19 306 0" />
          <path d="M106 241c48-12 90-15 130-13M269 102c50 1 92 6 130 17" />
        </g>
        <g className="water-bubbles" fill="none" stroke="currentColor" strokeWidth="1.2">
          <circle cx="137" cy="105" r="5"/><circle cx="124" cy="89" r="2.5"/><circle cx="370" cy="219" r="4"/><circle cx="385" cy="202" r="2"/>
        </g>
        <circle ref={rippleRef} className="pointer-ripple" cx="250" cy="165" r="25" fill="none" stroke="currentColor" strokeWidth="1" opacity="0" />
        <g className="fish-shadow" transform="translate(0 9)" opacity=".13"><ellipse cx="246" cy="190" rx="102" ry="17" fill="#69513f" /></g>
        <g className="fish-group" ref={fishRef} filter="url(#soft-watercolor)">
          <path className="fish-tail" d="M158 163c-29-34-51-57-78-57 13 25 16 45-2 66 24-1 44 13 59 37 13-13 20-29 21-46Z" />
          <path className="fin-lines" d="M147 165c-23-22-37-36-63-49m71 51c-21 2-37 12-51 25m47-28c-11-24-24-39-43-53m79 15c18-29 38-42 61-40-7 19-5 33 8 45-25 3-47 1-69-5Zm6 75c24 7 47 8 70 3-7 21-23 35-48 42-4-18-11-31-22-45Z" />
          <path className="fish-fin" d="M201 126c18-29 38-42 61-40-7 19-5 33 8 45-25 3-47 1-69-5Z" />
          <path className="fish-fin" d="M207 201c24 7 47 8 70 3-7 21-23 35-48 42-4-18-11-31-22-45Z" />
          <path className="fish-body" d="M143 164c26-38 71-59 126-56 45 2 82 20 108 55-27 35-63 53-108 56-54 4-98-16-126-55Z" />
          <g clipPath="url(#fish-body-clip)" className="fish-texture"><path d="M173 105c26 39 44 77 46 126m-16-136c33 40 53 87 53 138m-17-139c36 43 57 90 60 137m-15-134c31 40 48 79 53 122m-3-112c25 33 41 64 53 101"/><path d="M148 151c52-21 125-32 214-17m-215 40c73-24 145-23 219-9m-205 32c64-17 125-15 184-4"/></g>
          <path className="fish-highlight" d="M178 146c27-24 67-35 103-32 32 2 59 12 78 28-36-16-66-21-103-18-29 2-54 10-78 22Z" />
          <path className="fish-gill" d="M292 132c-14 20-14 49 1 69" />
          <path className="fish-mouth" d="M372 160c9-2 15-1 20 3-6 5-12 7-20 5" />
          <circle className="fish-eye-ring" cx="340" cy="145" r="9" />
          <circle className="fish-eye" cx="342" cy="145" r="4.2" />
          <path className="fish-scale" d="M208 150c10-12 21-12 31 0m-12 22c11-13 23-13 34 0m-4-35c10-11 20-11 30 0m-43 53c10-10 20-10 29 0m11-21c9-11 18-11 27 0m-9 20c8-9 16-9 24 0m-87-49c8-9 16-9 24 0" />
          <path className="fish-detail" d="M158 164c-9-20-26-37-45-46m137-20c5 12 8 22 8 31m-34 89c13 9 22 16 29 25" />
        </g>
      </svg>
      <p className="artwork-instruction">I drew this. <span>Move with it.</span></p>
    </div>
    <PostcardLink />
  </div>
}
