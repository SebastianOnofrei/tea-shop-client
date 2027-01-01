import { useEffect, useRef } from 'react'
import CartContents from './CartContents.jsx'
import { gsap, lockScroll, prefersReduced } from '../lib/motion.js'
import { useCart } from '../lib/cart.jsx'
import { useI18n } from '../i18n/index.jsx'

export default function CartDrawer() {
  const { t } = useI18n()
  const { open, setOpen } = useCart()
  const dialog = useRef(null), panel = useRef(null)

  useEffect(() => {
    const el = dialog.current, fast = prefersReduced()
    if (open && !el.open) {
      el.showModal(); lockScroll(true); gsap.killTweensOf([el, panel.current])
      gsap.fromTo(el, { '--veil': 0 }, { '--veil': 1, duration: fast ? 0.01 : 0.5 })
      gsap.fromTo(panel.current, { xPercent: fast ? 0 : 104 }, { xPercent: 0, duration: fast ? 0.01 : 0.75, ease: 'brush' })
      if (!fast) gsap.fromTo(panel.current.querySelectorAll('.cart-line, .cart-foot, .cart-empty > *'), { opacity: 0, x: 26 }, { opacity: 1, x: 0, stagger: 0.06, delay: 0.16, duration: 0.6, ease: 'power2.out', clearProps: 'all' })
    } else if (!open && el.open) {
      gsap.killTweensOf([el, panel.current])
      gsap.to(el, { '--veil': 0, duration: fast ? 0.01 : 0.35 })
      gsap.to(panel.current, { xPercent: fast ? 0 : 104, duration: fast ? 0.01 : 0.4, ease: 'power3.in', onComplete: () => { el.close(); lockScroll(false) } })
    }
  }, [open])

  const close = () => setOpen(false)
  return (
    <dialog ref={dialog} className="drawer" aria-labelledby="cart-title" onCancel={(e) => { e.preventDefault(); close() }} onClick={(e) => { if (e.target === dialog.current) close() }}>
      <div className="drawer-panel" ref={panel} data-lenis-prevent>
        <i className="drawer-rod" aria-hidden="true" />
        <div className="drawer-head"><h2 id="cart-title">{t('cart.title')}</h2><button type="button" className="brush-link" onClick={close}>{t('nav.close')}</button></div>
        <CartContents onNavigate={close} />
      </div>
    </dialog>
  )
}
