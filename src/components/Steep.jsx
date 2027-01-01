import { useEffect, useMemo, useRef, useState } from 'react'
import { drawBowl, fitCanvas, makeLeaves } from '../lib/teaBowl.js'
import { prefersReduced } from '../lib/motion.js'
import { useI18n } from '../i18n/index.jsx'

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** A bowl you can steep: drag time to see the liquor change, or run a real timer. */
export default function Steep({ tea }) {
  const { t } = useI18n()
  const ideal = tea.brew.seconds, max = ideal * 2
  const [seconds, setSeconds] = useState(Math.round(ideal * 0.35))
  const [running, setRunning] = useState(false)
  const canvas = useRef(null), target = useRef(0), leaves = useMemo(() => makeLeaves(7, 5 + tea.id.length * 7), [tea.id])
  useEffect(() => { target.current = seconds / ideal }, [seconds, ideal])

  useEffect(() => {
    let raf = 0, visible = false, shown = target.current, ripples = [], nextRipple = 0, last = performance.now()
    const still = prefersReduced()
    const frame = (now) => {
      if (!canvas.current) return // unmounted between frames
      raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!visible) return
      shown += (target.current - shown) * (still ? 1 : 1 - Math.exp(-dt * 6))
      if (!still) {
        if (now > nextRipple) { ripples.push({ x: (Math.random() - 0.5) * 0.9, y: (Math.random() - 0.5) * 0.9, age: 0 }); nextRipple = now + 3200 + Math.random() * 2600 }
        ripples = ripples.filter((r) => (r.age += dt / 2) < 1)
      }
      const { ctx, w, h } = fitCanvas(canvas.current, 1.5)
      drawBowl(ctx, w, h, { strength: shown < 1 ? shown : 1 + (shown - 1) * 1.1, liquor: tea.liquor, leaves, ripples, time: still ? 0 : now / 1000 })
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(canvas.current); raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [tea, leaves])

  useEffect(() => {
    if (!running) return
    const began = Date.now() // wall clock: stays right even if the tab sleeps
    const id = setInterval(() => { const s = Math.min(max, (Date.now() - began) / 1000); setSeconds(s); if (s >= max) setRunning(false) }, 200)
    return () => clearInterval(id)
  }, [running, max])

  const k = seconds / ideal
  const state = k < 0.45 ? 'light' : k < 0.9 ? 'soon' : k <= 1.2 ? 'ready' : 'over'
  return (
    <div className="steep" data-state={state}>
      <div className="steep-bowl" data-water><canvas ref={canvas} aria-hidden="true" /></div>
      <div className="steep-panel">
        <p className="steep-time" aria-hidden="true">{clock(seconds)}</p>
        <p className="steep-state" role="status" key={state}>{t(`steep.${state}`)}</p>
        <div className="steep-range" style={{ '--at': seconds / max }}>
          <input type="range" min="0" max={max} step="1" value={seconds} aria-label={t('steep.slider')} aria-valuetext={`${clock(seconds)}. ${t(`steep.${state}`)}`} onChange={(e) => { setRunning(false); setSeconds(Number(e.target.value)) }} />
          <span className="steep-mark" aria-hidden="true">{clock(ideal)}</span>
        </div>
        <button type="button" className="btn" onClick={() => { if (running) setRunning(false); else { setSeconds(0); setRunning(true) } }}>{running ? t('steep.stop') : t('steep.start')}</button>
        <p className="steep-hint">{t('steep.hint')}</p>
      </div>
    </div>
  )
}
