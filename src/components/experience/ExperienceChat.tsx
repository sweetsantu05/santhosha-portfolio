import { useEffect, useId, useRef, useState } from 'react'
import { experienceConversation } from '../../data/experienceConversation'
import { useSoundActions } from '../audio/SoundProvider'

const script = experienceConversation.flatMap(({ question, answers }) => [
  { text: question, outgoing: true, last: false },
  ...answers.map((text, i) => ({ text, outgoing: false, last: i === answers.length - 1 })),
])
export function ChatPortrait() {
  return <span className="experience-chat-avatar" aria-hidden="true"><img className="chat-avatar-light" src="/avatar/me.webp" alt="" draggable={false} /><img className="chat-avatar-dark" src="/avatar/me-dark.svg" alt="" draggable={false} /></span>
}
export default function ExperienceChat() {
  const [open, setOpen] = useState(false), [shown, setShown] = useState(0), [typing, setTyping] = useState(false), [read, setRead] = useState(-1)
  const id = useId(), control = useRef({ skip: false, flush: () => {} })
  const { playInteraction } = useSoundActions(), sound = useRef(playInteraction)
  sound.current = playInteraction
  useEffect(() => {
    if (!open) return
    let cancelled = false, timer: ReturnType<typeof setTimeout> | undefined, keyTimer: ReturnType<typeof setInterval> | undefined
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    control.current.skip = reduced
    const wait = (ms: number) => new Promise<void>(resolve => {
      if (control.current.skip || cancelled) return resolve()
      control.current.flush = () => { clearTimeout(timer); resolve() }
      timer = setTimeout(resolve, ms)
    })
    const play = (event: string) => { if (!cancelled && !reduced && !document.hidden && !control.current.skip) sound.current(event) }
    const run = async () => {
      await wait(300)
      for (let i = 0; i < script.length; i++) {
        if (cancelled) break
        const message = script[i]
        if (message.outgoing) {
          await wait(i ? 800 : 0)
          if (cancelled) break
          setShown(i + 1); play('msgOut')
          await wait(550)
          if (cancelled) break
          setRead(i); play('read'); await wait(300)
        } else {
          setTyping(true); play('key')
          keyTimer = setInterval(() => play('key'), 160)
          await wait(Math.min(1100, Math.max(450, message.text.length * 13)))
          clearInterval(keyTimer)
          if (cancelled) break
          setTyping(false); setShown(i + 1); play('msgIn'); await wait(220)
        }
      }
    }
    void run()
    return () => { cancelled = true; control.current.flush(); clearTimeout(timer); clearInterval(keyTimer) }
  }, [open])
  const finish = () => { control.current.skip = true; control.current.flush() }
  const toggle = () => {
    sound.current(open ? 'close' : 'tick')
    if (!open) { setShown(0); setRead(-1) }
    setTyping(false); setOpen(v => !v)
  }
  return <div className="experience-tldr" data-interaction-audio="owned">
    <button type="button" className="experience-tldr-button" aria-expanded={open} aria-controls={id} onClick={toggle}><svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M16.5 9a6.6 6.6 0 0 1-8.7 6.3L3 17l1.7-4.8A6.6 6.6 0 1 1 16.5 9Z" /></svg>tl;dr</button>
    <div className={`experience-chat-collapse${open ? ' is-open' : ''}`} id={id} inert={!open}>
      <div><section className="experience-chat" aria-label="Scripted conversation about my experience">
        <header className="experience-chat-head"><ChatPortrait /><div><b>santhosha</b><span>{typing ? 'typing… · scripted' : 'scripted conversation'}</span></div></header>
        <div className="experience-messages" role="log" aria-live="polite" aria-relevant="additions" onClick={finish}>
          {script.slice(0, shown).map((message, i) => <div key={i} className={`experience-message ${message.outgoing ? 'is-outgoing' : 'is-incoming'}${i === 0 || message.outgoing !== script[i - 1].outgoing ? ' first-in-group' : ''}${message.last || i === shown - 1 ? ' last-in-group' : ''}`}>
            {!message.outgoing && <ChatPortrait />}<div className="experience-bubble">{message.text}{message.outgoing && <span aria-label={read >= i ? 'read' : 'sent'} className={`experience-read${read >= i ? ' is-read' : ''}`}><svg viewBox="0 0 16 11" aria-hidden="true"><path d="M1.5 6 4.6 9.1 11.2 2.2M7.7 8.2 8.6 9.1 15.2 2.2" /></svg></span>}</div>
          </div>)}
          {typing && <div className="experience-message is-incoming experience-typing" aria-label="Typing"><ChatPortrait /><div className="experience-bubble"><i /><i /><i /></div></div>}
        </div>
        {open && shown < script.length && <button type="button" className="experience-finish" onClick={finish}>show the whole conversation <span aria-hidden="true">↓</span></button>}
      </section></div>
    </div>
  </div>
}
