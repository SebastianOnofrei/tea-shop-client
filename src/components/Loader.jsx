import { useEffect, useRef } from 'react'
import { gsap, prefersReduced } from '../lib/motion.js'
import { fitCanvas } from '../lib/teaBowl.js'
import { activeLoader, loaders } from '../lib/loaders.js'
import { filmPlates } from '../film/FilmCanvas.jsx'
import { useI18n } from '../i18n/index.jsx'

const MIN_MS = 2400, MAX_MS = 6500
const image = (src) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = src })

// Follows real progress (fonts and the film's plates), never shorter than MIN_MS
// and never longer than MAX_MS. The drawing comes from lib/loaders.js.
export default function Loader({ onDone, withFilm, kind = activeLoader() }) {
  const { t } = useI18n()
  const root = useRef(null), canvas = useRef(null), count = useRef(null), done = useRef(onDone)
  const { draw, full, sinks } = loaders[kind]
  useEffect(() => { done.current = onDone })

  useEffect(() => {
    const still = prefersReduced()
    const jobs = [document.fonts.load('1em "Imbue"'), document.fonts.load('1em "Ysabeau"'), document.fonts.load('1em "Noto Serif TC"', '茶'), document.fonts.load('600 1em "Shippori Mincho"', '茶'), ...(withFilm ? filmPlates() : ['/media/tea/white-1-s.webp']).map(image)]
    let loaded = 0, shown = 0, finished = false, raf = 0
    jobs.forEach((job) => Promise.resolve(job).catch(() => {}).then(() => { loaded++ }))
    const start = performance.now(); let last = start

    const leave = () => {
      if (sinks && !still) {
        // the bowl shrinks to a last drop, and the scroll opens from where it fell
        gsap.timeline({ onComplete: () => done.current() })
          .to(root.current.querySelector('.loader-text'), { autoAlpha: 0, y: -8, duration: 0.3 })
          .to(canvas.current, { scale: 0.05, duration: 0.6, ease: 'power3.in' }, 0.05)
          .to(canvas.current, { autoAlpha: 0, duration: 0.12 }, 0.53)
        return
      }
      const tl = gsap.timeline({ onComplete: () => done.current() }).to(root.current.querySelector('.loader-text'), { autoAlpha: 0, y: still ? 0 : -8, duration: 0.3 })
      // the gate hands over to the real doors behind it, already in the same place
      if (!full && !still) tl.to(canvas.current, { scale: 1.12, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 0.1)
      tl.to(root.current, { autoAlpha: 0, duration: full ? 0.01 : 0.45 }, full ? 0.25 : 0.45)
    }
    const frame = (now) => {
      if (!canvas.current) return // unmounted between frames
      const elapsed = now - start, dt = Math.min(0.05, (now - last) / 1000); last = now
      const target = elapsed > MAX_MS ? 1 : Math.min(loaded / jobs.length, Math.min(1, elapsed / MIN_MS))
      shown += (target - shown) * (1 - Math.exp(-dt * 7)); if (target - shown < 0.004) shown = target
      const { ctx, w, h } = fitCanvas(canvas.current, full ? 1.5 : 2)
      ctx.clearRect(0, 0, w, h); ctx.save(); draw(ctx, w, h, shown, still ? 0 : elapsed / 1000); ctx.restore()
      count.current.textContent = Math.round(shown * 100)
      if (shown >= 1 && !finished) { finished = true; leave() }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    // background tabs do not run frames: never leave anyone stuck behind the loader
    const rescue = setTimeout(() => { if (!finished) { finished = true; done.current() } }, MAX_MS + 2500)
    return () => { cancelAnimationFrame(raf); clearTimeout(rescue) }
  }, [withFilm, draw, full, sinks])

  return (
    <div className={`loader ${full ? 'is-full' : ''}`} ref={root} role="status" aria-label={t('loader.label')}>
      <canvas ref={canvas} aria-hidden="true" />
      <p className="loader-text" aria-hidden="true"><span>{t('loader.label')}</span><span ref={count} className="loader-count">0</span></p>
    </div>
  )
}
