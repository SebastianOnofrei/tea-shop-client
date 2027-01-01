import { useEffect, useRef, useState } from 'react'
import { Fade, Lines } from './Reveal.jsx'
import { useI18n } from '../i18n/index.jsx'

export default function Values() {
  const { t } = useI18n()
  const items = t('values.items')
  const [active, setActive] = useState(0)
  const root = useRef(null)
  useEffect(() => {
    // the value crossing a line just below the middle of the screen is the active one
    const rows = [...root.current.querySelectorAll('.value')]
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(rows.indexOf(e.target))), { rootMargin: '-58% 0px -41% 0px' })
    rows.forEach((row) => io.observe(row))
    return () => io.disconnect()
  }, [])
  return (
    <section className="values" id="values" ref={root} aria-labelledby="values-title">
      <div className="values-head"><img className="values-bird" src="/media/art/parakeet-silk.webp" alt={t('values.birdAlt')} loading="lazy" width="1700" height="1297" /><Lines id="values-title">{t('values.title')}</Lines><Fade as="p">{t('values.lead')}</Fade></div>
      <div className="values-body">
        <div className="values-stage" aria-hidden="true">
          <div className="values-ink">{items.map((v, i) => <span key={v.glyph} lang={v.lang} className={i === active ? 'on' : ''}>{v.glyph}</span>)}</div>
        </div>
        <ul>
          {items.map((v, i) => (
            <li key={v.name} className={`value ${i === active ? 'on' : ''}`}>
              <h3>{v.name}</h3>
              <p className="value-origin"><span lang={v.lang}>{v.glyph}</span> <i>{v.roman}</i> <span>{v.origin}</span></p>
              <p className="value-body">{v.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
