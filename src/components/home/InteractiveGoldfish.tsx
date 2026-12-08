import { useEffect, useRef } from 'react'

/** Re-renders a local copy of the approved painting with a short-lived, pointer-local paint displacement. */
export default function InteractiveGoldfish() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const stage = stageRef.current!
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    if (!context) return
    const source = new Image()
    source.src = '/artwork/goldfish-reference-canvas.png'
    let base: ImageData | null = null
    let output: ImageData | null = null
    let frame = 0
    let lastFrame = 0
    let lastPoint = { x: 0, y: 0, time: 0 }
    let movement = { x: 1, y: 0, force: 0 }
    let pointer = { x: 0, y: 0 }
    let lastMove = 0
    let visible = false
    let disposed = false
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    function paintBase() {
      if (!source.complete || !source.naturalWidth) return
      const rect = stage.getBoundingClientRect()
      const width = 720
      const height = Math.max(240, Math.round(width * rect.height / Math.max(1, rect.width)))
      canvas.width = width
      canvas.height = height
      const scale = Math.max(width / source.naturalWidth, height / source.naturalHeight)
      const drawWidth = source.naturalWidth * scale
      const drawHeight = source.naturalHeight * scale
      context.clearRect(0, 0, width, height)
      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = 'high'
      context.drawImage(source, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight)
      base = context.getImageData(0, 0, width, height)
      output = context.createImageData(width, height)
    }

    function sample(x: number, y: number, channel: number) {
      if (!base) return 0
      const maxX = canvas.width - 1; const maxY = canvas.height - 1
      const px = Math.max(0, Math.min(maxX, x)); const py = Math.max(0, Math.min(maxY, y))
      const x0 = Math.floor(px); const y0 = Math.floor(py)
      const x1 = Math.min(maxX, x0 + 1); const y1 = Math.min(maxY, y0 + 1)
      const fx = px - x0; const fy = py - y0
      const a = base.data[(y0 * canvas.width + x0) * 4 + channel]
      const b = base.data[(y0 * canvas.width + x1) * 4 + channel]
      const c = base.data[(y1 * canvas.width + x0) * 4 + channel]
      const d = base.data[(y1 * canvas.width + x1) * 4 + channel]
      return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
    }

    function render(time: number) {
      frame = 0
      if (disposed || !visible || document.hidden || !base || !output) return
      if (time - lastFrame < 32) { frame = requestAnimationFrame(render); return }
      lastFrame = time
      if (reducedMotion.matches) { context.putImageData(base, 0, 0); return }
      const amount = Math.max(0, 1 - (time - lastMove) / 600) * movement.force
      if (amount < .008) { context.putImageData(base, 0, 0); return }
      output.data.set(base.data)
      const width = canvas.width; const height = canvas.height
      const radiusX = Math.max(48, width * .16); const radiusY = Math.max(48, height * .42)
      const cx = pointer.x; const cy = pointer.y
      const left = Math.max(0, Math.floor(cx - radiusX)); const right = Math.min(width - 1, Math.ceil(cx + radiusX))
      const top = Math.max(0, Math.floor(cy - radiusY)); const bottom = Math.min(height - 1, Math.ceil(cy + radiusY))
      const dirX = movement.x; const dirY = movement.y; const perpX = -dirY; const perpY = dirX
      for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
        const nx = (x - cx) / radiusX; const ny = (y - cy) / radiusY
        const distance = nx * nx + ny * ny; const index = (y * width + x) * 4
        if (distance >= 1) {
          output.data[index] = base.data[index]; output.data[index + 1] = base.data[index + 1]
          output.data[index + 2] = base.data[index + 2]; output.data[index + 3] = base.data[index + 3]
          continue
        }
        const mask = (1 - distance) ** 1.7
        const cross = (x - cx) * perpX + (y - cy) * perpY
        const grain = Math.sin(cross * .16 + (x + y) * .035) * 2.4 * mask
        const push = amount * mask * (5 + Math.min(1.5, movement.force) * 8)
        const sx = x - dirX * push + perpX * grain; const sy = y - dirY * push + perpY * grain
        output.data[index] = sample(sx, sy, 0); output.data[index + 1] = sample(sx, sy, 1)
        output.data[index + 2] = sample(sx, sy, 2); output.data[index + 3] = sample(sx, sy, 3)
      }
      context.putImageData(output, 0, 0)
      if (amount > .008) frame = requestAnimationFrame(render)
    }

    function onPointerMove(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width * canvas.width
      const y = (event.clientY - rect.top) / rect.height * canvas.height
      const now = performance.now(); const dt = Math.max(16, now - lastPoint.time)
      const dx = x - lastPoint.x; const dy = y - lastPoint.y; const distance = Math.hypot(dx, dy)
      if (distance > .1) {
        const speed = Math.min(1.5, distance / dt)
        movement = { x: dx / distance, y: dy / distance, force: Math.min(1.35, .4 + speed * 1.6) }
      }
      pointer = { x, y }; lastPoint = { x, y, time: now }; lastMove = now
      if (!frame && visible) frame = requestAnimationFrame(render)
    }
    function onPointerLeave() { movement = { ...movement, force: Math.min(movement.force, .8) }; lastMove = performance.now() - 120 }
    function onVisibility() {
      if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0 }
      else if (!document.hidden && visible && base && !frame) { context.putImageData(base, 0, 0); frame = requestAnimationFrame(render) }
    }
    function onMotionPreference() {
      if (reducedMotion.matches && frame) { cancelAnimationFrame(frame); frame = 0; if (base) context.putImageData(base, 0, 0) }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible && frame) { cancelAnimationFrame(frame); frame = 0 }
    }, { rootMargin: '60px' })
    const resize = new ResizeObserver(() => { paintBase(); if (visible && base) context.putImageData(base, 0, 0) })
    observer.observe(stage); resize.observe(stage)
    source.onload = () => { paintBase(); if (visible && base) context.putImageData(base, 0, 0) }
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerleave', onPointerLeave)
    document.addEventListener('visibilitychange', onVisibility)
    reducedMotion.addEventListener('change', onMotionPreference)
    if (source.complete) paintBase()
    return () => {
      disposed = true
      if (frame) cancelAnimationFrame(frame)
      observer.disconnect(); resize.disconnect()
      canvas.removeEventListener('pointermove', onPointerMove); canvas.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility); reducedMotion.removeEventListener('change', onMotionPreference)
      source.onload = null
    }
  }, [])

  return <div className="goldfish-media" ref={stageRef}>
    <img className="goldfish-fallback" src="/artwork/goldfish-reference-canvas.png" alt="A colorful painterly goldfish swimming across a blue, orange, and green background" draggable={false} />
    <canvas ref={canvasRef} className="goldfish-canvas" aria-hidden="true" />
  </div>
}
