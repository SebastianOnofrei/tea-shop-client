import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router'
import Roll from './Roll.jsx'
import Seal from './Seal.jsx'
import { brand } from '../config/brand.js'
import { useCart } from '../lib/cart.jsx'
import { useI18n } from '../i18n/index.jsx'
import { lockScroll } from '../lib/motion.js'

const links = [
  { to: '/teas', key: 'teas', glyph: '茶' },
  { to: '/#story', key: 'story', glyph: '史' },
  { to: '/#ritual', key: 'ritual', glyph: '禮' },
  { to: '/#values', key: 'values', glyph: '和' },
]

export default function Nav({ path }) {
  const { t } = useI18n()
  const { count, setOpen } = useCart()
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)
  const menu = useRef(null)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setSolid(y > window.innerHeight * 0.6)
      if (Math.abs(y - last) > 6) { setHidden(y > last && y > 160); last = y }
    }
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [path])

  const closeMenu = () => menu.current.close()
  return (
    <header className={`nav ${hidden ? 'is-hidden' : ''} ${solid ? 'is-solid' : ''}`}>
      <Link to="/" className="nav-brand" aria-label={`${brand.name}, ${t('nav.home')}`}>
        <Seal text={brand.hanzi} lang={brand.hanziLang} clean /><span>{brand.name}</span>
      </Link>
      <nav aria-label={t('nav.main')} className="nav-links">
        {links.map(({ to, key }) => key === 'teas'
          ? <NavLink key={key} to={to} className="nav-link"><Roll>{t(`nav.${key}`)}</Roll></NavLink>
          : <Link key={key} to={to} className="nav-link"><Roll>{t(`nav.${key}`)}</Roll></Link>)}
      </nav>
      <div className="nav-end">
        <button type="button" className="nav-menu-button" aria-haspopup="dialog" onClick={() => { menu.current.showModal(); lockScroll(true) }}>{t('nav.menu')}</button>
        <button type="button" className="nav-cart" data-cart-button aria-haspopup="dialog" aria-label={count ? t('nav.cartCount', { n: count }) : t('nav.cartEmpty')} onClick={() => setOpen(true)}>
          <Roll>{t('nav.cart')}</Roll>{count > 0 && <span className="nav-count" key={count}>{count}</span>}
        </button>
      </div>
      <dialog className="menu" ref={menu} aria-label={t('nav.menu')} onClose={() => lockScroll(false)}>
        <button type="button" className="menu-close brush-link" onClick={closeMenu}>{t('nav.close')}</button>
        <ul>
          {links.map(({ to, key, glyph }, i) => (
            <li key={key} style={{ '--i': i }}><Link to={to} onClick={closeMenu}><span lang="zh-Hant" aria-hidden="true">{glyph}</span>{t(`nav.${key}`)}</Link></li>
          ))}
        </ul>
      </dialog>
    </header>
  )
}
