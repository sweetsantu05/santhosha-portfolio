import { useEffect, useState } from 'react'
const formatter = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'long', hour: 'numeric', minute: '2-digit', hour12: true })
export default function BengaluruClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const timer = window.setInterval(() => setNow(new Date()), 30_000); return () => window.clearInterval(timer) }, [])
  const parts = formatter.formatToParts(now)
  const part = (name: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === name)?.value.toLowerCase() ?? ''
  return <time className="bengaluru-clock" dateTime={now.toISOString()}>{part('hour')}:{part('minute')} {part('dayPeriod')} · {part('weekday')}</time>
}
