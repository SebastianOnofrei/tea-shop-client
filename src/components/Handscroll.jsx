import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { gsap, prefersReduced, useGSAP, useReducedMotion } from '../lib/motion.js'
import { useI18n } from '../i18n/index.jsx'

// Real dimensions, so the scroll's length is right before the images load.
const art = {
  trees: { src: '/media/art/trees-silk.webp', width: 2048, height: 1277, alt: 1 },
  mountains: { src: '/media/art/mountains-silk.webp', width: 2048, height: 1071, alt: 2 },
  finches: { src: '/media/art/finches-silk.webp', width: 2048, height: 1256, alt: 0 },
}

// Two thousand years of tea, oldest first. Pinned, and driven by the page scroll:
// it opens from right to left, as a real handscroll does, so the oldest chapter is
// on the far right and today is on the far left. A thread below keeps the date.
export default function Handscroll() {
  const { t } = useI18n(), chapters = t('story.chapters')
  const root = useRef(null), track = useRef(null), reduced = useReducedMotion(), [now, setNow] = useState(-1)

  useGSAP(() => {
    if (prefersReduced()) return
    const distance = () => track.current.scrollWidth - window.innerWidth
    // the thread and the year follow the chapter crossing the middle of the screen
    let middles = []
    const thread = root.current.querySelector('.era-thread i')
    const measure = () => { const from = track.current.getBoundingClientRect().right; middles = gsap.utils.toArray('.chapter', root.current).map((el) => { const r = el.getBoundingClientRect(); return from - r.right + r.width / 2 }) }
    const keepDate = (self) => {
      if (!middles.length) return
      const last = middles.length - 1, x = self.progress * distance() + window.innerWidth * (0.5 + 0.3 * self.progress)
      let i = middles.findIndex((m) => m > x); if (i < 0) i = last + 1
      const between = i === 0 ? 0 : i > last ? last : i - 1 + (x - middles[i - 1]) / (middles[i] - middles[i - 1])
      thread.style.transform = `scaleX(${self.progress > 0.995 ? 1 : between / last})`
      setNow(self.progress > 0.995 ? last : x < middles[0] - window.innerWidth * 0.3 ? -1 : Math.round(between))
    }
    const slide = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: true, invalidateOnRefresh: true, anticipatePin: 1, onRefresh: measure, onUpdate: keepDate } })
    slide.to(track.current, { x: distance, duration: 1 }, 0)
      .fromTo('.roll-left', { scaleX: 1 }, { scaleX: 0.3, duration: 1 }, 0)
      .fromTo('.roll-right', { scaleX: 0.3 }, { scaleX: 1, duration: 1 }, 0)
    gsap.utils.toArray('.chapter').forEach((el) => {
      const on = (start, end, scrub) => ({ trigger: el, containerAnimation: slide, horizontal: true, start, end, scrub })
      gsap.fromTo(el.querySelector('.chapter-glyph'), { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: on('right left', 'left right', true) })
      gsap.from(el.querySelectorAll('.chapter-text > *'), { opacity: 0, y: 30, duration: 0.9, stagger: 0.09, ease: 'power2.out', scrollTrigger: { ...on('right 24%', 'left right', false), toggleActions: 'play none none none' } })
    })
  }, { scope: root, dependencies: [reduced], revertOnUpdate: true })

  return (
    <section className={`story ${reduced ? 'is-still' : ''}`} id="story" ref={root} aria-labelledby="story-title">
      <div className="story-track" ref={track}>
        <div className="story-intro"><h2 id="story-title">{t('story.title')}</h2><p>{t('story.lead')}</p></div>
        {chapters.map((c) => (
          <div className="story-part" key={c.title}>
            <article className={`chapter is-${c.tone}`}>
              <span className="chapter-glyph" lang={c.lang} aria-hidden="true">{c.glyph}</span>
              <div className="chapter-text"><p className="chapter-date">{c.date}</p><p className="chapter-era">{c.era}</p><h3>{c.title}</h3><p>{c.body}</p>{c.cta && <Link to="/teas" className="btn btn-seal"><span>{c.cta}</span></Link>}</div>
            </article>
            {c.art && <div className="story-art"><img {...art[c.art]} alt={t('film.plates')[art[c.art].alt]} loading="lazy" /></div>}
          </div>
        ))}
      </div>
      <i className="roll roll-left" aria-hidden="true" /><i className="roll roll-right" aria-hidden="true" />
      <div className="era" aria-hidden="true">
        <div className="era-thread"><i /></div>
        <ol>{chapters.map((c, i) => <li key={c.title} className={i === now ? 'on' : i < now ? 'past' : ''}>{c.short}</li>)}</ol>
      </div>
    </section>
  )
}
