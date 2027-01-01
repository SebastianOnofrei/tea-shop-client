import { useEffect, useRef } from 'react'
import { drawBowl, fitCanvas } from '../lib/teaBowl.js'

/** A still cup of this tea at its right strength. */
export default function Liquor({ tea, radius = 0.4, empty = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const draw = () => { if (!ref.current) return; const { ctx, w, h } = fitCanvas(ref.current); if (w) drawBowl(ctx, w, h, { liquor: tea?.liquor, radius, fill: empty ? 0 : 1 }) }
    const ro = new ResizeObserver(draw); ro.observe(ref.current); return () => ro.disconnect()
  }, [tea, radius, empty])
  return <canvas ref={ref} className="liquor" aria-hidden="true" />
}
