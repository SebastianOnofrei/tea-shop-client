import { useRef, useState } from 'react'
import { Link } from 'react-router'
import Odometer from '../components/Odometer.jsx'
import { Fade, Lines, useEntered } from '../components/Reveal.jsx'
import { useSealStage } from '../components/SealStage.jsx'
import { teas } from '../data/teas.js'
import { gsap, prefersReduced, useGSAP } from '../lib/motion.js'
import { useI18n } from '../i18n/index.jsx'
import { useTitle } from '../lib/useTitle.js'

// One leaf of a folding screen. Closed, it is a picture with the tea's name on
// a title slip; open, it is a small counter where you can choose a weight and buy.
function Leaf({ tea, on, open }) {
  const { t, money } = useI18n(), { addTea } = useSealStage(), face = useRef(null), [grams, setGrams] = useState(50)
  const text = (key) => t(`teas.${tea.id}.${key}`), variant = tea.variants.find((v) => v.grams === grams), photo = tea.photos[0]
  return (
    <li className={`leaf ${on ? 'on' : ''}`} onPointerEnter={(e) => e.pointerType === 'mouse' && open()} onFocus={open} onClick={open}>
      <div className="leaf-face" data-sheen ref={face}>
        <img className="leaf-photo" src={photo.src} alt={t(`alts.${photo.altKey}`)} width="1000" height="1000" />
        <i className="leaf-shade" /><i className="leaf-frame" />
        <span className="leaf-hanzi" lang="zh-Hant" aria-hidden="true">{tea.hanzi}</span>
        <p className="leaf-tag" aria-hidden="true">{text('name')}<span>{t('shop.from')} {money(tea.variants[0].price)}</span></p>
        <div className="leaf-open">
          <h2><Link to={`/teas/${tea.slug}`}>{text('name')}</Link></h2>
          <p className="leaf-line">{text('line')}</p>
          <ul className="leaf-notes">{text('notes').map((n) => <li key={n}>{n}</li>)}</ul>
          <div className="leaf-weights" role="group" aria-label={`${t('product.weight')}, ${text('name')}`}>{tea.variants.map((v) => <button key={v.grams} type="button" aria-pressed={v.grams === grams} onClick={() => setGrams(v.grams)}>{v.grams} g</button>)}</div>
          <div className="leaf-buy">
            <Odometer className="leaf-price">{money(variant.price)}</Odometer>
            <button type="button" className="btn btn-seal" aria-label={`${t('product.add')}, ${text('name')}, ${grams} g`} onClick={() => addTea(tea, grams, 1, face.current)}><span>{t('product.add')}</span></button>
            <Link to={`/teas/${tea.slug}`} className="brush-link" aria-label={`${t('shop.view')}, ${text('name')}`}>{t('shop.view')}</Link>
          </div>
        </div>
        <i className="leaf-shutter" />
      </div>
    </li>
  )
}

export default function Shop() {
  const { t } = useI18n(), [active, setActive] = useState(0), screen = useRef(null), entered = useEntered()
  useTitle(t('shop.title'))
  useGSAP(() => {
    if (!entered || prefersReduced()) return
    gsap.fromTo('.leaf-shutter', { scaleY: 1 }, { scaleY: 0, duration: 1.15, ease: 'brush', stagger: 0.09, delay: 0.45 })
    gsap.fromTo('.leaf-photo', { scale: 1.3 }, { scale: 1, duration: 1.7, ease: 'brush', stagger: 0.09, delay: 0.45, clearProps: 'transform' })
  }, { scope: screen, dependencies: [entered] })
  return (
    <div className="shop page">
      <header className="shop-head"><Lines as="h1" immediate delay={0.25}>{t('shop.title')}</Lines><Fade as="p" immediate delay={0.5}>{t('shop.lead')}</Fade></header>
      <ul className="screen" ref={screen}>{teas.map((tea, i) => <Leaf key={tea.id} tea={tea} on={i === active} open={() => setActive(i)} />)}</ul>
      <p className="shop-note">{t('shop.note')}</p>
    </div>
  )
}
