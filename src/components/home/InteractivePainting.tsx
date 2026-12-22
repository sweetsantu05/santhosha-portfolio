import { useEffect, useRef, useState } from 'react'
import { useSoundActions, useSoundState } from '../audio/SoundProvider'
import { paintings } from '../../data/artwork'
import { createPainterlyRenderer } from './painterlyRenderer'

/** One renderer owns all four paintings and retains the previous frame during transitions. */
export default function InteractivePainting({ index, onPaintingChange }: { index: number; onPaintingChange: (index: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const initialIndex = useRef(index)
  const changeRef = useRef(onPaintingChange); changeRef.current = onPaintingChange
  const sound = useSoundActions(), { muted } = useSoundState(), soundRef = useRef({ ...sound, muted }); soundRef.current = { ...sound, muted }
  const [fallback, setFallback] = useState<string | null>(null)
  useEffect(() => {
    const renderer = createPainterlyRenderer({
      root: stageRef.current!, canvas: canvasRef.current!, initialIndex: initialIndex.current,
      onPaintingChange: next => { setFallback(null); changeRef.current(next) }, onError: setFallback,
      audio: {
        get ready() { return !soundRef.current.muted },
        play: (event, options) => soundRef.current.playInteraction(event, options.x, options.strength),
        ruffle: (strength, x) => soundRef.current.rufflePainting(strength, x),
      },
    })
    return () => renderer.dispose()
  }, [])
  return <div className="goldfish-media" ref={stageRef}>
    {fallback && <img className="goldfish-fallback" src={fallback} alt={`Original painting: ${paintings[index].title}`} />}
    <canvas ref={canvasRef} className="goldfish-canvas" role="button" tabIndex={0} aria-label={`Interactive painting, ${paintings[index].title}. Move over it to ruffle the paint; click for another.`} />
  </div>
}
