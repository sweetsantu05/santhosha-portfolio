import { useEffect, useState } from 'react'

function getBengaluruTime() {
  return new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date())
}

export default function BengaluruClock() {
  const [time, setTime] = useState(getBengaluruTime)
  useEffect(() => {
    const timer = window.setInterval(() => setTime(getBengaluruTime()), 30_000)
    return () => window.clearInterval(timer)
  }, [])
  return <time className="bengaluru-clock" dateTime={new Date().toISOString()}>{time}</time>
}