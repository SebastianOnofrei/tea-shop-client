import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import Gaiwan from './Gaiwan.jsx'
import Odometer from './Odometer.jsx'
import Quantity from './Quantity.jsx'
import Seal from './Seal.jsx'
import { shop } from '../config/brand.js'
import { teas } from '../data/teas.js'
import { useCart } from '../lib/cart.jsx'
import { useI18n } from '../i18n/index.jsx'

/** Lines, subtotal and checkout. Used by both the drawer and the /cart page. */
export default function CartContents({ onNavigate, page = false }) {
  const { t, money } = useI18n()
  const { lines, subtotal, add, setQty, remove, restore } = useCart()
  const [undo, setUndo] = useState(null)
  const [notice, setNotice] = useState(false)
  const root = useRef(null)

  useEffect(() => { if (!undo) return; const id = setTimeout(() => setUndo(null), 7000); return () => clearTimeout(id) }, [undo])
  useEffect(() => { setNotice(false) }, [lines.length])

  const onRemove = (line, index) => { setUndo({ line, index }); remove(line.key); root.current.focus() }
  const undoBar = undo && (
    <p className="cart-undo" role="status">{t('cart.removed', { name: t(`teas.${undo.line.tea.id}.name`) })}
      <button type="button" className="brush-link" onClick={() => { restore(undo.line, undo.index); setUndo(null) }}>{t('cart.undo')}</button></p>
  )

  if (!lines.length) return (
    <div className="cart-empty" ref={root} tabIndex={-1}>
      {undoBar}
      <div className="cart-empty-head"><Gaiwan /><p className="cart-empty-title">{t('cart.empty')}</p><p>{t('cart.emptyBody')}</p></div>
      <ul className="cart-offers" aria-label={t('cart.offers')}>
        {teas.slice(0, 3).map((tea) => {
          const name = t(`teas.${tea.id}.name`), first = tea.variants[0]
          return (
            <li key={tea.id}>
              <Link to={`/teas/${tea.slug}`} onClick={onNavigate}><img src={tea.photos[0].small} alt="" width="96" height="96" /><span className="cart-name">{name}<small>{first.grams} g, {money(first.price)}</small></span></Link>
              <button type="button" className="btn btn-small" aria-label={t('cart.placeLabel', { name, g: first.grams })} onClick={() => { add(tea.id, first.grams); root.current?.focus() }}>{t('cart.place')}</button>
            </li>
          )
        })}
      </ul>
      <Link to="/teas" className="btn btn-seal" onClick={onNavigate}><span>{t('cart.emptyCta')}</span></Link>
    </div>
  )
  return (
    <div className="cart-contents" ref={root} tabIndex={-1}>
      <ul className="cart-lines">
        {lines.map((line, index) => {
          const name = t(`teas.${line.tea.id}.name`)
          return (
            <li key={line.key} className="cart-line">
              <Link to={`/teas/${line.tea.slug}`} onClick={onNavigate} className="cart-photo" tabIndex={-1} aria-hidden="true"><img src={line.tea.photos[0].small} alt="" width="96" height="96" /></Link>
              <div className="cart-line-text">
                <p className="cart-name"><Link to={`/teas/${line.tea.slug}`} onClick={onNavigate}>{name}</Link></p>
                <p className="cart-grams">{line.grams} g · {money(line.price)}</p>
                <Quantity value={line.qty} onChange={(q) => setQty(line.key, q)} label={t('cart.qtyLabel', { name, g: line.grams })} />
              </div>
              <div className="cart-line-end">
                <p className="cart-total" key={line.total}>{money(line.total)}</p>
                <button type="button" className="brush-link small" aria-label={t('cart.removeLabel', { name, g: line.grams })} onClick={() => onRemove(line, index)}>{t('cart.remove')}</button>
              </div>
              <Seal text={line.tea.hanzi} outline clean />
            </li>
          )
        })}
      </ul>
      {undoBar}
      <div className="cart-foot">
        <p className="cart-subtotal"><span>{t('cart.subtotal')}</span><strong><Odometer>{money(subtotal)}</Odometer></strong></p>
        <p className="cart-shipping">{t('cart.shipping')}</p>
        <button type="button" className="btn btn-seal" onClick={() => { if (!shop.checkoutEnabled) setNotice(true) }}><span>{t('cart.checkout')}</span></button>
        <div role="status">{notice && <p className="cart-notice">{t('cart.checkoutOff')}</p>}</div>
        {!page && <Link to="/cart" className="brush-link" onClick={onNavigate}>{t('cart.full')}</Link>}
      </div>
    </div>
  )
}
