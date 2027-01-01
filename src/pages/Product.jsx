import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import Liquor from '../components/Liquor.jsx'
import Odometer from '../components/Odometer.jsx'
import Quantity from '../components/Quantity.jsx'
import Steep from '../components/Steep.jsx'
import { Fade, Lines } from '../components/Reveal.jsx'
import { useSealStage } from '../components/SealStage.jsx'
import { teaBySlug, teas } from '../data/teas.js'
import { gsap, prefersReduced } from '../lib/motion.js'
import { useI18n } from '../i18n/index.jsx'
import { useTitle } from '../lib/useTitle.js'
import NotFound from './NotFound.jsx'

function Gallery({ tea, stage }) {
  const { t } = useI18n()
  const [index, setIndex] = useState(0), [previous, setPrevious] = useState(null), top = useRef(null)
  const slides = [...tea.photos, { liquor: true }]
  const choose = (i) => { if (i === index) return; setPrevious(index); setIndex(i) }
  useEffect(() => {
    if (previous === null || prefersReduced()) return
    const tween = gsap.fromTo(top.current, { '--r': 0 }, { '--r': 1, duration: 1.05, ease: 'power3.out', onComplete: () => setPrevious(null) })
    return () => tween.kill()
  }, [index]) // eslint-disable-line
  const view = (i) => slides[i].liquor
    ? <div className="gallery-liquor" role="img" aria-label={t('product.liquor')}><Liquor tea={tea} /></div>
    : <img src={slides[i].src} alt={t(`alts.${slides[i].altKey}`)} width="1000" height="1000" fetchPriority={i === 0 ? 'high' : undefined} />
  return (
    <div className="gallery" role="group" aria-label={t('product.gallery')}>
      <div className="gallery-mount" ref={stage} data-water>
        {previous !== null && <div className="gallery-slide" aria-hidden="true">{view(previous)}</div>}
        <div className="gallery-slide gallery-top" ref={top} key={index}>{view(index)}</div>
      </div>
      <ul className="thumbs">{slides.map((s, i) => <li key={i}><button type="button" aria-label={t('product.showPhoto', { n: i + 1 })} aria-pressed={i === index} onClick={() => choose(i)}>{s.liquor ? <Liquor tea={tea} radius={0.5} /> : <img src={s.small} alt="" width="120" height="120" />}</button></li>)}</ul>
      <p className="gallery-note">{slides[index].liquor ? t('product.liquor') : t('product.photoNote')}</p>
    </div>
  )
}

export default function Product() {
  const { slug } = useParams(), tea = teaBySlug(slug)
  const { t, money } = useI18n(), { addTea } = useSealStage()
  const [grams, setGrams] = useState(50), [qty, setQty] = useState(1)
  const stage = useRef(null)
  useTitle(tea ? t(`teas.${tea.id}.name`) : t('notFound.title'))
  if (!tea) return <NotFound />

  const variant = tea.variants.find((v) => v.grams === grams), total = variant.price * qty
  const next = teas[(teas.indexOf(tea) + 1) % teas.length], { brew } = tea
  const text = (key) => t(`teas.${tea.id}.${key}`)
  return (
    <div className="product page">
      <div className="product-top">
        <Gallery tea={tea} stage={stage} />
        <div className="buy">
          <p className="buy-back"><Link to="/teas" className="brush-link small">{t('product.back')}</Link></p>
          <div className="buy-title"><Lines as="h1" immediate delay={0.25}>{text('name')}</Lines><span lang="zh-Hant" aria-hidden="true">{tea.hanzi}</span></div>
          <p className="buy-line">{text('line')}</p>
          <p className="buy-desc">{text('desc')}</p>
          <fieldset className="weights"><legend>{t('product.weight')}</legend>
            {tea.variants.map((v) => (
              <label key={v.grams} className={v.grams === grams ? 'on' : ''}>
                <input type="radio" name="weight" value={v.grams} checked={v.grams === grams} onChange={() => setGrams(v.grams)} />
                <span className="weight-heap" aria-hidden="true" style={{ '--s': Math.cbrt(v.grams / 200) }} /><span className="weight-g">{v.grams} g</span><span className="weight-p">{money(v.price)}</span>
              </label>
            ))}
          </fieldset>
          <p className="buy-pots">{t('product.pots', { n: Math.floor(grams / brew.grams), g: brew.grams })}</p>
          <div className="buy-row">
            <p className="buy-price" aria-live="polite"><strong><Odometer>{money(total)}</Odometer></strong><span>{t('product.perKg', { price: money((variant.price / grams) * 1000) })}</span></p>
            <Quantity value={qty} onChange={setQty} />
          </div>
          <button type="button" className="btn btn-seal btn-wide" onClick={() => addTea(tea, grams, qty, stage.current)}><span>{t('product.add')}</span></button>
        </div>
      </div>

      <section className="notes" aria-labelledby="notes-title"><h2 id="notes-title">{t('product.notes')}</h2><Fade as="ul" each>{text('notes').map((n) => <li key={n}>{n}</li>)}</Fade>
        <Fade className="notes-more"><p className="notes-cup">{text('cup')}</p><div><h3>{t('product.serve')}</h3><p>{text('serve')}</p></div></Fade>
      </section>

      <section className="origin" aria-labelledby="origin-title">
        <Lines id="origin-title">{t('product.origin')}</Lines>
        <Fade><dl>{t('product.originLabels').map((label, i) => <div key={label}><dt>{label}</dt><dd>{text('origin')[i]}</dd></div>)}</dl><p className="origin-note">{t('product.originNote')}</p></Fade>
      </section>

      <section className="brewing" aria-labelledby="brew-title">
        <Lines id="brew-title">{t('product.brewing')}</Lines>
        <p className="brew-method">{text('method')}</p>
        <dl className="brew-facts">
          <div><dt>{t('steep.temp')}</dt><dd>{brew.tempC} °C</dd></div>
          <div><dt>{t('steep.grams')}</dt><dd>{t('steep.perMl', { g: brew.grams, ml: brew.ml })}</dd></div>
          <div><dt>{t('steep.time')}</dt><dd>{Math.floor(brew.seconds / 60)}:{String(brew.seconds % 60).padStart(2, '0')} min</dd></div>
          <div><dt>{t('steep.infusions')}</dt><dd>{brew.infusions}</dd></div>
        </dl>
        <Steep tea={tea} />
      </section>

      <Link to={`/teas/${next.slug}`} className="next-tea" data-moon={next.photos[0].small}><span className="next-label">{t('product.next')}</span><span className="next-name">{t(`teas.${next.id}.name`)}</span><span className="next-hanzi" lang="zh-Hant" aria-hidden="true">{next.hanzi}</span></Link>
    </div>
  )
}
