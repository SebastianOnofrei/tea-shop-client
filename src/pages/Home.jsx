import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import FilmStage from '../components/FilmStage.jsx'
import { canPlayFilm } from '../film/FilmCanvas.jsx'
import { film } from '../config/brand.js'
import Handscroll from '../components/Handscroll.jsx'
import Ritual from '../components/Ritual.jsx'
import Values from '../components/Values.jsx'
import Colophon from '../components/Colophon.jsx'
import { Fade, Lines, useEntered } from '../components/Reveal.jsx'
import { teas } from '../data/teas.js'
import { SplitText, gsap, prefersReduced, useGSAP } from '../lib/motion.js'
import { useI18n } from '../i18n/index.jsx'
import { useTitle } from '../lib/useTitle.js'

function Hero() {
  const { t } = useI18n()
  const entered = useEntered()
  const [cinema, setCinema] = useState(false)
  const watch = useRef(null), was = useRef(false)
  useEffect(() => { if (was.current && !cinema) watch.current.focus(); was.current = cinema }, [cinema])
  return (
    <section className="hero" aria-labelledby="hero-title">
      <FilmStage cinema={cinema} onClose={() => setCinema(false)} started={entered}>
        <div className="hero-copy">
          <h1 id="hero-title">{t('hero.title').map((line, i) => <Lines as="span" key={line} immediate delay={0.95 + i * 0.14}>{`${line} `}</Lines>)}</h1>
          <Fade className="hero-side" immediate delay={1.5}>
            <p>{t('hero.lead')}</p>
            <div className="hero-actions">
              <Link to="/teas" className="btn btn-seal"><span>{t('hero.cta')}</span></Link>
              {(film.videoSrc || canPlayFilm()) && <button type="button" className="brush-link" ref={watch} onClick={() => setCinema(true)}>{t('hero.watch')}</button>}
            </div>
          </Fade>
        </div>
      </FilmStage>
    </section>
  )
}

function Opening() {
  const { t } = useI18n(), ref = useRef(null)
  useGSAP(() => {
    if (prefersReduced()) return
    const split = SplitText.create(ref.current, { type: 'words' })
    gsap.fromTo(split.words, { opacity: 0.14 }, { opacity: 1, stagger: 0.06, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 78%', end: 'bottom 48%', scrub: 0.4 } })
  })
  return <section className="opening"><p ref={ref}>{t('opening.text')}</p></section>
}

function Glimpse() {
  const { t, money } = useI18n(), root = useRef(null)
  useGSAP(() => {
    if (prefersReduced()) return
    gsap.utils.toArray('.fan').forEach((el, i) => gsap.fromTo(el.querySelector('img'), { rotation: -14 - i * 3, scale: 1.16 }, { rotation: 8, scale: 1.04, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 } }))
  }, { scope: root })
  return (
    <section className="glimpse" ref={root} aria-labelledby="glimpse-title">
      <div className="glimpse-head"><Lines id="glimpse-title">{t('glimpse.title')}</Lines><Fade><p>{t('glimpse.lead')}</p><Link to="/teas" className="brush-link">{t('glimpse.all')}</Link></Fade></div>
      <ul className="fans">
        {teas.map((tea) => (
          <li key={tea.id} className="fan"><Link to={`/teas/${tea.slug}`}>
            <span className="fan-mount" data-tilt data-sheen><img src={tea.photos[0].small} alt="" loading="lazy" width="520" height="520" /></span>
            <span className="fan-hanzi" lang="zh-Hant" aria-hidden="true">{tea.hanzi}</span>
            <span className="fan-name">{t(`teas.${tea.id}.name`)}</span><span className="fan-line">{t(`teas.${tea.id}.line`)}</span><span className="fan-price">{t('shop.from')} {money(tea.variants[0].price)}</span>
          </Link></li>
        ))}
      </ul>
    </section>
  )
}

export default function Home() {
  useTitle('')
  return <div className="home"><Hero /><Opening /><Handscroll /><Ritual /><Values /><Glimpse /><Colophon /></div>
}
