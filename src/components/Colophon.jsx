import { useRef, useState } from 'react'
import { Link } from 'react-router'
import Seal from './Seal.jsx'
import { Fade, Lines } from './Reveal.jsx'
import { brand } from '../config/brand.js'
import { teas } from '../data/teas.js'
import { gsap, prefersReduced, useGSAP } from '../lib/motion.js'
import { useI18n } from '../i18n/index.jsx'

const texts = [{ text: brand.hanzi, lang: brand.hanziLang }, ...teas.map((tea) => ({ text: tea.hanzi }))]
const spots = [[36, 24], [30, 70], [66, 16], [22, 42], [56, 82], [44, 56]]

// Collectors' seals are part of the painting. Visitors can press their own.
export default function Colophon() {
  const { t } = useI18n()
  const [stamps, setStamps] = useState([])
  const root = useRef(null), id = useRef(0)
  const press = (x, y) => { const n = id.current++; setStamps((s) => [...s.slice(-11), { id: n, x, y, ...texts[n % texts.length], tilt: ((n * 37) % 13) - 6 }]) }
  const onPainting = (e) => { const r = e.currentTarget.getBoundingClientRect(); press(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100) }
  const land = (el) => {
    if (!el || el.dataset.run || prefersReduced()) return
    el.dataset.run = '1'; gsap.fromTo(el.firstChild, { scale: 2.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'power4.in' })
    gsap.fromTo('.colophon-art img', { x: 0 }, { keyframes: { x: [0, -2, 1.5, 0] }, duration: 0.18, delay: 0.28 })
  }
  useGSAP(() => {
    if (prefersReduced()) return
    gsap.fromTo('.colophon-art', { clipPath: 'inset(0% 0% 0% 88%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.colophon-art', start: 'top 92%', end: 'top 28%', scrub: 0.5 } })
  }, { scope: root })
  return (
    <section className="colophon" ref={root} aria-labelledby="colophon-title">
      <div className="colophon-art" onClick={onPainting}>
        <img src="/media/art/finches.webp" alt={t('colophon.alt')} loading="lazy" width="2048" height="1256" />
        {stamps.map((s) => <span key={s.id} ref={land} className="colophon-stamp" style={{ left: `${s.x}%`, top: `${s.y}%`, rotate: `${s.tilt}deg` }}><Seal text={s.text} lang={s.lang} /></span>)}
      </div>
      <div className="colophon-copy">
        <Lines id="colophon-title">{t('colophon.title')}</Lines>
        <div><Fade as="p">{t('colophon.body')}</Fade>
          <div className="colophon-actions">
            <Link to="/teas" className="btn btn-seal"><span>{t('colophon.cta')}</span></Link>
            <button type="button" className="brush-link" onClick={() => press(...spots[id.current % spots.length])}>{t('colophon.press')}</button>
            {stamps.length > 0 && <button type="button" className="brush-link" onClick={() => setStamps([])}>{t('colophon.clear')}</button>}
          </div>
          <p className="colophon-hint">{t('colophon.hint')}</p></div>
      </div>
    </section>
  )
}
